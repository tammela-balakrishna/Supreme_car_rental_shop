document.addEventListener("DOMContentLoaded", () => {
  const menu = document.querySelector(".menu");
  const nav = document.querySelector("#nav");

  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") === "true";
      menu.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        menu.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  const car = params.get("car");
  const plan = params.get("plan");
  const trip = params.get("trip");
  const pickup = params.get("pickup");
  const drop = params.get("drop");

  const carSelect = document.querySelector('select[name="car"]');
  const planSelect = document.querySelector('select[name="plan"]');
  const tripField = document.querySelector('textarea[name="trip"]');
  const pickupInput = document.querySelector('input[name="pickup"]');
  const dropInput = document.querySelector('input[name="drop"]');

  if (carSelect && car) {
    const option = Array.from(carSelect.options).find(
      (item) => item.textContent.trim() === car
    );
    if (option) carSelect.value = option.value;
  }
  if (planSelect && plan) {
    const option = Array.from(planSelect.options).find(
      (item) => item.textContent.toLowerCase() === plan.toLowerCase()
    );
    if (option) planSelect.value = option.value;
  }
  if (tripField && trip) tripField.value = trip;
  if (pickupInput && pickup) pickupInput.value = pickup;
  if (dropInput && drop) dropInput.value = drop;

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  [pickupInput, dropInput].forEach((input) => {
    if (input) input.min = localToday;
  });
  if (pickupInput && dropInput) {
    pickupInput.addEventListener("change", () => {
      dropInput.min = pickupInput.value || localToday;
      if (dropInput.value && dropInput.value < pickupInput.value) {
        dropInput.value = "";
      }
    });
  }

  const filters = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll("[data-type]");

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      filters.forEach((item) => item.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      const filter = button.dataset.filter;

      cards.forEach((card) => {
        card.hidden = filter !== "All" && card.dataset.type !== filter;
      });
    });
  });

  const quickForm = document.querySelector("#quick");
  if (quickForm) {
    quickForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!quickForm.reportValidity()) return;

      const data = new FormData(quickForm);
      const query = new URLSearchParams({
        pickup: data.get("pickup"),
        drop: data.get("drop")
      });
      window.location.href = `contact.html?${query}`;
    });
  }

  const enquiryForm = document.querySelector("#enquiry");
  if (enquiryForm) {
    enquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!enquiryForm.reportValidity()) return;

      const data = new FormData(enquiryForm);
      const message = [
        "Hello Supreme Self-Drive Car Rentals!",
        "",
        `Preferred vehicle: ${data.get("car")}`,
        `Rental plan: ${data.get("plan")}`,
        `Pickup date: ${data.get("pickup")}`,
        `Return date: ${data.get("drop")}`,
        `Trip details: ${data.get("trip") || "Not specified"}`
      ].join("\n");

      window.open(
        `https://wa.me/919701307267?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }
});
