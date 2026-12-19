export interface User {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  role: 'customer' | 'vendor' | 'admin' | 'super_admin';
  is_active: boolean;
  is_verified: boolean;
  avatar_url?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface VendorCard {
  id: string;
  business_name: string;
  slug: string;
  owner_name: string;
  city: string;
  state: string;
  average_rating: number;
  total_reviews: number;
  starting_price?: number;
  experience_years: number;
  profile_image_url?: string;
  cover_image_url?: string;
  is_verified: boolean;
  instant_booking_enabled: boolean;
  event_types: string[];
  distance_km?: number;
}

export interface Equipment {
  id: string;
  name: string;
  brand?: string;
  model?: string;
  quantity: number;
  rental_price?: number;
  is_included: boolean;
  is_available: boolean;
  image_urls: string[];
  specifications: Record<string, string>;
  category_id?: string;
}

export interface Package {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration_hours: number;
  event_types: string[];
  includes_equipment: string[];
  travel_charges: number;
}

export interface PortfolioItem {
  id: string;
  title?: string;
  media_type: 'photo' | 'video';
  url: string;
  thumbnail_url?: string;
  event_type?: string;
}

export interface ServiceArea {
  id?: string;
  city?: string;
  state?: string;
  locality?: string;
  pin_code?: string;
  radius_km?: number;
}

export interface VendorDetail extends VendorCard {
  description?: string;
  address?: string;
  pin_code?: string;
  phone?: string;
  whatsapp_visible: boolean;
  languages: string[];
  total_bookings: number;
  service_areas: ServiceArea[];
  equipment: Equipment[];
  packages: Package[];
  portfolio: PortfolioItem[];
}

export interface Booking {
  id: string;
  booking_number: string;
  vendor_name?: string;
  event_type: string;
  event_date: string;
  start_time: string;
  end_time: string;
  event_address: string;
  event_city: string;
  num_guests?: number;
  special_instructions?: string;
  total_amount: number;
  advance_amount: number;
  remaining_amount: number;
  platform_commission?: number;
  equipment_charges?: number;
  travel_charges?: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  payment_status: 'pending' | 'advance_paid' | 'fully_paid' | 'refunded';
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  sender_name?: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  booking_id?: string;
  other_party: string;
  last_message?: string;
  last_message_at?: string;
}

export interface Review {
  id: string;
  customer_name: string;
  rating: number;
  comment?: string;
  vendor_reply?: string;
  created_at: string;
}

export interface SearchFilters {
  city?: string;
  state?: string;
  pin_code?: string;
  event_type?: string;
  price_min?: number;
  price_max?: number;
  min_rating?: number;
  verified?: boolean;
  instant_booking?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export const EVENT_CATEGORIES = [
  'Wedding', 'Reception', 'Engagement', 'Birthday Party',
  'College Fest', 'Corporate Event', 'Religious Events',
  'Private Parties', 'Festivals', 'Anniversary',
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

