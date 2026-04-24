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

document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorEl = document.getElementById("loginError");
    const btn = e.target.querySelector("button");

    btn.textContent = "Logging in...";
    btn.disabled = true;
    errorEl.textContent = "";

    try {
        const res = await fetch("http://localhost:8080/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone, password })
        });

        const text = await res.text();

        if (!res.ok) {
            errorEl.textContent = "Error: " + text;
            return;
        }

        const data = JSON.parse(text);
        localStorage.setItem("token", data.token);
        localStorage.setItem("name", data.name);
        window.location.href = "home.html";

    } catch (err) {
        errorEl.textContent = "Cannot connect to server. Make sure backend is running.";
    } finally {
        btn.textContent = "Login";
        btn.disabled = false;
    }
});
