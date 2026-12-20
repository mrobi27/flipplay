const studioContent = document.getElementById("studioContent");
const accessMessage = document.getElementById("accessMessage");
const mediaTable = document.getElementById("mediaTable");
const mediaCount = document.getElementById("mediaCount");

const studioAccount = document.getElementById("studioAccount");
const studioUserAvatar = document.getElementById("studioUserAvatar");
const studioUserName = document.getElementById("studioUserName");
const studioLogoutButton = document.getElementById("studioLogoutButton");

const studioAlert = document.getElementById("studioAlert");
const studioAlertText = document.getElementById("studioAlertText");
const dismissStudioAlert = document.getElementById("dismissStudioAlert");

const mediaFormPanel = document.getElementById("mediaFormPanel");
const mediaFormTitle = document.getElementById("mediaFormTitle");
const addMediaButton = document.getElementById("addMediaButton");
const closeMediaButton = document.getElementById("closeMediaButton");
const cancelMediaButton = document.getElementById("cancelMediaButton");

const typeInput = document.getElementById("type");
const episodesField = document.getElementById("episodesField");
const durationField = document.getElementById("durationField");

const episodesInput = document.getElementById("episodes");
const durationInput = document.getElementById("duration");

const thumbnailInput = document.getElementById("thumbnail");
const thumbnailPreview = document.getElementById("thumbnailPreview");
const thumbnailPlaceholder = document.getElementById("thumbnailPlaceholder");

const mediaForm = document.getElementById("mediaForm");
const saveMediaButton = document.getElementById("saveMediaButton");
const mediaFormMessage = document.getElementById("mediaFormMessage");

const deleteConfirmDialog = document.getElementById("deleteConfirmDialog");
const deleteDialogDescription = document.getElementById(
  "deleteDialogDescription"
);
const cancelDeleteButton = document.getElementById("cancelDeleteButton");
const confirmDeleteButton = document.getElementById("confirmDeleteButton");

const fields = [
  "title",
  "type",
  "genre",
  "rating",
  "episodes",
  "duration",
  "thumbnail"
];

let editingId = null;
let previewObjectUrl = null;
let existingThumbnailUrl = null;

function getInitials(name) {
  if (!name || typeof name !== "string") return "C";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getSafeImageUrl(urlString) {
  if (!urlString) return null;
  try {
    const parsed = new URL(urlString);
    if (["http:", "https:"].includes(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function formatTypeLabel(type) {
  if (!type) return "";
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function formatDurationOrEpisodes(item) {
  const episodes = Number(item.episodes) || 0;
  const duration = Number(item.duration) || 0;

  if (item.type === "anime" && episodes > 0) {
    return `${episodes} ${episodes === 1 ? "ep" : "eps"}`;
  }
  if (item.type === "movie" && duration > 0) {
    return `${duration} min`;
  }
  if (episodes > 0) return `${episodes} ${episodes === 1 ? "ep" : "eps"}`;
  if (duration > 0) return `${duration} min`;
  return "";
}

function showStudioAlert(message) {
  studioAlertText.textContent = message;
  studioAlert.classList.remove("hidden");
  studioAlert.classList.add("flex");
}

function hideStudioAlert() {
  studioAlertText.textContent = "";
  studioAlert.classList.add("hidden");
  studioAlert.classList.remove("flex");
}

if (dismissStudioAlert) {
  dismissStudioAlert.addEventListener("click", hideStudioAlert);
}

function setAccessError(message) {
  accessMessage.classList.remove("hidden", "text-zinc-400", "border-white/[0.08]");
  accessMessage.classList.add(
    "border-red-500/30",
    "bg-red-500/10",
    "text-red-300"
  );
  accessMessage.textContent = message;
}

// THUMBNAIL PREVIEW
function revokePreviewObjectUrl() {
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
}

function showThumbnailPreview(url) {
  if (url) {
    thumbnailPreview.src = url;
    thumbnailPreview.classList.remove("hidden");
    thumbnailPlaceholder.classList.add("hidden");
  } else {
    thumbnailPreview.removeAttribute("src");
    thumbnailPreview.classList.add("hidden");
    thumbnailPlaceholder.classList.remove("hidden");
  }
}

thumbnailPreview.addEventListener("error", () => {
  showThumbnailPreview(null);
});

thumbnailInput.addEventListener("change", () => {
  revokePreviewObjectUrl();

  const file = thumbnailInput.files?.[0];
  if (!file) {
    showThumbnailPreview(existingThumbnailUrl);
    return;
  }

  if (!file.type.startsWith("image/")) {
    showThumbnailPreview(existingThumbnailUrl);
    return;
  }

  previewObjectUrl = URL.createObjectURL(file);
  showThumbnailPreview(previewObjectUrl);
});

// CONFIRMATION DIALOG
function openDeleteDialog(title) {
  if (!deleteConfirmDialog || typeof deleteConfirmDialog.showModal !== "function") {
    return Promise.resolve(confirm(`Delete "${title}"?`));
  }

  return new Promise((resolve) => {
    deleteDialogDescription.textContent = `Are you sure you want to delete "${title}"? This action cannot be undone.`;

    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (deleteConfirmDialog.open) {
        deleteConfirmDialog.close();
      }
      resolve(result);
    };

    const onConfirm = () => finish(true);
    const onCancel = () => finish(false);
    const onDialogCancel = (event) => {
      event.preventDefault();
      finish(false);
    };
    const onBackdropClick = (event) => {
      if (event.target === deleteConfirmDialog) {
        finish(false);
      }
    };

    const cleanup = () => {
      confirmDeleteButton.removeEventListener("click", onConfirm);
      cancelDeleteButton.removeEventListener("click", onCancel);
      deleteConfirmDialog.removeEventListener("cancel", onDialogCancel);
      deleteConfirmDialog.removeEventListener("click", onBackdropClick);
    };

    confirmDeleteButton.addEventListener("click", onConfirm);
    cancelDeleteButton.addEventListener("click", onCancel);
    deleteConfirmDialog.addEventListener("cancel", onDialogCancel);
    deleteConfirmDialog.addEventListener("click", onBackdropClick);

    deleteConfirmDialog.showModal();
  });
}

// STUDIO LOGOUT
if (studioLogoutButton) {
  studioLogoutButton.addEventListener("click", async () => {
    studioLogoutButton.disabled = true;
    studioLogoutButton.textContent = "Signing out...";

    try {
      await apiFetch("/logout", { method: "POST" });
    } catch (error) {
      if (error.status !== 401) {
        showStudioAlert(error.message);
        studioLogoutButton.disabled = false;
        studioLogoutButton.textContent = "Sign out";
        return;
      }
    }

    clearAuth();
    window.location.href = "./login.html";
  });
}

// ROUTE GUARD
async function checkAccess() {
  if (!isLoggedIn()) {
    window.location.replace("./login.html");
    return;
  }

  try {
    const data = await apiFetch("/me");
    const user = data.user;

    if (user.role !== "creator") {
      setAccessError("403 - Access denied. Creator only.");
      return;
    }

    localStorage.setItem("user", JSON.stringify(user));

    if (studioAccount) {
      studioUserAvatar.textContent = getInitials(user.name);
      studioUserName.textContent = user.name;
      studioAccount.classList.remove("hidden");
      studioAccount.classList.add("flex");
    }

    accessMessage.classList.add("hidden");
    studioContent.classList.remove("hidden");

    await loadMedia();
  } catch (error) {
    if (!handleAccessError(error)) {
      setAccessError(error.message);
    }
  }
}

// ACCESS ERROR HANDLING
function handleAccessError(error) {
  if (error.status === 401) {
    clearAuth();
    window.location.replace("./login.html");
    return true;
  }

  if (error.status === 403) {
    studioContent.classList.add("hidden");
    setAccessError("403 - Access denied.");
    return true;
  }

  return false;
}

// READ MEDIA
async function loadMedia() {
  hideStudioAlert();

  mediaTable.innerHTML = `
    <tr>
      <td colspan="5" class="px-5 py-12 text-center text-sm text-zinc-400">
        <span class="mx-auto mb-2.5 block h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-brand-light" aria-hidden="true"></span>
        Loading media...
      </td>
    </tr>
  `;

  try {
    const response = await apiFetch("/creator/media");
    const media = response.data;

    if (mediaCount) {
      mediaCount.textContent = `${media.length} ${media.length === 1 ? "title" : "titles"}`;
    }

    mediaTable.innerHTML = "";

    if (media.length === 0) {
      mediaTable.innerHTML = `
        <tr>
          <td colspan="5" class="px-5 py-14 text-center">
            <div class="mx-auto flex max-w-xs flex-col items-center">
              <svg class="h-8 w-8 text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2"></rect>
                <path d="M8 10h8M8 14h5" stroke-linecap="round"></path>
              </svg>
              <p class="mt-3 text-sm font-medium text-zinc-300">No media published yet</p>
              <p class="mt-1 text-xs text-zinc-500">Click "Add Media" to publish your first anime or movie entry.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    media.forEach((item) => {
      const row = document.createElement("tr");
      row.className = "transition hover:bg-white/[0.03]";

      row.innerHTML = `
        <td class="px-4 py-3.5 sm:px-5">
          <div class="flex items-center gap-3.5">
            <div class="thumb-slot relative aspect-[2/3] w-11 shrink-0 overflow-hidden rounded border border-white/10 bg-dark"></div>
            <div class="min-w-0">
              <p class="cell-title truncate font-semibold text-zinc-100"></p>
              <p class="cell-submeta mt-0.5 text-xs text-zinc-500"></p>
              <p class="cell-mobile-meta mt-1 text-xs text-zinc-400 sm:hidden"></p>
            </div>
          </div>
        </td>
        <td class="hidden px-4 py-3.5 sm:table-cell sm:px-5">
          <span class="cell-type inline-flex rounded border border-white/10 bg-dark px-2 py-0.5 text-xs font-medium text-zinc-300"></span>
        </td>
        <td class="cell-genre hidden max-w-44 truncate px-4 py-3.5 text-zinc-400 md:table-cell md:px-5"></td>
        <td class="hidden px-4 py-3.5 sm:table-cell sm:px-5">
          <span class="cell-rating font-medium tabular-nums text-zinc-200"></span>
        </td>
        <td class="px-4 py-3.5 text-right sm:px-5">
          <div class="cell-actions inline-flex items-center justify-end gap-2"></div>
        </td>
      `;

      const ratingNum = Number(item.rating) || 0;
      const typeLabel = formatTypeLabel(item.type);
      const subMeta = formatDurationOrEpisodes(item);

      row.querySelector(".cell-title").textContent = item.title;
      row.querySelector(".cell-type").textContent = typeLabel;
      row.querySelector(".cell-genre").textContent = item.genre || "—";
      row.querySelector(".cell-rating").textContent = `★ ${ratingNum.toFixed(1)}`;

      const subMetaEl = row.querySelector(".cell-submeta");
      if (subMeta) {
        subMetaEl.textContent = subMeta;
      } else {
        subMetaEl.classList.add("hidden");
      }

      const mobileMetaParts = [
        typeLabel,
        `★ ${ratingNum.toFixed(1)}`,
        item.genre
      ].filter(Boolean);
      row.querySelector(".cell-mobile-meta").textContent =
        mobileMetaParts.join(" · ");

      // Thumbnail in table
      const thumbSlot = row.querySelector(".thumb-slot");
      const showThumbFallback = () => {
        thumbSlot.innerHTML = `
          <div class="flex h-full w-full items-center justify-center text-zinc-600">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2"></rect>
              <circle cx="8.5" cy="9.5" r="1.5"></circle>
              <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.12 0L6 19"></path>
            </svg>
          </div>
        `;
      };

      const safeThumbUrl = getSafeImageUrl(item.thumbnail);
      if (safeThumbUrl) {
        const img = document.createElement("img");
        img.src = safeThumbUrl;
        img.alt = item.title;
        img.loading = "lazy";
        img.className = "h-full w-full object-cover";
        img.addEventListener("error", showThumbFallback);
        thumbSlot.appendChild(img);
      } else {
        showThumbFallback();
      }

      // Edit Button
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.className =
        "rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/[0.06] hover:text-white";
      editButton.addEventListener("click", () => {
        editMedia(item);
      });

      // Delete Button
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.className =
        "rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50";
      deleteButton.addEventListener("click", () => {
        deleteMedia(item.id, item.title, deleteButton);
      });

      const actions = row.querySelector(".cell-actions");
      actions.appendChild(editButton);
      actions.appendChild(deleteButton);

      mediaTable.appendChild(row);
    });
  } catch (error) {
    mediaTable.innerHTML = "";

    if (handleAccessError(error)) {
      return;
    }

    const row = mediaTable.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 5;
    cell.className = "px-5 py-8 text-center text-sm text-red-400";
    cell.textContent = error.message;
  }
}

// FORM DISPLAY
function closeFormPanel() {
  if (saveMediaButton.disabled) return;
  resetMediaForm();
  mediaFormPanel.classList.add("hidden");
}

addMediaButton.addEventListener("click", () => {
  if (saveMediaButton.disabled) return;

  resetMediaForm();
  mediaFormPanel.classList.remove("hidden");
  mediaFormPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

closeMediaButton.addEventListener("click", closeFormPanel);

if (cancelMediaButton) {
  cancelMediaButton.addEventListener("click", closeFormPanel);
}

function updateMediaFields() {
  const isAnime = typeInput.value === "anime";

  episodesField.classList.toggle("hidden", !isAnime);
  durationField.classList.toggle("hidden", isAnime);

  episodesInput.disabled = !isAnime;
  durationInput.disabled = isAnime;
}

typeInput.addEventListener("change", updateMediaFields);

// RESET FORM & ERRORS
function setFieldError(field, message) {
  const errorEl = document.getElementById(`${field}Error`);
  const input = document.getElementById(field);

  if (errorEl) {
    errorEl.textContent = message || "";
  }

  if (input && field !== "thumbnail") {
    input.classList.toggle("border-red-500/70", Boolean(message));
    input.classList.toggle("border-white/10", !message);
  }
}

function clearFormErrors() {
  fields.forEach((field) => setFieldError(field, ""));
  mediaFormMessage.textContent = "";
}

function resetMediaForm() {
  mediaForm.reset();

  editingId = null;
  existingThumbnailUrl = null;
  revokePreviewObjectUrl();
  showThumbnailPreview(null);

  mediaFormTitle.textContent = "Add media";
  saveMediaButton.textContent = "Save media";

  clearFormErrors();
  updateMediaFields();
}

// EDIT MEDIA
function editMedia(item) {
  if (saveMediaButton.disabled) return;

  resetMediaForm();

  editingId = item.id;

  mediaFormTitle.textContent = "Edit media";
  saveMediaButton.textContent = "Update media";

  document.getElementById("title").value = item.title;
  document.getElementById("type").value = item.type;
  document.getElementById("genre").value = item.genre;
  document.getElementById("rating").value = item.rating;

  episodesInput.value = item.episodes ?? "";
  durationInput.value = item.duration ?? "";

  existingThumbnailUrl = getSafeImageUrl(item.thumbnail);
  showThumbnailPreview(existingThumbnailUrl);

  updateMediaFields();

  mediaFormPanel.classList.remove("hidden");
  mediaFormPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

// CREATE, UPDATE & FILE UPLOAD
mediaForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (saveMediaButton.disabled) return;

  clearFormErrors();

  const isEditing = editingId !== null;
  const formData = new FormData(mediaForm);

  // Remove thumbnail field if no file selected
  if (!thumbnailInput.files.length) {
    formData.delete("thumbnail");
  }

  let endpoint = "/media";

  // Method spoofing for Update
  if (isEditing) {
    endpoint = `/media/${editingId}`;

    formData.append("_method", "PUT");

    // Validate required field based on media type
    const activeField = typeInput.value === "anime" ? "episodes" : "duration";

    if (!formData.get(activeField)) {
      setFieldError(activeField, `The ${activeField} field is required.`);
      return;
    }

    // Clear unused field
    if (typeInput.value === "anime") {
      formData.set("duration", "");
    } else {
      formData.set("episodes", "");
    }
  }

  // Loading state
  saveMediaButton.disabled = true;
  saveMediaButton.textContent = isEditing ? "Updating..." : "Saving...";

  try {
    await apiFetch(endpoint, {
      method: "POST",
      body: formData
    });

    resetMediaForm();
    mediaFormPanel.classList.add("hidden");

    await loadMedia();
  } catch (error) {
    if (error.status === 422) {
      fields.forEach((field) => {
        setFieldError(field, error.errors[field]?.[0] || "");
      });
    } else if (!handleAccessError(error)) {
      mediaFormMessage.textContent = error.message;
    }
  } finally {
    saveMediaButton.disabled = false;
    saveMediaButton.textContent =
      editingId !== null ? "Update media" : "Save media";
  }
});

// DELETE MEDIA
async function deleteMedia(id, title, button) {
  if (saveMediaButton.disabled) return;

  const confirmed = await openDeleteDialog(title);

  if (!confirmed) {
    return;
  }

  hideStudioAlert();
  button.disabled = true;
  button.textContent = "Deleting...";

  try {
    await apiFetch(`/media/${id}`, {
      method: "DELETE"
    });

    if (editingId === id) {
      resetMediaForm();
      mediaFormPanel.classList.add("hidden");
    }

    await loadMedia();
  } catch (error) {
    if (!handleAccessError(error)) {
      showStudioAlert(error.message);
    }
  } finally {
    button.disabled = false;
    button.textContent = "Delete";
  }
}

updateMediaFields();
checkAccess();
