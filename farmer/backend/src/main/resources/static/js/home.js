// Redirect if not logged in
if (!localStorage.getItem("token")) {
    window.location.href = "index.html";
}

document.getElementById("welcomeUser").textContent = `👤 ${localStorage.getItem("name") || "Farmer"}`;

let currentPrices = [];
let chartInstance = null;

// ── PAGE TABS ──
function showPage(pageId, btn) {
    document.querySelectorAll(".page-section").forEach(p => p.classList.remove("active"));
    document.querySelectorAll(".page-tab").forEach(b => b.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");
    btn.classList.add("active");
    if (pageId === "favouritesPage") renderFavourites();
}

// ── MIC ──
function startMic(inputId, callback) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Use Chrome for voice input."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    const btn = document.querySelector(`button[onclick="startMic('${inputId}', ${callback.name})"]`);
    btn.textContent = "🔴";
    btn.disabled = true;
    recognition.start();
    recognition.onresult = (e) => {
        document.getElementById(inputId).value = e.results[0][0].transcript;
        btn.textContent = "🎤"; btn.disabled = false;
        callback();
    };
    recognition.onerror = () => { btn.textContent = "🎤"; btn.disabled = false; };
    recognition.onend = () => { btn.textContent = "🎤"; btn.disabled = false; };
}

// ── RENDER PRICE CARDS ──
function renderCards(prices) {
    const grid = document.getElementById("priceCards");
    const status = document.getElementById("statusMsg");
    grid.innerHTML = "";

    if (!prices || !prices.length) {
        status.textContent = "No prices found.";
        return;
    }

    status.textContent = `${prices.length} result(s) found`;

    prices.forEach(p => {
        const favKey = `fav_${p.cropName}_${p.mandi.id}`;
        const isFav = localStorage.getItem(favKey) === "true";
        grid.innerHTML += `
        <div class="price-card">
            <div class="card-top">
                <h3>${p.cropName}</h3>
                <span class="fav-btn ${isFav ? "fav-active" : ""}"
                    onclick="toggleFav('${p.cropName}','${p.variety || ""}','${p.mandi.name}','${p.mandi.district}',${p.minPrice},${p.modalPrice},${p.maxPrice},'${p.priceDate}',this)"
                    title="Add to Favourites">⭐</span>
            </div>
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
            <button class="btn-history" onclick="quickHistory('${p.cropName}')">📊 View Trend</button>
        </div>`;
    });
}

// ── SEARCH BY DISTRICT ──
async function searchByDistrict() {
    const district = document.getElementById("districtInput").value.trim();
    if (!district) { document.getElementById("statusMsg").textContent = "Please enter a district."; return; }
    try {
        const allPrices = await getPricesByDistrict(district);
        currentPrices = allPrices.filter(p => p.mandi.district.toLowerCase() === district.toLowerCase());
        document.getElementById("cropInput").value = "";
        renderCards(currentPrices);
    } catch {
        document.getElementById("statusMsg").textContent = "Failed to load prices.";
    }
}

// ── FILTER BY CROP ──
function searchByCrop() {
    const crop = document.getElementById("cropInput").value.trim().toLowerCase();
    const district = document.getElementById("districtInput").value.trim();
    if (!district) { document.getElementById("statusMsg").textContent = "Please search by district first."; return; }
    if (!crop) { renderCards(currentPrices); return; }
    const filtered = currentPrices.filter(p =>
        p.cropName.toLowerCase().includes(crop) &&
        p.mandi.district.toLowerCase() === district.toLowerCase()
    );
    if (!filtered.length) {
        document.getElementById("statusMsg").textContent = `No results for "${crop}" in ${district}.`;
        document.getElementById("priceCards").innerHTML = "";
        return;
    }
    renderCards(filtered);
}

// ── FAVOURITES ──
function toggleFav(cropName, variety, mandiName, district, minPrice, modalPrice, maxPrice, priceDate, btn) {
    const favKey = `fav_${cropName}_${mandiName}`;
    const favData = { cropName, variety, mandiName, district, minPrice, modalPrice, maxPrice, priceDate };

    if (localStorage.getItem(favKey) === "true") {
        localStorage.removeItem(favKey);
        localStorage.removeItem(`favData_${favKey}`);
        btn.classList.remove("fav-active");
    } else {
        localStorage.setItem(favKey, "true");
        localStorage.setItem(`favData_${favKey}`, JSON.stringify(favData));
        btn.classList.add("fav-active");
    }
}

function renderFavourites() {
    const grid = document.getElementById("favCards");
    const favItems = [];

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith("favData_")) {
            try { favItems.push(JSON.parse(localStorage.getItem(key))); } catch (e) {}
        }
    }

    if (!favItems.length) {
        grid.innerHTML = "<p style='color:#888'>No favourites yet. Search prices and click ⭐ to add.</p>";
        return;
    }

    grid.innerHTML = "";
    favItems.forEach(p => {
        grid.innerHTML += `
        <div class="price-card">
            <div class="card-top">
                <h3>${p.cropName}</h3>
                <span class="fav-btn fav-active" onclick="removeFav('${p.cropName}','${p.mandiName}',this)" title="Remove">⭐</span>
            </div>
            <p class="variety">${p.variety || ""}</p>
            <p class="mandi-name">📍 ${p.mandiName}, ${p.district}</p>
            <div class="price-row">
                <div class="price-item"><div class="label">Min</div><div class="value">₹${p.minPrice}</div></div>
                <div class="price-item"><div class="label">Modal</div><div class="value">₹${p.modalPrice}</div></div>
                <div class="price-item"><div class="label">Max</div><div class="value">₹${p.maxPrice}</div></div>
            </div>
            <p class="date">📅 ${p.priceDate}</p>
            <button class="btn-history" onclick="quickHistory('${p.cropName}')">📊 View Trend</button>
        </div>`;
    });
}

function removeFav(cropName, mandiName, btn) {
    const favKey = `fav_${cropName}_${mandiName}`;
    localStorage.removeItem(favKey);
    localStorage.removeItem(`favData_${favKey}`);
    renderFavourites();
}

// ── PRICE HISTORY & TREND CHART ──
async function loadPriceHistory() {
    const crop = document.getElementById("historyCropInput").value.trim();
    if (!crop) { document.getElementById("historyStatus").textContent = "Please enter a crop name."; return; }
    await showPriceHistory(crop);
}

async function quickHistory(cropName) {
    // Switch to history tab
    document.querySelectorAll(".page-section").forEach(p => p.classList.remove("active"));
    document.querySelectorAll(".page-tab").forEach(b => b.classList.remove("active"));
    document.getElementById("historyPage").classList.add("active");
    document.querySelectorAll(".page-tab")[2].classList.add("active");
    document.getElementById("historyCropInput").value = cropName;
    await showPriceHistory(cropName);
}

async function showPriceHistory(cropName) {
    const status = document.getElementById("historyStatus");
    const tableEl = document.getElementById("historyTable");
    const chartContainer = document.getElementById("chartContainer");

    status.textContent = "Loading...";
    tableEl.innerHTML = "";
    chartContainer.style.display = "none";

    try {
        const res = await fetch(`http://localhost:8080/api/prices/search?crop=${encodeURIComponent(cropName)}`);
        const prices = await res.json();

        if (!prices.length) {
            status.textContent = `No history found for "${cropName}".`;
            return;
        }

        // Sort by date
        prices.sort((a, b) => new Date(a.priceDate) - new Date(b.priceDate));

        status.textContent = `${prices.length} record(s) found for "${cropName}"`;

        // ── DRAW CHART ──
        chartContainer.style.display = "block";
        const labels = prices.map(p => `${p.priceDate} (${p.mandi ? p.mandi.district : ""})`);
        const minData = prices.map(p => p.minPrice);
        const modalData = prices.map(p => p.modalPrice);
        const maxData = prices.map(p => p.maxPrice);

        if (chartInstance) chartInstance.destroy();

        chartInstance = new Chart(document.getElementById("priceChart"), {
            type: "line",
            data: {
                labels,
                datasets: [
                    { label: "Min Price ₹", data: minData, borderColor: "#ef5350", backgroundColor: "rgba(239,83,80,0.1)", tension: 0.4, fill: true },
                    { label: "Modal Price ₹", data: modalData, borderColor: "#2e7d32", backgroundColor: "rgba(46,125,50,0.1)", tension: 0.4, fill: true },
                    { label: "Max Price ₹", data: maxData, borderColor: "#1565c0", backgroundColor: "rgba(21,101,192,0.1)", tension: 0.4, fill: true }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: "top" },
                    title: { display: true, text: `📊 Price Trend for ${cropName}`, font: { size: 16 } }
                },
                scales: {
                    y: { beginAtZero: false, title: { display: true, text: "Price (₹)" } },
                    x: { title: { display: true, text: "Date & District" } }
                }
            }
        });

        // ── HISTORY TABLE ──
        let html = `<table class="history-table">
            <thead><tr><th>Date</th><th>Crop</th><th>Mandi</th><th>District</th><th>Min ₹</th><th>Modal ₹</th><th>Max ₹</th></tr></thead><tbody>`;
        prices.forEach(p => {
            html += `<tr>
                <td>${p.priceDate}</td>
                <td><b>${p.cropName}</b></td>
                <td>${p.mandi ? p.mandi.name : "-"}</td>
                <td>${p.mandi ? p.mandi.district : "-"}</td>
                <td>₹${p.minPrice}</td>
                <td><b>₹${p.modalPrice}</b></td>
                <td>₹${p.maxPrice}</td>
            </tr>`;
        });
        html += `</tbody></table>`;
        tableEl.innerHTML = html;

    } catch (err) {
        status.textContent = "Failed to load history.";
    }
}

// ── ENTER KEY ──
document.getElementById("districtInput").addEventListener("keypress", e => { if (e.key === "Enter") searchByDistrict(); });
document.getElementById("cropInput").addEventListener("keypress", e => { if (e.key === "Enter") searchByCrop(); });
document.getElementById("cropInput").addEventListener("input", () => { searchByCrop(); });
