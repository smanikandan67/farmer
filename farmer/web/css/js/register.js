document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const district = document.getElementById("district").value;
    const password = document.getElementById("password").value;
    const errorEl = document.getElementById("registerError");

    try {
        const data = await apiRegister(name, phone, password, district);
        localStorage.setItem("token", data.token);
        localStorage.setItem("name", data.name);
        window.location.href = "home.html";
    } catch {
        errorEl.textContent = "Registration failed. Phone may already exist.";
    }
});
