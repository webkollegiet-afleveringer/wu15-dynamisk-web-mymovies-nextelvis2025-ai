const API_BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/";
const POSTER_SIZE = "w500";
const THUMB_SIZE = "w300";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const setActiveScreen = (id) => {};

function imgUrl(path, size = POSTER_SIZE) {
  return path ? `${IMG_BASE}${size}${path}` : "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='450'/>";
}

// --------- API ---------
async function tmdb(path, params = {}) {
  const url = new URL(API_BASE + path);
  url.searchParams.set("api_key", "9362fa9763b49006fcaf235fc3a74ae5");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

const getNowPlaying = (page = 1) => tmdb("/movie/now_playing", { page, region: "DK", language: "da-DK" });
const getPopular    = (page = 1) => tmdb("/movie/popular", { page, region: "DK", language: "da-DK" });

function renderPosterCard(movie) {
  const li = document.createElement("article");
  li.className = "poster-card";
  li.innerHTML = `
    <a class="card-link" href="detail.html?id=${movie.id}" aria-label="${movie.title}">
      <img class="poster-thumb" src="${imgUrl(movie.poster_path)}" alt="${movie.title}" loading="lazy" />
      <div class="poster-body">
        <h3 class="poster-title">${movie.title}</h3>
        <div class="meta-line">
          <span class="star">★</span>
          <span>${(movie.vote_average || 0).toFixed(1)} / 10</span>
        </div>
      </div>
    </a>
  `;
  return li;
}

function renderListCard(movie) {
  const article = document.createElement("article");
  article.className = "list-card";
  article.innerHTML = `
    <a class="card-link" href="detail.html?id=${movie.id}">
      <img class="list-thumb" src="${imgUrl(movie.backdrop_path || movie.poster_path, THUMB_SIZE)}" alt="${movie.title}" loading="lazy"/>
    </a>
    <div>
      <a class="card-link" href="detail.html?id=${movie.id}">
        <h3 class="list-title">${movie.title}</h3>
      </a>
      <div class="meta-line">
        <span class="star">★</span><span>${(movie.vote_average || 0).toFixed(1)}</span>
      </div>
    </div>
  `;
  return article;
}

async function loadHome() {
  setActiveScreen("#homeView");
  const [now, pop] = await Promise.all([getNowPlaying(), getPopular()]);
  const nowWrap = $("#nowPlaying"); nowWrap.innerHTML = "";
  now.results.slice(0, 10).forEach(m => nowWrap.appendChild(renderPosterCard(m)));

  const popWrap = $("#popular"); popWrap.innerHTML = "";
  pop.results.slice(0, 10).forEach(m => popWrap.appendChild(renderListCard(m)));
}

function router() {
  const hash = location.hash || "#/home";
  if (hash.startsWith("#/movie/")) {
    const id = hash.split("/")[2];
    loadDetail(id).catch(err => console.error(err));
    setActiveTab("home");
  } else {
    loadHome().catch(err => console.error(err));
    setActiveTab("home");
  }
}

function setActiveTab(name) {
  $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.nav === name));
}









// --------- Dark mode switch ---------
const THEME_KEY = "myMoviesTheme";

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);

  
  const btn = document.getElementById("themeSwitch");
  if (btn) {
    btn.setAttribute("data-checked", String(isDark));
    btn.setAttribute("aria-pressed", String(isDark));
  }
}

function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
}

function toggleThemeWithTransition(checked, originEl) {
  const theme = checked ? "dark" : "light";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsVT = typeof document.startViewTransition === "function" && !prefersReduced;

  if (!supportsVT || !originEl) {
    if (navigator.vibrate) navigator.vibrate(12);
    setTheme(theme);
    return;
  }


  const vt = document.startViewTransition(() => setTheme(theme));
  vt.ready.then(() => {
    const rect = originEl.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const right = window.innerWidth - rect.left;
    const bottom = window.innerHeight - rect.top;
    const maxRadius = Math.hypot(Math.max(rect.left, right), Math.max(rect.top, bottom));

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`
        ]
      },
      {
        duration: 700,
        easing: "cubic-bezier(0.25, 1, 0.5, 1)",
        pseudoElement: "::view-transition-new(root)"
      }
    );
  });
}

(function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(saved || preferred);

  const btn = document.getElementById("themeSwitch");
  if (btn) {
    btn.addEventListener("click", (e) => {
      const isChecked = btn.getAttribute("data-checked") !== "true";
      toggleThemeWithTransition(isChecked, btn);
    });
  }
})();



(function init() {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(saved);
  router();
})();