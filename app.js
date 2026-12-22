import { SITE_CONFIG } from "./config.js";

/* ============================================================================
   STORAGE & SEEDED SAMPLE APPOINTMENTS
   ============================================================================ */

const STORAGE_KEY = "gastineau_tarot_appointments_v1";

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getNextMatchingDay(daysAheadMin, allowedDays) {
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  for (let offset = daysAheadMin; offset < daysAheadMin + 21; offset++) {
    const candidate = new Date(base);
    candidate.setDate(base.getDate() + offset);
    if (allowedDays.includes(candidate.getDay())) {
      return toDateKey(candidate);
    }
  }
  return toDateKey(base);
}

function createSeedAppointments() {
  return [
    {
      id: "JNU-2041",
      formatId: "sacred-willoughby",
      tierId: "seasonal-forecast",
      dateKey: getNextMatchingDay(1, [1, 2, 3, 4, 5]),
      timeSlot: "10:00",
      guestName: "Morgan H.",
      guestPhone: "(907) 555-0182",
      guestEmail: "morgan.h@example.com",
      visitorRole: "Legislative Session",
      guestExtra: "Capitol staff — prefers quiet corner table",
      intention: "Clarity and boundaries heading into the upcoming legislative session.",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
    {
      id: "JNU-2042",
      formatId: "phone",
      tierId: "full-alaskan",
      dateKey: getNextMatchingDay(2, [0, 1, 2, 3, 4, 5, 6]),
      timeSlot: "18:30",
      guestName: "Sienna K.",
      guestPhone: "(907) 555-0139",
      guestEmail: "sienna.k@example.com",
      visitorRole: "Juneau Local",
      guestExtra: "Douglas Island",
      intention: "Thinking about a career change this spring.",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
  ];
}

function loadAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedAppointments();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return createSeedAppointments();
  }
}

function saveAppointments(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/* ============================================================================
   FORMATTING HELPERS
   ============================================================================ */

function formatTime12h(hhmm) {
  const [hStr, mStr] = hhmm.split(":");
  let h = Number(hStr);
  const suffix = h >= 12 ? "PM" : "AM";
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${h}:${mStr} ${suffix}`;
}

function formatEndTime12h(hhmm, durationMinutes) {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h * 60 + m + durationMinutes;
  const endH = Math.floor(total / 60) % 24;
  const endM = String(total % 60).padStart(2, "0");
  return formatTime12h(`${String(endH).padStart(2, "0")}:${endM}`);
}

function formatReadableDate(dateKey) {
  if (!dateKey) return "Choose a date";
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ============================================================================
   APP STATE
   ============================================================================ */

const today = new Date();
today.setHours(0, 0, 0, 0);

const state = {
  appointments: loadAppointments(),
  selectedFormatId:
    SITE_CONFIG.currentSeason === "summer" ? "sacred-franklin" : "sacred-willoughby",
  selectedTierId: "full-alaskan",
  calendarYear: today.getFullYear(),
  calendarMonth: today.getMonth(),
  selectedDateKey: null,
  selectedTimeSlot: null,
  visitorRole: "Juneau Local",
  lastConfirmedBooking: null,
  readerFilter: "all",
  deckCards: [],
  drawnCardIndex: null,
};

/* ============================================================================
   INITIAL HYDRATION FROM CONFIG.JS
   ============================================================================ */

function hydrateStaticConfig() {
  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = SITE_CONFIG.brandName;
  });
  document.querySelectorAll("[data-reader-name]").forEach((el) => {
    el.textContent = SITE_CONFIG.readerName;
  });
  document.querySelectorAll("[data-hero-quote]").forEach((el) => {
    el.textContent = `“${SITE_CONFIG.heroQuote}”`;
  });
  document.querySelectorAll("[data-contact-phone]").forEach((el) => {
    el.textContent = SITE_CONFIG.contactPhone;
  });
  document.querySelectorAll("[data-contact-email]").forEach((el) => {
    el.textContent = SITE_CONFIG.contactEmail;
  });
  document.querySelectorAll("[data-tz-label]").forEach((el) => {
    el.textContent = `(${SITE_CONFIG.timezoneLabel})`;
  });
  const yearEl = document.getElementById("footerYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderSacredLocations();
  renderTierShowcase();
}

function renderSacredLocations() {
  const grid = document.getElementById("sacredLocationsGrid");
  if (!grid) return;

  const w = SITE_CONFIG.formats["sacred-willoughby"];
  const f = SITE_CONFIG.formats["sacred-franklin"];

  const locations = [
    { data: w, isActive: SITE_CONFIG.currentSeason === "winter" },
    { data: f, isActive: SITE_CONFIG.currentSeason === "summer" },
  ];

  grid.innerHTML = locations
    .map(
      ({ data, isActive }) => `
      <div class="location-box ${isActive ? "active-season" : ""}">
        <span class="loc-pill">${escapeHtml(data.badge)}</span>
        <h3>${escapeHtml(data.shortTitle)}</h3>
        <p>${escapeHtml(data.address)}</p>
        <p class="loc-hours">${escapeHtml(data.hoursSummary)}</p>
        <p>${escapeHtml(data.seasonNote)}</p>
      </div>
    `
    )
    .join("");
}

function renderTierShowcase() {
  const grid = document.getElementById("tiersGrid");
  if (!grid) return;

  grid.innerHTML = SITE_CONFIG.tiers
    .map(
      (tier) => `
      <article class="tier-card ${tier.featured ? "featured" : ""}">
        ${tier.featured ? `<span class="featured-ribbon">Most Requested</span>` : ""}
        <div class="tier-top">
          <div>
            <span class="tier-duration">${tier.durationMinutes} Minutes</span>
            <h3>${escapeHtml(tier.name)}</h3>
          </div>
          <div class="tier-price-wrap">
            <span class="tier-price">$${tier.price}</span>
            <span class="tier-price-note">${escapeHtml(tier.priceNote)}</span>
          </div>
        </div>
        <p class="tier-bestfor"><strong>Ideal for:</strong> ${escapeHtml(tier.bestFor)}</p>
        <p class="tier-summary">${escapeHtml(tier.summary)}</p>
        <ul class="tier-list">
          ${tier.includes.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
        <button
          type="button"
          class="btn ${tier.featured ? "btn-primary" : "btn-secondary"}"
          data-pick-tier="${tier.id}"
        >
          Book ${escapeHtml(tier.name)}
        </button>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-pick-tier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedTierId = btn.dataset.pickTier;
      resetConfirmationIfVisible();
      renderBookingTierOptions();
      updateSummary();
      document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

/* ============================================================================
   INTERACTIVE ALASKAN MINI-DECK
   ============================================================================ */

const CARD_GLYPHS = {
  raven: "✦",
  glacier: "◈",
  spruce: "❋",
  tide: "≈",
  mountain: "▲",
  aurora: "✧",
};

function shuffleAlaskanThree() {
  const pool = [...SITE_CONFIG.alaskanDeck];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.deckCards = pool.slice(0, 3);
  state.drawnCardIndex = null;
  renderDeckFan();
  renderDrawnCardPanel();
}

function renderDeckFan() {
  const fan = document.getElementById("cardFan");
  if (!fan) return;

  fan.innerHTML = state.deckCards
    .map((card, idx) => {
      const flipped = state.drawnCardIndex === idx;
      return `
        <button
          type="button"
          class="tarot-pick ${flipped ? "is-flipped is-selected" : ""}"
          data-card-idx="${idx}"
          aria-label="Draw tarot card ${idx + 1}"
          aria-pressed="${flipped}"
        >
          <span class="tarot-pick-inner">
            <span class="tarot-face tarot-back">
              <img src="./assets/raven-emblem.jpg" alt="" />
            </span>
            <span class="tarot-face tarot-front">
              <span class="tarot-front-num">${escapeHtml(card.numeral)}</span>
              <span class="tarot-front-glyph" aria-hidden="true">${CARD_GLYPHS[card.id] || "✦"}</span>
              <div>
                <div class="tarot-front-name">${escapeHtml(card.name)}</div>
                <div class="tarot-front-sub">${escapeHtml(card.traditional)}</div>
              </div>
            </span>
          </span>
        </button>
      `;
    })
    .join("");

  fan.querySelectorAll("[data-card-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.drawnCardIndex = Number(btn.dataset.cardIdx);
      renderDeckFan();
      renderDrawnCardPanel();
    });
  });
}

function renderDrawnCardPanel() {
  const sub = document.getElementById("drawnCardSub");
  const title = document.getElementById("drawnCardTitle");
  const keywords = document.getElementById("drawnCardKeywords");
  const message = document.getElementById("drawnCardMessage");
  const cta = document.getElementById("bookFromCardBtn");

  if (state.drawnCardIndex === null) {
    sub.textContent = "Waiting for your draw";
    title.textContent = "Choose a card to begin";
    keywords.innerHTML = "";
    message.textContent =
      "Each card pairs traditional Major Arcana wisdom with the natural rhythms of Southeast Alaska—from the Raven’s quick wit to the slow power of Mendenhall Ice.";
    cta.hidden = true;
    return;
  }

  const card = state.deckCards[state.drawnCardIndex];
  sub.textContent = `${card.numeral} · ${card.traditional} · ${card.element}`;
  title.textContent = card.name;
  keywords.innerHTML = card.keywords
    .map((k) => `<span class="keyword-chip">${escapeHtml(k)}</span>`)
    .join("");
  message.textContent = card.message;
  cta.hidden = false;
}

/* ============================================================================
   APPOINTMENT TAKER — FORMATS, TIERS, CALENDAR & TIME SLOTS
   ============================================================================ */

function getSelectedFormat() {
  return SITE_CONFIG.formats[state.selectedFormatId];
}

function getSelectedTier() {
  return SITE_CONFIG.tiers.find((t) => t.id === state.selectedTierId) || SITE_CONFIG.tiers[1];
}

function findFirstAvailableDateKey(formatId) {
  const fmt = SITE_CONFIG.formats[formatId];
  const cursor = new Date(today);
  for (let i = 0; i < 60; i++) {
    const candidate = new Date(cursor);
    candidate.setDate(cursor.getDate() + i);
    if (fmt.availableDays.includes(candidate.getDay())) {
      const key = toDateKey(candidate);
      const openCount = getAvailableSlotsForDate(key, formatId).filter((s) => !s.booked).length;
      if (openCount > 0) return key;
    }
  }
  return toDateKey(today);
}

function getAvailableSlotsForDate(dateKey, formatId) {
  const fmt = SITE_CONFIG.formats[formatId];
  const bookedTimes = new Set(
    state.appointments
      .filter((a) => a.dateKey === dateKey && a.status !== "cancelled")
      .map((a) => a.timeSlot)
  );
  return fmt.slots.map((slot) => ({
    time: slot,
    booked: bookedTimes.has(slot),
  }));
}

function renderFormatOptions() {
  const container = document.getElementById("formatOptions");
  if (!container) return;

  const formats = Object.values(SITE_CONFIG.formats);
  container.innerHTML = formats
    .map(
      (fmt) => `
      <button
        type="button"
        class="choice-tile ${state.selectedFormatId === fmt.id ? "is-active" : ""}"
        data-format-id="${fmt.id}"
        role="radio"
        aria-checked="${state.selectedFormatId === fmt.id}"
      >
        <span class="choice-badge">${escapeHtml(fmt.badge)}</span>
        <span class="choice-title">${escapeHtml(fmt.shortTitle)}</span>
        <span class="choice-sub">${escapeHtml(fmt.hoursSummary)}</span>
      </button>
    `
    )
    .join("");

  container.querySelectorAll("[data-format-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedFormatId = btn.dataset.formatId;
      ensureValidSelectedDate();
      renderFormatOptions();
      renderCalendar();
      renderTimeSlots();
      updateSummary();
    });
  });
}

function renderBookingTierOptions() {
  const container = document.getElementById("tierSelector");
  if (!container) return;

  container.innerHTML = SITE_CONFIG.tiers
    .map(
      (tier) => `
      <button
        type="button"
        class="choice-tile ${state.selectedTierId === tier.id ? "is-active" : ""}"
        data-tier-id="${tier.id}"
        role="radio"
        aria-checked="${state.selectedTierId === tier.id}"
      >
        <span class="choice-badge">${tier.durationMinutes} min</span>
        <span class="choice-title">${escapeHtml(tier.name)}</span>
        <span class="choice-price">$${tier.price}</span>
      </button>
    `
    )
    .join("");

  container.querySelectorAll("[data-tier-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedTierId = btn.dataset.tierId;
      renderBookingTierOptions();
      renderTimeSlots();
      updateSummary();
    });
  });
}

function ensureValidSelectedDate() {
  const fmt = getSelectedFormat();
  let needsNewDate = !state.selectedDateKey;

  if (state.selectedDateKey) {
    const [y, m, d] = state.selectedDateKey.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt < today || !fmt.availableDays.includes(dt.getDay())) {
      needsNewDate = true;
    }
  }

  if (needsNewDate) {
    const firstKey = findFirstAvailableDateKey(state.selectedFormatId);
    state.selectedDateKey = firstKey;
    const [y, m] = firstKey.split("-").map(Number);
    state.calendarYear = y;
    state.calendarMonth = m - 1;
  }

  // Ensure selected time slot is valid for the current format/date
  const slots = getAvailableSlotsForDate(state.selectedDateKey, state.selectedFormatId);
  const currentStillOpen = slots.some((s) => s.time === state.selectedTimeSlot && !s.booked);
  if (!currentStillOpen) {
    const firstOpen = slots.find((s) => !s.booked);
    state.selectedTimeSlot = firstOpen ? firstOpen.time : null;
  }
}

function renderCalendar() {
  const monthLabel = document.getElementById("calendarMonthLabel");
  const daysGrid = document.getElementById("calendarDays");
  const prevBtn = document.getElementById("prevMonthBtn");
  const legend = document.getElementById("calendarLegend");
  if (!daysGrid) return;

  const fmt = getSelectedFormat();
  const firstOfMonth = new Date(state.calendarYear, state.calendarMonth, 1);
  const daysInMonth = new Date(state.calendarYear, state.calendarMonth + 1, 0).getDate();
  const startWeekday = firstOfMonth.getDay();

  monthLabel.textContent = firstOfMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Disable navigating before current month
  const isCurrentMonth =
    state.calendarYear === today.getFullYear() && state.calendarMonth === today.getMonth();
  prevBtn.disabled = isCurrentMonth;

  legend.textContent = `${fmt.shortTitle}: ${fmt.hoursSummary}`;

  const todayKey = toDateKey(today);
  let html = "";

  for (let i = 0; i < startWeekday; i++) {
    html += `<span></span>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(state.calendarYear, state.calendarMonth, day);
    const key = toDateKey(dt);
    const isPast = dt < today;
    const isDayOpen = fmt.availableDays.includes(dt.getDay());
    const disabled = isPast || !isDayOpen;
    const isSelected = key === state.selectedDateKey;
    const isToday = key === todayKey;

    html += `
      <button
        type="button"
        class="cal-day ${isSelected ? "is-selected" : ""} ${isToday ? "is-today" : ""}"
        data-date-key="${key}"
        ${disabled ? "disabled" : ""}
        aria-label="${formatReadableDate(key)}"
        aria-pressed="${isSelected}"
      >
        ${day}
      </button>
    `;
  }

  daysGrid.innerHTML = html;

  daysGrid.querySelectorAll("[data-date-key]:not(:disabled)").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedDateKey = btn.dataset.dateKey;
      const slots = getAvailableSlotsForDate(state.selectedDateKey, state.selectedFormatId);
      const firstOpen = slots.find((s) => !s.booked);
      state.selectedTimeSlot = firstOpen ? firstOpen.time : null;
      renderCalendar();
      renderTimeSlots();
      updateSummary();
    });
  });
}

function renderTimeSlots() {
  const list = document.getElementById("timeSlotsList");
  const heading = document.getElementById("selectedDateHeading");
  if (!list) return;

  heading.textContent = formatReadableDate(state.selectedDateKey);
  const slots = getAvailableSlotsForDate(state.selectedDateKey, state.selectedFormatId);

  if (!slots.length) {
    list.innerHTML = `<div class="slots-empty">No openings on this date. Try another day.</div>`;
    return;
  }

  list.innerHTML = slots
    .map((slot) => {
      const isSelected = state.selectedTimeSlot === slot.time && !slot.booked;
      return `
        <button
          type="button"
          class="slot-btn ${isSelected ? "is-selected" : ""}"
          data-slot="${slot.time}"
          ${slot.booked ? "disabled" : ""}
          title="${slot.booked ? "Already reserved" : "Select this Alaska Time slot"}"
        >
          ${formatTime12h(slot.time)}
        </button>
      `;
    })
    .join("");

  list.querySelectorAll("[data-slot]:not(:disabled)").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedTimeSlot = btn.dataset.slot;
      renderTimeSlots();
      updateSummary();
    });
  });
}

/* ============================================================================
   VISITOR CONTEXT PILLS & LIVE SUMMARY
   ============================================================================ */

const VISITOR_CONTEXT = {
  "Juneau Local": {
    note: "Local to Juneau — welcome! Coffeehouse or phone sessions both work wonderfully.",
    label: "Neighborhood or Preferred Contact (Optional)",
    placeholder: "e.g., Downtown, Douglas, Valley — or text preferred",
  },
  "Visiting / Cruise Guest": {
    note: "Visiting Juneau? Share your ship & all-aboard time so we keep your schedule effortless.",
    label: "Cruise Ship & All-Aboard Time (Optional)",
    placeholder: "e.g., Holland America Eurodam · All-aboard 4:30 PM",
  },
  "Legislative Session": {
    note: "In town for session? All readings are strictly confidential—Willoughby Ave or evening phone.",
    label: "Discretion or Scheduling Note (Optional)",
    placeholder: "e.g., Flexible around committee schedule, prefer phone",
  },
  "Calling from Afar": {
    note: "Calling from outside Juneau? Note that all listed times are in Alaska Time (AKST/AKDT).",
    label: "Your City & Time Zone (Optional)",
    placeholder: "e.g., Anchorage, Seattle (PT), or Denver (MT)",
  },
};

function setupVisitorPills() {
  const pills = document.getElementById("visitorPills");
  if (!pills) return;

  pills.querySelectorAll(".visitor-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.visitorRole = pill.dataset.role;
      pills.querySelectorAll(".visitor-pill").forEach((p) => {
        p.classList.toggle("is-active", p === pill);
      });

      const info = VISITOR_CONTEXT[state.visitorRole];
      document.getElementById("visitorContextNote").textContent = info.note;
      document.getElementById("guestExtraLabel").textContent = info.label;
      document.getElementById("guestExtra").placeholder = info.placeholder;
      updateSummary();
    });
  });
}

function updateSummary() {
  const fmt = getSelectedFormat();
  const tier = getSelectedTier();

  document.getElementById("sumFormat").textContent = fmt.shortTitle;
  document.getElementById("sumTier").textContent = `${tier.name} (${tier.durationMinutes} min)`;
  document.getElementById("sumDate").textContent = formatReadableDate(state.selectedDateKey);
  document.getElementById("sumTime").textContent = state.selectedTimeSlot
    ? `${formatTime12h(state.selectedTimeSlot)} – ${formatEndTime12h(
        state.selectedTimeSlot,
        tier.durationMinutes
      )} AK`
    : "Select a time";
  document.getElementById("sumVisitor").textContent = state.visitorRole;
  document.getElementById("sumPrice").textContent = `$${tier.price}`;

  const locNote = document.getElementById("sumLocationNote");
  locNote.innerHTML = `
    <strong>${fmt.group === "phone" ? "How phone readings work" : "Sacred Grounds details"}</strong>
    <span>${escapeHtml(fmt.address)} — ${escapeHtml(fmt.meetingInstructions)}</span>
  `;
}

/* ============================================================================
   FORM SUBMISSION, CONFIRMATION & .ICS CALENDAR GENERATOR
   ============================================================================ */

function generateBookingRef() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `JNU-${num}`;
}

function buildIcsFileContent(booking) {
  const fmt = SITE_CONFIG.formats[booking.formatId];
  const tier = SITE_CONFIG.tiers.find((t) => t.id === booking.tierId);
  const [y, m, d] = booking.dateKey.split("-").map(Number);
  const [hh, mm] = booking.timeSlot.split(":").map(Number);

  const startLocal = `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}T${String(
    hh
  ).padStart(2, "0")}${String(mm).padStart(2, "0")}00`;

  const endTotal = hh * 60 + mm + tier.durationMinutes;
  const endH = Math.floor(endTotal / 60) % 24;
  const endM = endTotal % 60;
  const endLocal = `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}T${String(
    endH
  ).padStart(2, "0")}${String(endM).padStart(2, "0")}00`;

  const dtStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const summary = `${SITE_CONFIG.brandName} — ${tier.name} (${fmt.shortTitle})`;
  const desc = [
    `Confirmation: ${booking.id}`,
    `Session: ${tier.name} (${tier.durationMinutes} min · $${tier.price})`,
    `Format: ${fmt.title}`,
    fmt.meetingInstructions,
    booking.intention ? `Intention: ${booking.intention}` : "",
  ]
    .filter(Boolean)
    .join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gastineau Tarot//Juneau AK Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@gastineautarot.local`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=${SITE_CONFIG.timezoneIANA}:${startLocal}`,
    `DTEND;TZID=${SITE_CONFIG.timezoneIANA}:${endLocal}`,
    `SUMMARY:${summary}`,
    `LOCATION:${fmt.address}`,
    `DESCRIPTION:${desc}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadIcs(booking) {
  const content = buildIcsFileContent(booking);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${booking.id}-juneau-tarot.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function showConfirmation(booking) {
  state.lastConfirmedBooking = booking;
  const fmt = SITE_CONFIG.formats[booking.formatId];
  const tier = SITE_CONFIG.tiers.find((t) => t.id === booking.tierId);

  document.getElementById("bookingForm").hidden = true;
  document.getElementById("confirmationPanel").hidden = false;
  document.getElementById("confirmRefCode").textContent = `CONFIRMATION ${booking.id}`;

  document.getElementById("confirmDetailsGrid").innerHTML = `
    <div><span>Guest</span><strong>${escapeHtml(booking.guestName)}</strong></div>
    <div><span>Reading</span><strong>${escapeHtml(tier.name)} (${tier.durationMinutes} min · $${tier.price})</strong></div>
    <div><span>Date</span><strong>${formatReadableDate(booking.dateKey)}</strong></div>
    <div><span>Alaska Time</span><strong>${formatTime12h(booking.timeSlot)} – ${formatEndTime12h(
      booking.timeSlot,
      tier.durationMinutes
    )} AK</strong></div>
    <div><span>Format</span><strong>${escapeHtml(fmt.title)}</strong></div>
    <div><span>Booking As</span><strong>${escapeHtml(booking.visitorRole)}</strong></div>
  `;

  document.getElementById("confirmMeetingBox").innerHTML = `
    <strong>Next Steps · ${escapeHtml(fmt.shortTitle)}</strong>
    <span>${escapeHtml(fmt.address)}<br />${escapeHtml(fmt.meetingInstructions)}</span>
  `;

  document.getElementById("bookingWorkflowCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetConfirmationIfVisible() {
  const form = document.getElementById("bookingForm");
  const panel = document.getElementById("confirmationPanel");
  if (panel && !panel.hidden) {
    panel.hidden = true;
    form.hidden = false;
  }
}

async function handleBookingSubmit(e) {
  e.preventDefault();
  const errorBox = document.getElementById("bookingError");
  errorBox.hidden = true;

  const guestName = document.getElementById("guestName").value.trim();
  const guestPhone = document.getElementById("guestPhone").value.trim();
  const guestEmail = document.getElementById("guestEmail").value.trim();
  const guestExtra = document.getElementById("guestExtra").value.trim();
  const intention = document.getElementById("guestIntention").value.trim();

  if (!state.selectedDateKey || !state.selectedTimeSlot) {
    errorBox.textContent = "Please select an available date and Alaska Time slot before confirming.";
    errorBox.hidden = false;
    return;
  }
  if (!guestName || !guestPhone || !guestEmail || !guestEmail.includes("@")) {
    errorBox.textContent = "Please enter your name, phone number, and a valid email address.";
    errorBox.hidden = false;
    return;
  }

  // Re-verify slot is still open
  const slots = getAvailableSlotsForDate(state.selectedDateKey, state.selectedFormatId);
  const chosen = slots.find((s) => s.time === state.selectedTimeSlot);
  if (!chosen || chosen.booked) {
    errorBox.textContent = "That slot was just reserved. Please pick another open time.";
    errorBox.hidden = false;
    renderTimeSlots();
    return;
  }

  const booking = {
    id: generateBookingRef(),
    formatId: state.selectedFormatId,
    tierId: state.selectedTierId,
    dateKey: state.selectedDateKey,
    timeSlot: state.selectedTimeSlot,
    guestName,
    guestPhone,
    guestEmail,
    visitorRole: state.visitorRole,
    guestExtra,
    intention,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  state.appointments.push(booking);
  saveAppointments(state.appointments);

  // Optional webhook push if configured in config.js
  if (SITE_CONFIG.bookingWebhookUrl) {
    try {
      await fetch(SITE_CONFIG.bookingWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking),
      });
    } catch {
      // Booking still succeeds locally even if external webhook fails
    }
  }

  updateUpcomingBadge();
  renderReaderDashboard();
  showConfirmation(booking);
  renderTimeSlots();
}

/* ============================================================================
   READER SCHEDULE DASHBOARD (DRAWER)
   ============================================================================ */

function updateUpcomingBadge() {
  const badge = document.getElementById("upcomingCountBadge");
  if (!badge) return;
  const count = state.appointments.filter((a) => a.status === "confirmed").length;
  badge.textContent = String(count);
}

function renderReaderDashboard() {
  const statsEl = document.getElementById("readerStats");
  const listEl = document.getElementById("readerApptList");
  if (!statsEl || !listEl) return;

  const confirmed = state.appointments.filter((a) => a.status === "confirmed");
  const inPersonCount = confirmed.filter(
    (a) => SITE_CONFIG.formats[a.formatId]?.group === "in-person"
  ).length;
  const phoneCount = confirmed.filter(
    (a) => SITE_CONFIG.formats[a.formatId]?.group === "phone"
  ).length;
  const estTotal = confirmed.reduce((sum, a) => {
    const tier = SITE_CONFIG.tiers.find((t) => t.id === a.tierId);
    return sum + (tier ? tier.price : 0);
  }, 0);

  statsEl.innerHTML = `
    <div class="stat-card"><span>Confirmed</span><strong>${confirmed.length}</strong></div>
    <div class="stat-card"><span>Sacred Grounds</span><strong>${inPersonCount}</strong></div>
    <div class="stat-card"><span>By Phone</span><strong>${phoneCount}</strong></div>
    <div class="stat-card"><span>Est. Value</span><strong>$${estTotal}</strong></div>
  `;

  const filtered = state.appointments
    .filter((a) => {
      if (state.readerFilter === "all") return true;
      if (state.readerFilter === "confirmed") return a.status === "confirmed";
      return SITE_CONFIG.formats[a.formatId]?.group === state.readerFilter;
    })
    .sort((a, b) => `${a.dateKey} ${a.timeSlot}`.localeCompare(`${b.dateKey} ${b.timeSlot}`));

  if (!filtered.length) {
    listEl.innerHTML = `<div class="slots-empty">No appointments match this filter yet.</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((appt) => {
      const fmt = SITE_CONFIG.formats[appt.formatId];
      const tier = SITE_CONFIG.tiers.find((t) => t.id === appt.tierId);
      return `
        <article class="appt-card status-${appt.status}">
          <div class="appt-top">
            <div>
              <div class="appt-when">
                ${formatReadableDate(appt.dateKey)} · ${formatTime12h(appt.timeSlot)} AK
              </div>
              <strong>${escapeHtml(appt.guestName)}</strong>
              <span style="color: var(--fog-muted); font-size: 0.82rem;">· ${escapeHtml(appt.id)}</span>
            </div>
            <span class="status-badge ${appt.status}">${escapeHtml(appt.status)}</span>
          </div>

          <div class="appt-meta">
            <span>${escapeHtml(fmt?.shortTitle || appt.formatId)}</span>
            <span>·</span>
            <span>${escapeHtml(tier?.name || appt.tierId)} ($${tier?.price ?? "—"})</span>
            <span>·</span>
            <span>${escapeHtml(appt.visitorRole)}</span>
          </div>

          <div class="appt-meta">
            <span>📞 ${escapeHtml(appt.guestPhone)}</span>
            <span>✉ ${escapeHtml(appt.guestEmail)}</span>
          </div>

          ${
            appt.guestExtra || appt.intention
              ? `<div class="appt-note">
                  ${appt.guestExtra ? `<div><strong>Context:</strong> ${escapeHtml(appt.guestExtra)}</div>` : ""}
                  ${appt.intention ? `<div><strong>Intention:</strong> ${escapeHtml(appt.intention)}</div>` : ""}
                </div>`
              : ""
          }

          <div class="appt-actions">
            ${
              appt.status !== "completed"
                ? `<button type="button" class="btn btn-ghost btn-sm" data-appt-status="completed" data-appt-id="${appt.id}">Mark Completed</button>`
                : ""
            }
            ${
              appt.status !== "cancelled"
                ? `<button type="button" class="btn btn-ghost btn-sm" data-appt-status="cancelled" data-appt-id="${appt.id}">Cancel &amp; Free Slot</button>`
                : `<button type="button" class="btn btn-ghost btn-sm" data-appt-status="confirmed" data-appt-id="${appt.id}">Restore</button>`
            }
            <button type="button" class="btn btn-ghost btn-sm" data-appt-delete="${appt.id}">Remove</button>
          </div>
        </article>
      `;
    })
    .join("");

  listEl.querySelectorAll("[data-appt-status]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = state.appointments.find((a) => a.id === btn.dataset.apptId);
      if (!target) return;
      target.status = btn.dataset.apptStatus;
      saveAppointments(state.appointments);
      updateUpcomingBadge();
      renderReaderDashboard();
      renderTimeSlots();
    });
  });

  listEl.querySelectorAll("[data-appt-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.appointments = state.appointments.filter((a) => a.id !== btn.dataset.apptDelete);
      saveAppointments(state.appointments);
      updateUpcomingBadge();
      renderReaderDashboard();
      renderTimeSlots();
    });
  });
}

function exportAppointmentsCsv() {
  const headers = [
    "Ref",
    "Status",
    "Date",
    "Alaska Time",
    "Format",
    "Reading",
    "Price",
    "Guest Name",
    "Phone",
    "Email",
    "Visitor Type",
    "Context",
    "Intention",
  ];
  const rows = state.appointments.map((a) => {
    const fmt = SITE_CONFIG.formats[a.formatId];
    const tier = SITE_CONFIG.tiers.find((t) => t.id === a.tierId);
    return [
      a.id,
      a.status,
      a.dateKey,
      formatTime12h(a.timeSlot),
      fmt?.shortTitle || a.formatId,
      tier?.name || a.tierId,
      tier ? `$${tier.price}` : "",
      a.guestName,
      a.guestPhone,
      a.guestEmail,
      a.visitorRole,
      a.guestExtra || "",
      a.intention || "",
    ]
      .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "juneau-tarot-schedule.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ============================================================================
   EVENT WIRING & BOOTSTRAP
   ============================================================================ */

function openDrawer() {
  const backdrop = document.getElementById("readerDrawerBackdrop");
  renderReaderDashboard();
  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
}

function closeDrawer() {
  const backdrop = document.getElementById("readerDrawerBackdrop");
  backdrop.classList.remove("is-open");
  backdrop.setAttribute("aria-hidden", "true");
}

function init() {
  hydrateStaticConfig();
  shuffleAlaskanThree();

  // Booking setup
  ensureValidSelectedDate();
  renderFormatOptions();
  renderBookingTierOptions();
  renderCalendar();
  renderTimeSlots();
  setupVisitorPills();
  updateSummary();
  updateUpcomingBadge();

  // Month navigation
  document.getElementById("prevMonthBtn")?.addEventListener("click", () => {
    state.calendarMonth -= 1;
    if (state.calendarMonth < 0) {
      state.calendarMonth = 11;
      state.calendarYear -= 1;
    }
    renderCalendar();
  });

  document.getElementById("nextMonthBtn")?.addEventListener("click", () => {
    state.calendarMonth += 1;
    if (state.calendarMonth > 11) {
      state.calendarMonth = 0;
      state.calendarYear += 1;
    }
    renderCalendar();
  });

  // Mini-deck buttons
  document.getElementById("shuffleDeckBtn")?.addEventListener("click", shuffleAlaskanThree);
  document.getElementById("bookFromCardBtn")?.addEventListener("click", () => {
    if (state.drawnCardIndex === null) return;
    const card = state.deckCards[state.drawnCardIndex];
    resetConfirmationIfVisible();
    const intentionBox = document.getElementById("guestIntention");
    if (intentionBox) intentionBox.value = card.prompt;
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  });

  // Booking form & confirmation buttons
  document.getElementById("bookingForm")?.addEventListener("submit", handleBookingSubmit);
  document.getElementById("downloadIcsBtn")?.addEventListener("click", () => {
    if (state.lastConfirmedBooking) downloadIcs(state.lastConfirmedBooking);
  });
  document.getElementById("copySummaryBtn")?.addEventListener("click", async () => {
    const b = state.lastConfirmedBooking;
    if (!b) return;
    const fmt = SITE_CONFIG.formats[b.formatId];
    const tier = SITE_CONFIG.tiers.find((t) => t.id === b.tierId);
    const text = `${SITE_CONFIG.brandName} Confirmation (${b.id})\n${tier.name} · ${formatReadableDate(
      b.dateKey
    )} at ${formatTime12h(b.timeSlot)} AK\n${fmt.title}\n${fmt.address}`;
    try {
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById("copySummaryBtn");
      btn.textContent = "Copied!";
      setTimeout(() => {
        btn.textContent = "Copy Confirmation Details";
      }, 1800);
    } catch {
      // Fallback ignored
    }
  });
  document.getElementById("bookAnotherBtn")?.addEventListener("click", () => {
    document.getElementById("bookingForm").reset();
    resetConfirmationIfVisible();
    ensureValidSelectedDate();
    renderCalendar();
    renderTimeSlots();
    updateSummary();
  });

  // Reader drawer controls
  document.getElementById("openReaderBtn")?.addEventListener("click", openDrawer);
  document.getElementById("footerReaderBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeReaderBtn")?.addEventListener("click", closeDrawer);
  document.getElementById("readerDrawerBackdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "readerDrawerBackdrop") closeDrawer();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });

  document.getElementById("readerFilterTabs")?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-filter]");
    if (!tab) return;
    state.readerFilter = tab.dataset.filter;
    document.querySelectorAll("#readerFilterTabs .filter-tab").forEach((t) => {
      t.classList.toggle("is-active", t === tab);
    });
    renderReaderDashboard();
  });

  document.getElementById("exportCsvBtn")?.addEventListener("click", exportAppointmentsCsv);

  // Mobile menu
  const menuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  menuBtn?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });
}

init();
