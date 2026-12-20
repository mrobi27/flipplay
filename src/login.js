const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const formMessage = document.getElementById("formMessage");

function setFieldError(field, message) {
  const input = document.getElementById(field);
  const errorEl = document.getElementById(`${field}Error`);

  if (errorEl) {
    errorEl.textContent = message || "";
  }

  if (input) {
    input.classList.toggle("border-red-500/70", Boolean(message));
    input.classList.toggle("border-white/10", !message);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fields = ["email", "password"];

  fields.forEach((field) => setFieldError(field, ""));
  formMessage.textContent = "";

  const credentials = {
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value
  };

  loginButton.disabled = true;
  loginButton.textContent = "Signing in...";

  try {
    const data = await apiFetch("/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    });

    saveAuth(data);

    window.location.href = "./index.html";
  } catch (error) {
    if (error.status === 422) {
      fields.forEach((field) => {
        setFieldError(field, error.errors[field]?.[0] || "");
      });
    } else {
      formMessage.textContent = error.message;
    }
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Sign in";
  }
});
