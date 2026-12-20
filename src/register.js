const registerForm = document.getElementById("registerForm");
const registerButton = document.getElementById("registerButton");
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

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fields = ["name", "email", "password"];

  fields.forEach((field) => setFieldError(field, ""));
  formMessage.textContent = "";
  formMessage.classList.remove("text-emerald-400");
  formMessage.classList.add("text-red-400");

  const formData = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value
  };

  registerButton.disabled = true;
  registerButton.textContent = "Creating account...";

  let registered = false;

  try {
    await apiFetch("/register", {
      method: "POST",
      body: JSON.stringify(formData)
    });

    registered = true;
    formMessage.classList.remove("text-red-400");
    formMessage.classList.add("text-emerald-400");
    formMessage.textContent = "Account created. Redirecting to sign in...";

    setTimeout(() => {
      window.location.href = "./login.html";
    }, 700);
  } catch (error) {
    if (error.status === 422) {
      fields.forEach((field) => {
        setFieldError(field, error.errors[field]?.[0] || "");
      });
    } else {
      formMessage.textContent = error.message;
    }
  } finally {
    if (!registered) {
      registerButton.disabled = false;
      registerButton.textContent = "Create account";
    }
  }
});
