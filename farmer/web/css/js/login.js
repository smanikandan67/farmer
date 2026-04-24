document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;
    const errorEl = document.getElementById("loginError");

    try {
        const data = await apiLogin(phone, password);
        localStorage.setItem("token", data.token);
        localStorage.setItem("name", data.name);
        window.location.href = "home.html";
    } catch {
        errorEl.textContent = "Invalid phone or password.";
    }
});
