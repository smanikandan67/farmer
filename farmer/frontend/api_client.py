import requests

BASE_URL = "http://10.0.2.2:8080/api"  # Use your server IP for real device

_token = None

def set_token(token):
    global _token
    _token = token

def _headers():
    return {"Authorization": f"Bearer {_token}"} if _token else {}

def login(phone, password):
    res = requests.post(f"{BASE_URL}/auth/login", json={"phone": phone, "password": password})
    res.raise_for_status()
    data = res.json()
    set_token(data["token"])
    return data

def register(name, phone, password, district):
    res = requests.post(f"{BASE_URL}/auth/register",
                        json={"name": name, "phone": phone, "password": password, "district": district})
    res.raise_for_status()
    data = res.json()
    set_token(data["token"])
    return data

def get_prices_by_district(district):
    res = requests.get(f"{BASE_URL}/prices/district/{district}", headers=_headers())
    res.raise_for_status()
    return res.json()

def search_crop(crop_name):
    res = requests.get(f"{BASE_URL}/prices/search", params={"crop": crop_name}, headers=_headers())
    res.raise_for_status()
    return res.json()

def get_mandis_by_district(district):
    res = requests.get(f"{BASE_URL}/mandis/district/{district}", headers=_headers())
    res.raise_for_status()
    return res.json()
