// Preserve only section anchors shared by both editions.
const languageLinks = document.querySelectorAll("[data-lang-toggle]");
function syncLanguageLinks() {
  const section = document.getElementById(location.hash.slice(1));
  for (const link of languageLinks) {
    link.hash = section?.matches("article, footer") ? section.id : "";
  }
}
window.addEventListener("hashchange", syncLanguageLinks);
syncLanguageLinks();

const copy = document.getElementById("copy");
const exercise = document.getElementById("prompt");
const feedback = document.getElementById("copy-status");
let clearFeedback;
copy.hidden = false;
copy.addEventListener("click", async () => {
  clearTimeout(clearFeedback);
  try {
    await navigator.clipboard.writeText(exercise.textContent);
    feedback.textContent = copy.dataset.success;
  } catch {
    window.getSelection()?.selectAllChildren(exercise);
    feedback.textContent = copy.dataset.failure;
  }
  clearFeedback = setTimeout(() => { feedback.textContent = ""; }, 4000);
});

const calculator = document.getElementById("calculator");
const breakdown = document.getElementById("breakdown");
const baseFee = 20;
const maxTip = 2;
const gasUsed = 21_000;

function updateFee() {
  const cap = Number(calculator.querySelector("input:checked").value);
  const blocked = cap < baseFee;
  breakdown.hidden = blocked;
  document.getElementById("blocked").hidden = !blocked;
  document.getElementById("full-tip").hidden = cap < baseFee + maxTip;
  document.getElementById("limited-tip").hidden = blocked || cap >= baseFee + maxTip;
  if (blocked) return;

  const tip = Math.min(maxTip, cap - baseFee);
  const price = baseFee + tip;
  document.getElementById("tip").textContent = tip + " gwei";
  document.getElementById("price").textContent = price + " gwei";
  document.getElementById("total").textContent = (price * gasUsed / 1e9).toFixed(6) + " ETH";
}

calculator.addEventListener("change", updateFee);
updateFee();
document.getElementById("comparison").hidden = true;
calculator.hidden = false;
