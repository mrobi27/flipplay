const noResult = document.getElementById("noResult");
const contentCard = document.getElementById("content-card");
const searchInput = document.getElementById("searchInput");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

let showData = [];
let activeAura = "all";
let activeType = "all";

// Fetch media catalog from Laravel REST API
async function fetchData(type) {
  const response = await apiFetch("/media");

  return response.data
    .filter((item) => type === "all" || item.type === type)
    .map((item) => ({
      id: item.id,
      title: item.title,
      genre: item.genre || "",
      image: item.thumbnail || "",
      rating: Number(item.rating) || 0,
      episodes: Number(item.episodes) || 0,
      duration: Number(item.duration) || 0,
      type: item.type
    }));
}

function formatTypeLabel(type) {
  if (!type) return "";
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function formatDurationOrEpisodes(item) {
  if (item.type === "anime" && item.episodes > 0) {
    return `${item.episodes} ${item.episodes === 1 ? "ep" : "eps"}`;
  }

  if (item.type === "movie" && item.duration > 0) {
    return `${item.duration} min`;
  }

  if (item.episodes > 0) {
    return `${item.episodes} ${item.episodes === 1 ? "ep" : "eps"}`;
  }

  if (item.duration > 0) {
    return `${item.duration} min`;
  }

  return "";
}

// Loading and error handling
async function loadData() {
  loading.classList.remove("hidden");
  errorMessage.classList.add("hidden");
  noResult.classList.add("hidden");

  contentCard.innerHTML = "";
  showData = [];

  try {
    showData = await fetchData(activeType);
    renderShows();
  } catch (error) {
    console.error(error);

    errorMessage.textContent =
      error.message || "Failed to load catalog.";

    errorMessage.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
  }
}

// Render and filter media cards
function renderShows() {
  const keyword = searchInput.value.toLowerCase().trim();

  const filteredShows = showData.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(keyword);

    let matchesAura = true;

    if (activeAura === "high-energy") {
      matchesAura = item.rating >= 8;
    } else if (activeAura === "melancholy") {
      matchesAura = item.rating < 7.5;
    } else if (activeAura === "binge") {
      matchesAura = item.episodes >= 12;
    }

    return matchesSearch && matchesAura;
  });

  noResult.classList.toggle("hidden", filteredShows.length !== 0);

  contentCard.innerHTML = "";

  filteredShows.forEach((item) => {
    const card = document.createElement("article");
    card.className = "group flex flex-col";

    card.innerHTML = `
      <div class="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-white/[0.08] bg-surface transition group-hover:border-white/20">
        <div class="media-image h-full w-full"></div>
        <div class="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>
        <span class="media-type absolute left-2.5 top-2.5 rounded bg-dark/80 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur-sm"></span>
        <span class="media-rating absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-dark/80 px-2 py-0.5 text-xs font-semibold tabular-nums text-white backdrop-blur-sm"></span>
      </div>

      <div class="mt-3 flex flex-1 flex-col">
        <h3 class="media-title line-clamp-1 text-sm font-semibold text-zinc-100 transition group-hover:text-brand-light sm:text-base"></h3>
        <div class="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-400">
          <span class="media-genre line-clamp-1"></span>
          <span class="media-meta shrink-0 tabular-nums text-zinc-500"></span>
        </div>
      </div>
    `;

    // Safe text rendering via textContent (XSS-safe)
    card.querySelector(".media-title").textContent = item.title;
    card.querySelector(".media-type").textContent = formatTypeLabel(item.type);
    card.querySelector(".media-rating").textContent = `★ ${item.rating.toFixed(1)}`;
    card.querySelector(".media-genre").textContent = item.genre;

    const metaText = formatDurationOrEpisodes(item);
    const metaEl = card.querySelector(".media-meta");
    if (metaText) {
      metaEl.textContent = metaText;
    } else {
      metaEl.classList.add("hidden");
    }

    // Poster thumbnail handling
    const imageContainer = card.querySelector(".media-image");

    const showPlaceholder = () => {
      imageContainer.innerHTML = `
        <div class="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface px-4 text-center text-zinc-500">
          <svg class="h-7 w-7 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2"></rect>
            <circle cx="8.5" cy="9.5" r="1.5"></circle>
            <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.12 0L6 19"></path>
          </svg>
          <span class="text-xs font-medium">No Poster</span>
        </div>
      `;
    };

    if (item.image) {
      const img = document.createElement("img");

      img.alt = item.title;
      img.className =
        "h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]";
      img.loading = "lazy";

      img.addEventListener("error", showPlaceholder);

      try {
        const url = new URL(item.image);

        if (["http:", "https:"].includes(url.protocol)) {
          img.src = url.href;
          imageContainer.appendChild(img);
        } else {
          showPlaceholder();
        }
      } catch {
        showPlaceholder();
      }
    } else {
      showPlaceholder();
    }

    contentCard.appendChild(card);
  });
}

// Search media
searchInput.addEventListener("input", renderShows);

// Filter rating and episodes
document.querySelectorAll(".aura-btn").forEach((button) => {
  button.addEventListener("click", () => {
    activeAura = button.dataset.aura;

    document.querySelectorAll(".aura-btn").forEach((btn) => {
      btn.classList.remove("bg-brand", "text-white");
      btn.classList.add(
        "border",
        "border-white/10",
        "bg-surface",
        "text-zinc-300"
      );
    });

    button.classList.add("bg-brand", "text-white");
    button.classList.remove(
      "border",
      "border-white/10",
      "bg-surface",
      "text-zinc-300"
    );

    renderShows();
  });
});

// Filter All / Anime / Movie
document.querySelectorAll(".media-btn").forEach((button) => {
  button.addEventListener("click", () => {
    activeType = button.dataset.type;

    document.querySelectorAll(".media-btn").forEach((btn) => {
      btn.classList.remove("bg-brand", "text-white");
      btn.classList.add("text-zinc-400");
    });

    button.classList.add("bg-brand", "text-white");
    button.classList.remove("text-zinc-400");

    loadData();
  });
});

loadData();
