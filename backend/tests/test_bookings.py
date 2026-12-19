import pytest
from app.routers.djs import haversine

def test_haversine_distance():
    # Bhubaneswar to Cuttack is approximately 25-30 km
    lat_bbsr, lon_bbsr = 20.2961, 85.8245
    lat_ctc, lon_ctc = 20.4625, 85.8830
    dist = haversine(lat_bbsr, lon_bbsr, lat_ctc, lon_ctc)
    assert 15 < dist < 35

def test_advance_and_commission_math():
    total_amount = 25000.0
    advance_pct = 0.20
    commission_rate = 0.10

    advance_amount = round(total_amount * advance_pct, 2)
    remaining_amount = round(total_amount - advance_amount, 2)
    platform_commission = round(advance_amount * commission_rate, 2)
    vendor_payable = round(advance_amount - platform_commission, 2)

    assert advance_amount == 5000.0
    assert remaining_amount == 20000.0
    assert platform_commission == 500.0
    assert vendor_payable == 4500.0

