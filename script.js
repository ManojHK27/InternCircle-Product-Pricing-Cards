const toggle = document.getElementById("billing-toggle");
const monthlyLabel = document.getElementById("monthly-label");
const yearlyLabel = document.getElementById("yearly-label");
const prices = document.querySelectorAll(".price strong");
const notes = document.querySelectorAll(".dynamic-note");

function changeBilling() {
  const yearly = toggle.getAttribute("aria-checked") !== "true";
  toggle.setAttribute("aria-checked", String(yearly));
  toggle.setAttribute("aria-label", yearly ? "Switch to monthly billing" : "Switch to yearly billing");
  monthlyLabel.classList.toggle("chosen", !yearly);
  yearlyLabel.classList.toggle("chosen", yearly);

  prices.forEach((price) => {
    const amount = yearly ? price.dataset.yearly : price.dataset.monthly;
    price.textContent = Number(amount).toLocaleString("en-IN");
  });
  notes.forEach((note) => {
    note.textContent = yearly ? "Billed annually · 20% savings" : "Billed monthly";
  });
}

toggle.addEventListener("click", changeBilling);
