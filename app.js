document.addEventListener("DOMContentLoaded", () => {
  // Progressive scroll-reveal
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if (revealNodes.length && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01 }
    );
    revealNodes.forEach((node) => observer.observe(node));
  }

  // Mobile navigation toggle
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

  const PLAN_DETAILS = {
    "12 Hours": {
      kicker: "12 HOURS EXPRESS",
      title: "12-Hour Half-Day Rental",
      summary: "12 Hours — Ideal for quick city runs, meetings, or same-day trips.",
      body: "Great for local meetings, temple visits, airport drops, or quick same-day return journeys around Rayachoti.",
      daysOffset: 0
    },
    "24 Hours": {
      kicker: "24 HOURS FULL DAY",
      title: "24-Hour Full-Day Rental",
      summary: "24 Hours — Full-day self-drive flexibility.",
      body: "Enjoy a complete 24-hour cycle for family visits, outstation day trips, weddings, or weekend getaways.",
      daysOffset: 1
    },
    "Weekly (6 Days + 1 Day Free)": {
      kicker: "WEEKLY SPECIAL OFFER",
      title: "6 Days + 1 Day Free",
      summary: "Weekly Offer — Book for 6 days and get the 7th day completely free!",
      body: "Book for 6 days and drive the 7th day completely free. Ideal for a full week of travel across Andhra Pradesh and beyond.",
      daysOffset: 7
    },
    "Monthly (₹1,500/day)": {
      kicker: "MONTHLY SUPER SAVER",
      title: "₹1,500 Per Day",
      summary: "Monthly Offer — Special rate of ₹1,500 per day (30 days = ₹45,000).",
      body: "Lock in ₹1,500 per day on monthly self-drive rentals for daily commutes, business projects, and extended stays.",
      daysOffset: 30
    }
  };

  const resolvePlanKey = (rawPlan) => {
    if (!rawPlan) return null;
    const normalized = rawPlan.trim().toLowerCase();
    if (normalized === "12h" || normalized.includes("12")) return "12 Hours";
    if (normalized === "24h" || normalized.includes("24") || normalized === "daily") return "24 Hours";
    if (normalized.includes("week") || normalized.includes("6+1") || normalized.includes("6 days")) {
      return "Weekly (6 Days + 1 Day Free)";
    }
    if (normalized.includes("month") || normalized.includes("1500") || normalized.includes("1,500")) {
      return "Monthly (₹1,500/day)";
    }
    return null;
  };

  const addDays = (isoDate, offset) => {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + offset));
    return dt.toISOString().slice(0, 10);
  };

  const diffDays = (startIso, endIso) => {
    const [sy, sm, sd] = startIso.split("-").map(Number);
    const [ey, em, ed] = endIso.split("-").map(Number);
    const start = Date.UTC(sy, sm - 1, sd);
    const end = Date.UTC(ey, em - 1, ed);
    return Math.round((end - start) / 86400000);
  };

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
  const planNoteText = document.querySelector("#plan-note-text");
  const durationPill = document.querySelector("#date-duration-pill");

  if (carSelect && car) {
    const option = Array.from(carSelect.options).find(
      (item) => item.textContent.trim().toLowerCase() === car.trim().toLowerCase()
    );
    if (option) carSelect.value = option.value;
  }

  const updatePlanNote = () => {
    if (!planSelect || !planNoteText) return;
    const info = PLAN_DETAILS[planSelect.value];
    if (info) {
      planNoteText.textContent = info.summary;
    }
  };

  const updateDurationPill = () => {
    if (!durationPill || !pickupInput || !dropInput) return;
    if (!pickupInput.value || !dropInput.value) {
      durationPill.textContent = "";
      return;
    }
    const days = diffDays(pickupInput.value, dropInput.value);
    if (days < 0) {
      durationPill.textContent = "";
      return;
    }
    if (days === 0) {
      durationPill.textContent = "Duration: Same-day return (ideal for 12-hour slot)";
    } else if (days === 7) {
      durationPill.textContent = "Duration: 7 days — Weekly 6 Days + 1 Day Free applies";
    } else if (days >= 28 && planSelect && planSelect.value === "Monthly (₹1,500/day)") {
      const total = (days * 1500).toLocaleString("en-IN");
      durationPill.textContent = `Duration: ${days} days — Est. ₹${total} at ₹1,500/day`;
    } else {
      durationPill.textContent = `Duration: ${days} day${days === 1 ? "" : "s"}`;
    }
  };

  if (planSelect && plan) {
    const resolved = resolvePlanKey(plan);
    const option = Array.from(planSelect.options).find(
      (item) =>
        item.value === resolved ||
        item.textContent.toLowerCase() === plan.toLowerCase()
    );
    if (option) planSelect.value = option.value;
  }
  updatePlanNote();

  if (tripField && trip) tripField.value = trip;
  if (pickupInput && pickup) pickupInput.value = pickup;
  if (dropInput && drop) dropInput.value = drop;
  updateDurationPill();

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  [pickupInput, dropInput].forEach((input) => {
    if (input) input.min = localToday;
  });

  if (pickupInput && dropInput) {
    const syncDropSuggestion = (forceSuggest) => {
      if (!pickupInput.value) {
        updateDurationPill();
        return;
      }
      dropInput.min = pickupInput.value;
      if (dropInput.value && dropInput.value < pickupInput.value) {
        dropInput.value = "";
      }
      if ((!dropInput.value || forceSuggest) && planSelect) {
        const info = PLAN_DETAILS[planSelect.value];
        if (info) {
          dropInput.value = addDays(pickupInput.value, info.daysOffset);
        }
      }
      updateDurationPill();
    };

    pickupInput.addEventListener("change", () => syncDropSuggestion(false));
    dropInput.addEventListener("change", updateDurationPill);
    if (planSelect) {
      planSelect.addEventListener("change", () => {
        updatePlanNote();
        if (pickupInput.value) syncDropSuggestion(true);
      });
    }
  } else if (planSelect) {
    planSelect.addEventListener("change", updatePlanNote);
  }

  // Fleet category filters (Home & Fleet page)
  const filters = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll("[data-type]");
  const carsHead = document.querySelector('[data-group="cars"]');
  const vansHead = document.querySelector('[data-group="vans"]');

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      filters.forEach((item) => item.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      const filter = button.dataset.filter;

      cards.forEach((card) => {
        card.hidden = filter !== "All" && card.dataset.type !== filter;
      });

      if (carsHead) {
        carsHead.hidden = filter === "Van";
      }
      if (vansHead) {
        vansHead.hidden = filter !== "All" && filter !== "Van";
      }
    });
  });

  // Fleet quick-plan selector bar
  const fleetPlanBtns = document.querySelectorAll("[data-fleet-plan]");
  const carLinks = document.querySelectorAll("[data-car-link]");

  if (fleetPlanBtns.length && carLinks.length) {
    const syncFleetLinks = (selectedPlan) => {
      carLinks.forEach((link) => {
        const carName = link.dataset.carLink;
        const query = new URLSearchParams({ car: carName, plan: selectedPlan });
        link.href = `contact.html?${query}`;
      });
    };

    const activeBtn = Array.from(fleetPlanBtns).find(
      (btn) => btn.getAttribute("aria-pressed") === "true"
    );
    if (activeBtn) syncFleetLinks(activeBtn.dataset.fleetPlan);

    fleetPlanBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        fleetPlanBtns.forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        syncFleetLinks(btn.dataset.fleetPlan);
      });
    });
  }

  // Offers page interactive plan explorer
  const previewButtons = document.querySelectorAll("[data-plan-preview]");
  const estimatorSummary = document.querySelector("#estimator-summary");
  const explorerCar = document.querySelector("#explorer-car");
  const explorerDays = document.querySelector("#explorer-days");

  if (previewButtons.length && estimatorSummary) {
    let activePlanKey = "Weekly (6 Days + 1 Day Free)";

    const renderPreview = () => {
      const info = PLAN_DETAILS[activePlanKey];
      if (!info) return;

      const small = estimatorSummary.querySelector("small");
      const heading = estimatorSummary.querySelector("h3");
      const paragraph = estimatorSummary.querySelector("p");
      const link = estimatorSummary.querySelector("a");

      let title = info.title;
      let body = info.body;
      const chosenCar = explorerCar ? explorerCar.value : "";

      if (activePlanKey === "Monthly (₹1,500/day)" && explorerDays) {
        const days = Number(explorerDays.value) || 30;
        const total = (days * 1500).toLocaleString("en-IN");
        title = `₹1,500/day · Est. ₹${total} (${days} days)`;
      }

      if (chosenCar) {
        body = `${chosenCar}: ${body}`;
      }

      const query = new URLSearchParams({ plan: activePlanKey });
      if (chosenCar) query.set("car", chosenCar);

      if (small) small.textContent = info.kicker;
      if (heading) heading.textContent = title;
      if (paragraph) paragraph.textContent = body;
      if (link) link.href = `contact.html?${query}`;
    };

    previewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        previewButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        activePlanKey = resolvePlanKey(btn.dataset.planPreview) || activePlanKey;
        renderPreview();
      });
    });

    if (explorerCar) explorerCar.addEventListener("change", renderPreview);
    if (explorerDays) explorerDays.addEventListener("change", renderPreview);
    renderPreview();
  }

  // Quick availability dock (Home)
  const quickForm = document.querySelector("#quick");
  if (quickForm) {
    quickForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!quickForm.reportValidity()) return;

      const data = new FormData(quickForm);
      const query = new URLSearchParams({
        plan: data.get("plan") || "24 Hours",
        pickup: data.get("pickup"),
        drop: data.get("drop")
      });
      window.location.href = `contact.html?${query}`;
    });
  }

  // WhatsApp booking enquiry form (Contact)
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
        `Rental plan & offer: ${data.get("plan")}`,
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

  // Home offers image slider
  const slider = document.querySelector("[data-slider]");
  if (slider) {
    const track = slider.querySelector(".slider-track");
    const slides = slider.querySelectorAll(".slider-slide");
    const dots = slider.querySelectorAll("[data-slide-to]");
    const prevBtn = document.querySelector("[data-slide-prev]");
    const nextBtn = document.querySelector("[data-slide-next]");

    if (track && slides.length) {
      let current = 0;
      let timer = null;
      const total = slides.length;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const goTo = (index) => {
        current = ((index % total) + total) % total;
        track.style.transform = `translateX(-${current * 100}%)`;
        dots.forEach((dot, i) => {
          dot.setAttribute("aria-selected", String(i === current));
        });
      };

      const startAuto = () => {
        if (reducedMotion || timer) return;
        timer = window.setInterval(() => goTo(current + 1), 5000);
      };

      const stopAuto = () => {
        if (timer) {
          window.clearInterval(timer);
          timer = null;
        }
      };

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          stopAuto();
          goTo(current - 1);
          startAuto();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          stopAuto();
          goTo(current + 1);
          startAuto();
        });
      }

      dots.forEach((dot) => {
        dot.addEventListener("click", () => {
          stopAuto();
          goTo(Number(dot.dataset.slideTo));
          startAuto();
        });
      });

      slider.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          stopAuto();
          goTo(current - 1);
        } else if (event.key === "ArrowRight") {
          stopAuto();
          goTo(current + 1);
        }
      });

      let touchStartX = 0;
      let touchStartY = 0;
      slider.addEventListener(
        "touchstart",
        (event) => {
          touchStartX = event.changedTouches[0].clientX;
          touchStartY = event.changedTouches[0].clientY;
          stopAuto();
        },
        { passive: true }
      );
      slider.addEventListener(
        "touchend",
        (event) => {
          const deltaX = event.changedTouches[0].clientX - touchStartX;
          const deltaY = event.changedTouches[0].clientY - touchStartY;
          if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
            goTo(deltaX < 0 ? current + 1 : current - 1);
          }
          startAuto();
        },
        { passive: true }
      );

      slider.addEventListener("mouseenter", stopAuto);
      slider.addEventListener("mouseleave", startAuto);
      slider.addEventListener("focusin", stopAuto);
      slider.addEventListener("focusout", startAuto);

      goTo(0);
      startAuto();
    }
  }
});
