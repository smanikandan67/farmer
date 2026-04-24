const BASE_URL = "http://localhost:8080/api";
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

let allPricesData = [];
let allMandisData = [];

// ── LOGIN ──
function doLogin() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const err = document.getElementById("loginError");
    if (username === ADMIN_USER && password === ADMIN_PASS) {
        localStorage.setItem("adminLoggedIn", "true");
        window.location.href = "dashboard.html";
    } else {
        err.textContent = "❌ Invalid username or password.";
    }
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.getElementById("username")) doLogin();
});

// ── PROTECT DASHBOARD ──
if (window.location.pathname.includes("dashboard")) {
    if (!localStorage.getItem("adminLoggedIn")) {
        window.location.href = "login.html";
    } else {
        window.addEventListener("DOMContentLoaded", initDashboard);
    }
}

function initDashboard() {
    setTodayDate();
    loadStats();
    loadMandiList();
    loadMandiSelect();
}

function adminLogout() {
    localStorage.removeItem("adminLoggedIn");
    window.location.href = "login.html";
}

// ── TABS ──
function showTab(id, btn) {
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    btn.classList.add("active");
    if (id === "t2") loadMandiSelect();
    if (id === "t3") loadAllPrices();
}

// ── DATE ──
function setTodayDate() {
    const today = new Date().toISOString().split("T")[0];
    const d = document.getElementById("priceDate");
    if (d) d.value = today;
    const s = document.getElementById("todayDate");
    if (s) s.textContent = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// ── STATS ──
async function loadStats() {
    try {
        const [m, p] = await Promise.all([fetch(`${BASE_URL}/mandis`), fetch(`${BASE_URL}/prices/all`)]);
        document.getElementById("totalMandis").textContent = (await m.json()).length;
        document.getElementById("totalPrices").textContent = (await p.json()).length;
    } catch (e) {}
}

// ── MANDI SELECT ──
async function loadMandiSelect() {
    try {
        const res = await fetch(`${BASE_URL}/mandis`);
        allMandisData = await res.json();
        const sel = document.getElementById("mandiSelect");
        if (!sel) return;
        sel.innerHTML = `<option value="">-- Select Mandi --</option>`;
        allMandisData.forEach(m => {
            sel.innerHTML += `<option value="${m.id}">${m.name} — ${m.district}, ${m.state}</option>`;
        });
    } catch (e) {}
}

// ── MANDI LIST TABLE ──
async function loadMandiList() {
    const el = document.getElementById("mandiList");
    if (!el) return;
    try {
        const res = await fetch(`${BASE_URL}/mandis`);
        allMandisData = await res.json();
        if (!allMandisData.length) { el.innerHTML = "<p style='color:#888'>No mandis added yet.</p>"; return; }
        let html = `<table class="admin-table">
            <thead><tr><th>#</th><th>Name</th><th>District</th><th>State</th><th>Actions</th></tr></thead><tbody>`;
        allMandisData.forEach((m, i) => {
            html += `
            <tr id="mrow-${m.id}">
                <td>${i+1}</td>
                <td>${m.name}</td>
                <td>${m.district}</td>
                <td>${m.state}</td>
                <td>
                    <button class="btn-edit" onclick="showMandiEdit(${m.id})">✏️ Edit</button>
                    <button class="btn-delete" onclick="deleteMandi(${m.id})">🗑️ Delete</button>
                </td>
            </tr>
            <tr id="medit-${m.id}" style="display:none;background:#f1f8e9">
                <td colspan="5">
                    <div class="inline-edit">
                        <div class="field">
                            <label>Mandi Name</label>
                            <input id="en-${m.id}" value="${m.name}" placeholder="Mandi Name">
                        </div>
                        <div class="field">
                            <label>District</label>
                            <input id="ed-${m.id}" value="${m.district}" placeholder="District">
                        </div>
                        <div class="field">
                            <label>State</label>
                            <input id="es-${m.id}" value="${m.state}" placeholder="State">
                        </div>
                        <div class="field" style="justify-content:flex-end;flex-direction:row;align-items:flex-end;gap:8px">
                            <button class="btn-green" onclick="saveMandi(${m.id})">💾 Save</button>
                            <button class="btn-grey" onclick="hideMandiEdit(${m.id})">✖ Cancel</button>
                        </div>
                    </div>
                    <div id="emsg-${m.id}" class="msg" style="margin-top:8px"></div>
                </td>
            </tr>`;
        });
        el.innerHTML = html + `</tbody></table>`;
    } catch (e) { el.innerHTML = "<p style='color:red'>Failed to load mandis.</p>"; }
}

function showMandiEdit(id) {
    document.getElementById(`medit-${id}`).style.display = "table-row";
}

function hideMandiEdit(id) {
    document.getElementById(`medit-${id}`).style.display = "none";
}

async function saveMandi(id) {
    const msg = document.getElementById(`emsg-${id}`);
    const mandi = {
        name: document.getElementById(`en-${id}`).value.trim(),
        district: document.getElementById(`ed-${id}`).value.trim(),
        state: document.getElementById(`es-${id}`).value.trim()
    };
    if (!mandi.name || !mandi.district || !mandi.state) {
        showMsg(msg, "error", "❌ All fields required."); return;
    }
    try {
        const res = await fetch(`${BASE_URL}/mandis/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(mandi)
        });
        if (!res.ok) throw new Error(await res.text());
        showMsg(msg, "success", "✅ Updated!");
        setTimeout(() => { loadMandiList(); loadStats(); loadMandiSelect(); }, 1000);
    } catch (err) { showMsg(msg, "error", `❌ ${err.message}`); }
}

async function deleteMandi(id) {
    if (!confirm("Delete this mandi?")) return;
    try {
        const res = await fetch(`${BASE_URL}/mandis/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(await res.text());
        loadMandiList(); loadStats(); loadMandiSelect();
    } catch (err) { alert("Delete failed: " + err.message); }
}

// ── ADD MANDI ──
async function addMandi() {
    const msg = document.getElementById("mandiMsg");
    const name = document.getElementById("mandiName").value.trim();
    const district = document.getElementById("mandiDistrict").value.trim();
    const state = document.getElementById("mandiState").value.trim();
    if (!name || !district || !state) {
        showMsg(msg, "error", "❌ Please fill Name, District and State."); return;
    }
    const mandi = {
        name, district, state,
        latitude: parseFloat(document.getElementById("mandiLat").value) || 0,
        longitude: parseFloat(document.getElementById("mandiLng").value) || 0
    };
    try {
        const res = await fetch(`${BASE_URL}/mandis`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(mandi)
        });
        const text = await res.text();
        if (!res.ok) throw new Error(text);
        showMsg(msg, "success", `✅ Mandi "${name}" added!`);
        clearMandi(); loadMandiList(); loadStats(); loadMandiSelect();
    } catch (err) { showMsg(msg, "error", `❌ ${err.message}`); }
}

function clearMandi() {
    ["mandiName","mandiDistrict","mandiState","mandiLat","mandiLng"].forEach(id => {
        document.getElementById(id).value = "";
    });
}

// ── ADD PRICE ──
async function addPrice() {
    const msg = document.getElementById("priceMsg");
    const mandiId = document.getElementById("mandiSelect").value;
    const cropName = document.getElementById("cropName").value.trim();
    const minPrice = document.getElementById("minPrice").value;
    const maxPrice = document.getElementById("maxPrice").value;
    const modalPrice = document.getElementById("modalPrice").value;
    const priceDate = document.getElementById("priceDate").value;
    if (!mandiId || !cropName || !minPrice || !maxPrice || !modalPrice || !priceDate) {
        showMsg(msg, "error", "❌ Please fill all required fields."); return;
    }
    const price = {
        cropName,
        variety: document.getElementById("variety").value.trim(),
        minPrice: parseFloat(minPrice),
        maxPrice: parseFloat(maxPrice),
        modalPrice: parseFloat(modalPrice),
        priceDate,
        mandi: { id: parseInt(mandiId) }
    };
    try {
        const res = await fetch(`${BASE_URL}/prices`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(price)
        });
        const text = await res.text();
        if (!res.ok) throw new Error(text);
        showMsg(msg, "success", `✅ Price for "${cropName}" added!`);
        clearPrice(); loadStats();
    } catch (err) { showMsg(msg, "error", `❌ ${err.message}`); }
}

function clearPrice() {
    ["cropName","variety","minPrice","maxPrice","modalPrice"].forEach(id => {
        document.getElementById(id).value = "";
    });
    setTodayDate();
    document.getElementById("mandiSelect").value = "";
}

// ── VIEW ALL PRICES ──
async function loadAllPrices() {
    const el = document.getElementById("priceTable");
    el.innerHTML = "<p>Loading...</p>";
    try {
        // Load mandis first so edit dropdown works
        if (!allMandisData.length) {
            const mr = await fetch(`${BASE_URL}/mandis`);
            allMandisData = await mr.json();
        }
        const res = await fetch(`${BASE_URL}/prices/all`);
        if (!res.ok) throw new Error(await res.text());
        allPricesData = await res.json();
        renderTable(allPricesData);
    } catch (err) { el.innerHTML = `<p style="color:red">❌ ${err.message}</p>`; }
}

function renderTable(prices) {
    const el = document.getElementById("priceTable");
    if (!prices.length) { el.innerHTML = "<p style='color:#888'>No prices found.</p>"; return; }

    // Build mandi options for edit dropdown
    let mandiOpts = allMandisData.map(m => `<option value="${m.id}">${m.name} — ${m.district}</option>`).join("");

    let html = `<table class="admin-table">
        <thead><tr>
            <th>#</th><th>Crop</th><th>Variety</th><th>Mandi</th>
            <th>District</th><th>Min ₹</th><th>Modal ₹</th><th>Max ₹</th><th>Date</th><th>Actions</th>
        </tr></thead><tbody>`;

    prices.forEach((p, i) => {
        html += `
        <tr id="prow-${p.id}">
            <td>${i+1}</td>
            <td><b>${p.cropName}</b></td>
            <td>${p.variety || "-"}</td>
            <td>${p.mandi ? p.mandi.name : "-"}</td>
            <td>${p.mandi ? p.mandi.district : "-"}</td>
            <td>₹${p.minPrice}</td>
            <td><b>₹${p.modalPrice}</b></td>
            <td>₹${p.maxPrice}</td>
            <td>${p.priceDate}</td>
            <td>
                <button class="btn-edit" onclick="showPriceEdit(${p.id})">✏️ Edit</button>
                <button class="btn-delete" onclick="deletePrice(${p.id})">🗑️ Delete</button>
            </td>
        </tr>
        <tr id="pedit-${p.id}" style="display:none;background:#f1f8e9">
            <td colspan="10">
                <div class="inline-edit">
                    <div class="field">
                        <label>Mandi</label>
                        <select id="pe-mandi-${p.id}">
                            ${mandiOpts}
                        </select>
                    </div>
                    <div class="field">
                        <label>Crop Name</label>
                        <input id="pe-crop-${p.id}" value="${p.cropName}">
                    </div>
                    <div class="field">
                        <label>Variety</label>
                        <input id="pe-var-${p.id}" value="${p.variety || ""}">
                    </div>
                    <div class="field">
                        <label>Min ₹</label>
                        <input type="number" id="pe-min-${p.id}" value="${p.minPrice}">
                    </div>
                    <div class="field">
                        <label>Max ₹</label>
                        <input type="number" id="pe-max-${p.id}" value="${p.maxPrice}">
                    </div>
                    <div class="field">
                        <label>Modal ₹</label>
                        <input type="number" id="pe-modal-${p.id}" value="${p.modalPrice}">
                    </div>
                    <div class="field">
                        <label>Date</label>
                        <input type="date" id="pe-date-${p.id}" value="${p.priceDate}">
                    </div>
                    <div class="field" style="flex-direction:row;align-items:flex-end;gap:8px">
                        <button class="btn-green" onclick="savePrice(${p.id})">💾 Save</button>
                        <button class="btn-grey" onclick="hidePriceEdit(${p.id})">✖ Cancel</button>
                    </div>
                </div>
                <div id="pemsg-${p.id}" class="msg" style="margin-top:8px"></div>
            </td>
        </tr>`;
    });

    el.innerHTML = html + `</tbody></table>`;

    // Set selected mandi in edit dropdowns
    prices.forEach(p => {
        const sel = document.getElementById(`pe-mandi-${p.id}`);
        if (sel && p.mandi) sel.value = p.mandi.id;
    });
}

function showPriceEdit(id) {
    document.getElementById(`pedit-${id}`).style.display = "table-row";
}

function hidePriceEdit(id) {
    document.getElementById(`pedit-${id}`).style.display = "none";
}

async function savePrice(id) {
    const msg = document.getElementById(`pemsg-${id}`);
    const mandiId = document.getElementById(`pe-mandi-${id}`).value;
    const price = {
        cropName: document.getElementById(`pe-crop-${id}`).value.trim(),
        variety: document.getElementById(`pe-var-${id}`).value.trim(),
        minPrice: parseFloat(document.getElementById(`pe-min-${id}`).value),
        maxPrice: parseFloat(document.getElementById(`pe-max-${id}`).value),
        modalPrice: parseFloat(document.getElementById(`pe-modal-${id}`).value),
        priceDate: document.getElementById(`pe-date-${id}`).value,
        mandi: { id: parseInt(mandiId) }
    };
    try {
        const res = await fetch(`${BASE_URL}/prices/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(price)
        });
        if (!res.ok) throw new Error(await res.text());
        showMsg(msg, "success", "✅ Price updated!");
        setTimeout(() => { loadAllPrices(); loadStats(); }, 1000);
    } catch (err) { showMsg(msg, "error", `❌ ${err.message}`); }
}

async function deletePrice(id) {
    if (!confirm("Delete this price?")) return;
    try {
        const res = await fetch(`${BASE_URL}/prices/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(await res.text());
        loadAllPrices(); loadStats();
    } catch (err) { alert("Delete failed: " + err.message); }
}

function filterTable() {
    const q = document.getElementById("filterInput").value.toLowerCase();
    renderTable(allPricesData.filter(p =>
        p.cropName.toLowerCase().includes(q) ||
        (p.mandi && p.mandi.district.toLowerCase().includes(q)) ||
        (p.mandi && p.mandi.name.toLowerCase().includes(q))
    ));
}

// ── HELPER ──
function showMsg(el, type, text) {
    el.className = `msg ${type}`;
    el.textContent = text;
    setTimeout(() => { el.textContent = ""; el.className = "msg"; }, 4000);
}

function togglePwd(id, icon) {
    const input = document.getElementById(id);
    if (input.type === "password") {
        input.type = "text";
        icon.textContent = "🙈";
    } else {
        input.type = "password";
        icon.textContent = "👁️";
    }
}
