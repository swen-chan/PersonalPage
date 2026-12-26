// Native links and the sticky header also work without this enhancement.
const header = document.querySelector(".page-header");
const toggle = header.querySelector(".nav-toggle");

function closeMenu() {
  if (toggle.getAttribute("aria-expanded") === "true") {
    toggle.setAttribute("aria-expanded", "false");
  }
}

function updateHeader() {
  closeMenu();
  header.classList.toggle("is-reading", window.scrollY > 100);
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  toggle.setAttribute("aria-expanded", toggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("click", (event) => {
  if (!toggle.contains(event.target)) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    toggle.focus({ preventScroll: true });
  }
});

window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("pageshow", updateHeader);
updateHeader();
