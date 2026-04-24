const BASE_URL = "http://localhost:8080/api";

function getToken() {
    return localStorage.getItem("token");
}

function authHeaders() {
    const token = getToken();
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
}

async function apiLogin(phone, password) {
    const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password })
    });
    if (!res.ok) throw new Error("Login failed");
    return res.json();
}

async function apiRegister(name, phone, password, district) {
    const res = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, password, district })
    });
    if (!res.ok) throw new Error("Registration failed");
    return res.json();
}

async function getPricesByDistrict(district) {
    const res = await fetch(`${BASE_URL}/prices/district/${encodeURIComponent(district)}`, {
        headers: authHeaders()
    });
    if (!res.ok) throw new Error("Failed to fetch prices");
    return res.json();
}

async function searchCrop(cropName) {
    const res = await fetch(`${BASE_URL}/prices/search?crop=${encodeURIComponent(cropName)}`, {
        headers: authHeaders()
    });
    if (!res.ok) throw new Error("Search failed");
    return res.json();
}

function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}
