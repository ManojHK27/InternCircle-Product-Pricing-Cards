const state = {
  yearly: false,
  currency: "INR",
  symbol: "₹",
  rate: 1,
  seats: 5,
  selectedPlan: "Pro"
};

// Base monthly/yearly prices in INR
const PLAN_CONFIG = {
  Starter: { monthly: 0, yearly: 0, perSeat: false },
  Pro: { monthly: 499, yearly: 399, perSeat: false },
  Business: { monthlyPerSeat: 200, yearlyPerSeat: 160, perSeat: true }
};

// DOM Elements
const toggle = document.getElementById("billing-toggle");
const monthlyLabel = document.getElementById("monthly-label");
const yearlyLabel = document.getElementById("yearly-label");
const currencyBtns = document.querySelectorAll(".curr-btn");
const seatSlider = document.getElementById("seat-slider");
const seatCountDisplay = document.getElementById("seat-count-display");
const volumeBadge = document.getElementById("volume-discount-badge");

const priceEls = document.querySelectorAll(".price-value");
const symbolEls = document.querySelectorAll(".currency-symbol");
const dynamicNotes = document.querySelectorAll(".dynamic-note");
const businessPriceEl = document.getElementById("business-price");
const businessUnitEl = document.getElementById("business-unit");
const businessNoteEl = document.getElementById("business-note");
const dynamicSeatFeature = document.getElementById("dynamic-seat-feature");
const dynamicStorageFeature = document.getElementById("dynamic-storage-feature");

// Helper: Format Currency
function formatAmount(inrValue) {
  const converted = Math.round(inrValue * state.rate);
  return converted.toLocaleString(state.currency === "INR" ? "en-IN" : "en-US");
}

// Helper: Calculate Business Volume Discount
function getSeatDiscount(seats) {
  if (seats >= 25) return 0.20; // 20% off
  if (seats >= 10) return 0.10; // 10% off
  return 0;
}

// Master UI Render Function
function renderPricing() {
  // Update currency symbols
  symbolEls.forEach((el) => (el.textContent = state.symbol));

  // Update Starter & Pro
  priceEls.forEach((el) => {
    if (el.dataset.perSeat === "true") return;
    const base = state.yearly ? Number(el.dataset.yearly) : Number(el.dataset.monthly);
    el.textContent = formatAmount(base);
  });

  // Update Business dynamic seat calculation
  const baseSeatRate = state.yearly
    ? PLAN_CONFIG.Business.yearlyPerSeat
    : PLAN_CONFIG.Business.monthlyPerSeat;
  const discount = getSeatDiscount(state.seats);
  const effectiveSeatRate = Math.round(baseSeatRate * (1 - discount));
  const totalBusinessMonthly = effectiveSeatRate * state.seats;

  businessPriceEl.textContent = formatAmount(totalBusinessMonthly);
  businessUnitEl.textContent = `/ mo (${state.seats} ${state.seats === 1 ? "seat" : "seats"})`;

  // Update dynamic notes
  dynamicNotes.forEach((note) => {
    if (note.id === "business-note") return;
    note.textContent = state.yearly ? "Billed annually · 20% savings" : "Billed monthly";
  });

  const cycleText = state.yearly ? "Billed annually" : "Billed monthly";
  businessNoteEl.textContent = `${cycleText} · ${state.symbol}${formatAmount(effectiveSeatRate)}/seat`;

  // Update Business feature bullets
  dynamicSeatFeature.textContent = `${state.seats} full workspace ${state.seats === 1 ? "seat" : "seats"}`;
  dynamicStorageFeature.textContent = `${state.seats * 100} GB`;

  // Update slider badge
  seatCountDisplay.textContent = `${state.seats} ${state.seats === 1 ? "seat" : "seats"}`;
  if (discount > 0) {
    volumeBadge.textContent = `${discount * 100}% Team Volume Discount Applied`;
    volumeBadge.classList.remove("hidden");
  } else {
    volumeBadge.classList.add("hidden");
  }
}

// 1. Billing Toggle Event
toggle.addEventListener("click", () => {
  state.yearly = !state.yearly;
  toggle.setAttribute("aria-checked", String(state.yearly));
  toggle.setAttribute(
    "aria-label",
    state.yearly ? "Switch to monthly billing" : "Switch to yearly billing"
  );
  monthlyLabel.classList.toggle("chosen", !state.yearly);
  yearlyLabel.classList.toggle("chosen", state.yearly);
  renderPricing();
});

// 2. Currency Switcher Event
currencyBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currencyBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.currency = btn.dataset.currency;
    state.symbol = btn.dataset.symbol;
    state.rate = Number(btn.dataset.rate);
    renderPricing();
  });
});

// 3. Team Seat Slider Event
seatSlider.addEventListener("input", (e) => {
  state.seats = Number(e.target.value);
  renderPricing();
});

// 4. Interactive Comparison Filter
const filterPills = document.querySelectorAll(".pill");
const tableRows = document.querySelectorAll(".compare-table tbody tr");

filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    const category = pill.dataset.filter;

    tableRows.forEach((row) => {
      const match = category === "all" || row.dataset.cat === category;
      row.style.display = match ? "" : "none";
    });
  });
});

// 5. Card Pointer Spotlight Effect
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  });
});

// 6. Interactive Checkout / Trial Modal
const modal = document.getElementById("plan-modal");
const closeModalBtn = document.getElementById("close-modal");
const doneModalBtn = document.getElementById("done-modal-btn");
const checkoutForm = document.getElementById("checkout-form");
const checkoutSuccess = document.getElementById("checkout-success");

function openPlanModal(planName) {
  state.selectedPlan = planName;
  checkoutForm.hidden = false;
  checkoutSuccess.hidden = true;

  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const summaryName = document.getElementById("summary-plan-name");
  const summarySubtotal = document.getElementById("summary-subtotal");
  const summaryTax = document.getElementById("summary-tax");
  const summaryTotal = document.getElementById("summary-total");
  const discountRow = document.getElementById("summary-discount-row");
  const savingsEl = document.getElementById("summary-savings");

  const cycleLabel = state.yearly ? "Annual" : "Monthly";
  let monthlyInr = 0;
  let fullMonthlyInr = 0;

  if (planName === "Starter") {
    modalTitle.textContent = "Create your free Starter workspace";
    modalSubtitle.textContent = "Free forever. Upgrade anytime as your projects grow.";
    summaryName.textContent = "Planify Starter (Free Forever)";
  } else if (planName === "Pro") {
    modalTitle.textContent = "Start your 14-day Pro trial";
    modalSubtitle.textContent = "Full access to unlimited projects & analytics. Cancel anytime.";
    monthlyInr = state.yearly ? PLAN_CONFIG.Pro.yearly : PLAN_CONFIG.Pro.monthly;
    fullMonthlyInr = PLAN_CONFIG.Pro.monthly;
    summaryName.textContent = `Planify Pro (${cycleLabel})`;
  } else {
    modalTitle.textContent = `Set up Planify Business (${state.seats} seats)`;
    modalSubtitle.textContent = "Includes SSO, RBAC, and dedicated onboarding support.";
    const seatDiscount = getSeatDiscount(state.seats);
    const rate = state.yearly
      ? PLAN_CONFIG.Business.yearlyPerSeat
      : PLAN_CONFIG.Business.monthlyPerSeat;
    monthlyInr = Math.round(rate * (1 - seatDiscount)) * state.seats;
    fullMonthlyInr = PLAN_CONFIG.Business.monthlyPerSeat * state.seats;
    summaryName.textContent = `Planify Business · ${state.seats} seats (${cycleLabel})`;
  }

  const billedAmount = state.yearly ? monthlyInr * 12 : monthlyInr;
  const fullBilledAmount = state.yearly ? fullMonthlyInr * 12 : fullMonthlyInr;
  const savings = fullBilledAmount - billedAmount;
  const tax = Math.round(billedAmount * 0.18);

  summarySubtotal.textContent = `${state.symbol}${formatAmount(billedAmount)}`;
  summaryTax.textContent = `${state.symbol}${formatAmount(tax)}`;

  if (savings > 0) {
    discountRow.hidden = false;
    savingsEl.textContent = `-${state.symbol}${formatAmount(savings)}`;
  } else {
    discountRow.hidden = true;
  }

  if (planName === "Starter") {
    summaryTotal.textContent = `${state.symbol}0`;
  } else if (planName === "Pro") {
    summaryTotal.textContent = `${state.symbol}0 today (then ${state.symbol}${formatAmount(billedAmount + tax)})`;
  } else {
    summaryTotal.textContent = `${state.symbol}${formatAmount(billedAmount + tax)}`;
  }

  modal.hidden = false;
  document.getElementById("work-email").focus();
}

function closeModal() {
  modal.hidden = true;
}

document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", () => openPlanModal(btn.dataset.openModal));
});

closeModalBtn.addEventListener("click", closeModal);
doneModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) closeModal();
});

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("work-email").value;
  const workspace = document.getElementById("workspace-name").value;
  checkoutForm.hidden = true;
  checkoutSuccess.hidden = false;
  document.getElementById("success-msg").textContent =
    `Workspace "${workspace}" on Planify ${state.selectedPlan} is ready. Magic link sent to ${email}.`;
});

// Initial render
renderPricing();
