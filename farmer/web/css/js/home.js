// Redirect if not logged in
if (!localStorage.getItem("token")) {
    window.location.href = "index.html";
}

document.getElementById("welcomeUser").textContent = `👤 ${localStorage.getItem("name") || "Farmer"}`;

function renderCards(prices) {
    const grid = document.getElementById("priceCards");
    const status = document.getElementById("statusMsg");
    grid.innerHTML = "";

    if (!prices.length) {
        status.textContent = "No prices found.";
        return;
    }

    status.textContent = `${prices.length} result(s) found`;

    prices.forEach(p => {
        grid.innerHTML += `
        <div class="price-card">
            <h3>${p.cropName}</h3>
            <p class="variety">${p.variety || ""}</p>
            <p class="mandi-name">📍 ${p.mandi.name}, ${p.mandi.district}</p>
            <div class="price-row">
                <div class="price-item">
                    <div class="label">Min</div>
                    <div class="value">₹${p.minPrice}</div>
                </div>
                <div class="price-item">
                    <div class="label">Modal</div>
                    <div class="value">₹${p.modalPrice}</div>
                </div>
                <div class="price-item">
                    <div class="label">Max</div>
                    <div class="value">₹${p.maxPrice}</div>
                </div>
            </div>
            <p class="date">📅 ${p.priceDate}</p>
        </div>`;
    });
}

async function searchByDistrict() {
    const district = document.getElementById("districtInput").value.trim();
    if (!district) return;
    try {
        const prices = await getPricesByDistrict(district);
        renderCards(prices);
    } catch {
        document.getElementById("statusMsg").textContent = "Failed to load prices.";
    }
}

async function searchByCrop() {
    const crop = document.getElementById("cropInput").value.trim();
    if (!crop) return;
    try {
        const prices = await searchCrop(crop);
        renderCards(prices);
    } catch {
        document.getElementById("statusMsg").textContent = "Search failed.";
    }
}

// Search on Enter key
document.getElementById("districtInput").addEventListener("keypress", e => {
    if (e.key === "Enter") searchByDistrict();
});
document.getElementById("cropInput").addEventListener("keypress", e => {
    if (e.key === "Enter") searchByCrop();
});
