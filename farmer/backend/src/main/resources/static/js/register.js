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

.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const district = document.getElementById("district").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorEl = document.getElementById("registerError");
    const btn = e.target.querySelector("button");

    btn.textContent = "Registering...";
    btn.disabled = true;
    errorEl.textContent = "";

    try {
        const res = await fetch("http://localhost:8080/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone, password, district })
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
        btn.textContent = "Register";
        btn.disabled = false;
    }
});
