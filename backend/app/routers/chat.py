from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_, update
from sqlalchemy.orm import selectinload
from datetime import datetime
from typing import Dict, List
import uuid
import json

from app.database import get_db, AsyncSessionLocal
from app.models.chat import Conversation, Message
from app.models.user import User
from app.models.vendor import VendorProfile
from app.middleware.auth import get_current_user
from app.utils.security import decode_token

router = APIRouter(tags=["Chat"])

# Active WebSocket connections: {conversation_id: {user_id: websocket}}
active_connections: Dict[str, Dict[str, WebSocket]] = {}


@router.get("/api/conversations")
async def list_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from app.models.user import UserRole
    if current_user.role == UserRole.vendor:
        vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
        vendor = vp.scalar_one_or_none()
        if not vendor:
            return {"items": []}
        query = (
            select(Conversation)
            .options(selectinload(Conversation.customer), selectinload(Conversation.messages))
            .where(Conversation.vendor_id == vendor.id)
            .order_by(Conversation.last_message_at.desc().nullslast())
        )
    else:
        query = (
            select(Conversation)
            .options(selectinload(Conversation.vendor), selectinload(Conversation.messages))
            .where(Conversation.customer_id == current_user.id)
            .order_by(Conversation.last_message_at.desc().nullslast())
        )

    result = await db.execute(query)
    conversations = result.scalars().all()

    items = []
    for conv in conversations:
        last_msg = None
        if conv.messages:
            last_msg = sorted(conv.messages, key=lambda m: m.created_at, reverse=True)[0]
        items.append({
            "id": str(conv.id),
            "booking_id": str(conv.booking_id) if conv.booking_id else None,
            "other_party": conv.vendor.business_name if current_user.role == UserRole.customer else conv.customer.full_name,
            "last_message": last_msg.content if last_msg else None,
            "last_message_at": str(conv.last_message_at) if conv.last_message_at else None,
        })
    return {"items": items}


@router.post("/api/conversations")
async def create_conversation(
    vendor_id: str,
    booking_id: str = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Check if conversation already exists
    existing = await db.execute(
        select(Conversation).where(
            and_(
                Conversation.customer_id == current_user.id,
                Conversation.vendor_id == vendor_id,
            )
        )
    )
    conv = existing.scalar_one_or_none()
    if conv:
        return {"conversation_id": str(conv.id)}

    conv = Conversation(
        id=uuid.uuid4(),
        customer_id=current_user.id,
        vendor_id=vendor_id,
        booking_id=booking_id,
    )
    db.add(conv)
    await db.commit()
    return {"conversation_id": str(conv.id)}


@router.get("/api/conversations/{conv_id}/messages")
async def get_messages(
    conv_id: str,
    page: int = 1,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    conv = await _get_conversation_authorized(conv_id, current_user, db)
    result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conv_id)
        .order_by(Message.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    messages = result.scalars().all()

    # Mark as read
    await db.execute(
        update(Message)
        .where(
            and_(
                Message.conversation_id == conv_id,
                Message.sender_id != current_user.id,
                Message.is_read == False,
            )
        )
        .values(is_read=True, read_at=datetime.utcnow())
    )
    await db.commit()

    return {
        "items": [
            {
                "id": str(m.id),
                "sender_id": str(m.sender_id),
                "content": m.content,
                "is_read": m.is_read,
                "created_at": str(m.created_at),
            }
            for m in reversed(messages)
        ]
    }


@router.websocket("/ws/chat/{conv_id}")
async def websocket_chat(websocket: WebSocket, conv_id: str, token: str):
    """Real-time chat WebSocket endpoint."""
    # Authenticate via token query param
    payload = decode_token(token)
    if not payload:
        await websocket.close(code=4001)
        return

    user_id = payload.get("sub")
    await websocket.accept()

    if conv_id not in active_connections:
        active_connections[conv_id] = {}
    active_connections[conv_id][user_id] = websocket

    try:
        while True:
            data = await websocket.receive_text()
            msg_data = json.loads(data)
            content = msg_data.get("content", "").strip()
            if not content:
                continue

            # Save message to DB
            async with AsyncSessionLocal() as db_session:
                # Verify user belongs to conversation
                conv_result = await db_session.execute(
                    select(Conversation).where(Conversation.id == conv_id)
                )
                conv = conv_result.scalar_one_or_none()
                if not conv:
                    continue

                user_result = await db_session.execute(select(User).where(User.id == user_id))
                user = user_result.scalar_one_or_none()

                message = Message(
                    id=uuid.uuid4(),
                    conversation_id=conv_id,
                    sender_id=user_id,
                    content=content,
                    message_type="text",
                )
                db_session.add(message)
                conv.last_message_at = datetime.utcnow()
                await db_session.commit()

                broadcast_data = json.dumps({
                    "id": str(message.id),
                    "sender_id": user_id,
                    "sender_name": user.full_name if user else "Unknown",
                    "content": content,
                    "created_at": str(message.created_at),
                    "is_read": False,
                })

            # Broadcast to all participants in this conversation
            for uid, ws in list(active_connections.get(conv_id, {}).items()):
                try:
                    await ws.send_text(broadcast_data)
                except Exception:
                    active_connections[conv_id].pop(uid, None)

    except WebSocketDisconnect:
        active_connections.get(conv_id, {}).pop(user_id, None)


async def _get_conversation_authorized(conv_id: str, user: User, db: AsyncSession) -> Conversation:
    result = await db.execute(select(Conversation).where(Conversation.id == conv_id))
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    from app.models.user import UserRole
    if user.role == UserRole.customer and str(conv.customer_id) != str(user.id):
        raise HTTPException(status_code=403, detail="Access denied")
    if user.role == UserRole.vendor:
        vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == user.id))
        vendor = vp.scalar_one_or_none()
        if not vendor or str(conv.vendor_id) != str(vendor.id):
            raise HTTPException(status_code=403, detail="Access denied")

    return conv

