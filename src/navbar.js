const authMenu = document.getElementById("authMenu");
const creatorMenu = document.getElementById("creatorMenu");
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

function getInitials(name) {
  if (!name || typeof name !== "string") return "U";

  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function closeAccountDropdown() {
  const dropdown = document.getElementById("accountDropdown");
  const toggle = document.getElementById("accountMenuToggle");
  const chevron = document.getElementById("accountChevron");

  if (!dropdown || !toggle) return;

  dropdown.classList.add("hidden");
  toggle.setAttribute("aria-expanded", "false");
  if (chevron) chevron.classList.remove("rotate-180");
}

function toggleAccountDropdown() {
  const dropdown = document.getElementById("accountDropdown");
  const toggle = document.getElementById("accountMenuToggle");
  const chevron = document.getElementById("accountChevron");

  if (!dropdown || !toggle) return;

  const isHidden = dropdown.classList.contains("hidden");
  dropdown.classList.toggle("hidden", !isHidden);
  toggle.setAttribute("aria-expanded", String(isHidden));
  if (chevron) chevron.classList.toggle("rotate-180", isHidden);
}

// AUTHENTICATION NAVBAR
async function renderNavbar() {
  if (creatorMenu) {
    creatorMenu.classList.add("hidden");
  }

  if (!isLoggedIn()) {
    return;
  }

  try {
    const data = await apiFetch("/me");
    const user = data.user;

    localStorage.setItem("user", JSON.stringify(user));

    const isCreatorRole = user.role === "creator";

    authMenu.innerHTML = `
      <div id="accountMenuWrapper" class="relative w-full lg:w-auto">
        <button
          type="button"
          id="accountMenuToggle"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-controls="accountDropdown"
          class="flex w-full items-center justify-between gap-2.5 rounded-md border border-white/10 bg-surface/90 px-2.5 py-1.5 text-left transition hover:border-white/20 hover:bg-surface-elevated lg:w-auto"
        >
          <span class="flex min-w-0 items-center gap-2.5">
            <span
              id="userAvatar"
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/20 text-xs font-semibold tracking-wide text-brand-light ring-1 ring-brand/40"
            ></span>
            <span
              id="userName"
              class="max-w-36 truncate text-sm font-medium text-zinc-100"
            ></span>
          </span>
          <svg
            id="accountChevron"
            class="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <div
          id="accountDropdown"
          role="menu"
          class="mt-2 hidden w-full overflow-hidden rounded-lg border border-white/10 bg-surface-elevated shadow-2xl lg:absolute lg:right-0 lg:mt-2.5 lg:w-60"
        >
          <div class="border-b border-white/[0.08] px-4 py-3">
            <div class="flex items-center justify-between gap-2">
              <p
                id="dropdownUserName"
                class="truncate text-sm font-semibold text-white"
              ></p>
              <span
                id="dropdownUserRole"
                class="shrink-0 rounded px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider"
              ></span>
            </div>
            <p
              id="dropdownUserEmail"
              class="mt-0.5 truncate text-xs text-zinc-400"
            ></p>
          </div>

          <div class="p-1.5">
            ${
              isCreatorRole
                ? `
            <a
              href="./creator-studio.html"
              role="menuitem"
              class="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/[0.06] hover:text-white"
            >
              <svg class="h-4 w-4 text-brand-light" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <rect x="3" y="4" width="14" height="12" rx="2"></rect>
                <path d="M7 8h6M7 12h4" stroke-linecap="round"></path>
              </svg>
              <span>Creator Studio</span>
            </a>
            `
                : ""
            }

            <button
              type="button"
              id="logoutButton"
              role="menuitem"
              class="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-zinc-300 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg class="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <path d="M12.5 5.5V4.25A1.25 1.25 0 0 0 11.25 3h-6A1.25 1.25 0 0 0 4 4.25v11.5A1.25 1.25 0 0 0 5.25 17h6a1.25 1.25 0 0 0 1.25-1.25V14.5" stroke-linecap="round" stroke-linejoin="round"></path>
                <path d="M8.5 10h8m0 0-2.5-2.5M16.5 10 14 12.5" stroke-linecap="round" stroke-linejoin="round"></path>
              </svg>
              <span id="logoutButtonLabel">Sign out</span>
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("userAvatar").textContent = getInitials(user.name);
    document.getElementById("userName").textContent = user.name;
    document.getElementById("dropdownUserName").textContent = user.name;
    document.getElementById("dropdownUserEmail").textContent = user.email || "";

    const roleBadge = document.getElementById("dropdownUserRole");
    roleBadge.textContent = isCreatorRole ? "Creator" : "Member";
    roleBadge.classList.add(
      ...(isCreatorRole
        ? ["bg-brand/20", "text-brand-light"]
        : ["bg-white/10", "text-zinc-300"])
    );

    if (isCreatorRole && creatorMenu) {
      creatorMenu.classList.remove("hidden");
    }

    document
      .getElementById("accountMenuToggle")
      .addEventListener("click", (event) => {
        event.stopPropagation();
        toggleAccountDropdown();
      });

    document
      .getElementById("logoutButton")
      .addEventListener("click", logout);
  } catch (error) {
    if (error.status === 401) {
      clearAuth();
    } else {
      console.error(error);
    }
  }
}

// LOGOUT
async function logout() {
  const button = document.getElementById("logoutButton");
  const label = document.getElementById("logoutButtonLabel");

  button.disabled = true;
  if (label) {
    label.textContent = "Signing out...";
  } else {
    button.textContent = "Signing out...";
  }

  try {
    await apiFetch("/logout", {
      method: "POST"
    });
  } catch (error) {
    if (error.status !== 401) {
      alert(error.message);

      button.disabled = false;
      if (label) {
        label.textContent = "Sign out";
      } else {
        button.textContent = "Sign out";
      }
      return;
    }
  }

  clearAuth();
  window.location.href = "./login.html";
}

// MOBILE MENU
function closeMenu() {
  if (!navMenu || !menuToggle) return;

  navMenu.classList.add("hidden");
  navMenu.classList.remove("flex");
  menuToggle.setAttribute("aria-expanded", "false");
  closeAccountDropdown();
}

function openMenu() {
  if (!navMenu || !menuToggle) return;

  navMenu.classList.remove("hidden");
  navMenu.classList.add("flex");
  menuToggle.setAttribute("aria-expanded", "true");
}

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });
}

document.addEventListener("click", (event) => {
  const wrapper = document.getElementById("accountMenuWrapper");
  if (wrapper && !wrapper.contains(event.target)) {
    closeAccountDropdown();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAccountDropdown();
    closeMenu();
  }
});

// INITIALIZATION
renderNavbar();
