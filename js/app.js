import { mountDraw } from "./apps/draw.js";

const apps = [
  {
    id: "draw",
    name: "Draw on image",
    blurb: "Paint pixels and save the picture",
    mount: mountDraw,
  },
];

const nav = document.querySelector("#app-nav");
const workspace = document.querySelector("#workspace");
let cleanup = () => {};
let active = null;

const penIcon = `
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
    <path d="M4 20l4.2-1.1L19 8.1 15.9 5 5.1 15.8 4 20z"></path>
    <path d="M13.8 7.1l3.1 3.1"></path>
  </svg>
`;

function renderNav() {
  nav.innerHTML = apps
    .map((app) => {
      const current = app.id === active ? ' aria-current="page"' : "";
      return `
        <button type="button" class="app-link" data-app="${app.id}"${current}>
          <span class="app-icon">${penIcon}</span>
          <span class="app-copy">
            <span class="app-name">${app.name}</span>
            <span class="app-blurb">${app.blurb}</span>
          </span>
        </button>
      `;
    })
    .join("");
}

function openApp(id) {
  const app = apps.find((item) => item.id === id);
  if (!app || id === active) return;
  cleanup();
  active = id;
  document.title = `${app.name} · HtmlTool`;
  workspace.setAttribute("aria-label", app.name);
  renderNav();
  const nextCleanup = app.mount(workspace);
  cleanup = typeof nextCleanup === "function" ? nextCleanup : () => {};
}

nav.addEventListener("click", (event) => {
  const button = event.target.closest("[data-app]");
  if (!button) return;
  openApp(button.dataset.app);
});

openApp("draw");
