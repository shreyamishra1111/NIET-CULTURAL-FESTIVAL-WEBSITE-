const SUPABASE_URL = "https://ejcuhvpktaqjnbvhzlij.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_MpN2nSCDxN_JtUcTekG-0w_oKAMJtCh";

async function saveToSupabase(table, payload) {
  if (SUPABASE_URL.includes("YOUR_PROJECT_ID")) {
    console.warn("Supabase keys not set yet. Running in local demo mode.");
    return { ok: true, mode: "local" };
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Database insert failed");
  }
  return { ok: true, mode: "supabase" };
}

// 2. CAMPUS FEST EVENTS DATA (Inspired by NIET Clubs + Mood Indigo format)
const FEST_EVENTS = [
  {
    id: "battle-of-bands",
    name: "Decibel Clash: Battle of Bands",
    category: "Music",
    club: "Harmonics Music Society",
    date: "2026-12-21",
    time: "05:30 PM",
    venue: "Main Open Air Theatre (OAT)",
    deadline: "2026-12-18",
    teamSize: "3 - 7 Members",
    prize: "₹15,000 + Pronite Opener Slot",
    description:
      "Plug in and own the main stage. Original compositions and fusion covers judged on tightness, stage energy, and crowd response.",
    rules: [
      "15 minutes total stage time including soundcheck.",
      "Drum kit and standard amps provided; bring your own processors/guitars.",
      "Valid college ID mandatory for all members.",
    ],
  },
  {
    id: "street-cypher",
    name: "Concrete Cypher: Hip-Hop & Rap Battle",
    category: "Music",
    club: "Cypher Hip-Hop Crew",
    date: "2026-12-21",
    time: "02:00 PM",
    venue: "Block-B Central Courtyard",
    deadline: "2026-12-18",
    teamSize: "Solo / 1v1 Knockout",
    prize: "₹8,000 + Studio Session",
    description:
      "1v1 freestyle rap and beatbox knockouts inspired by underground gully cyphers. Beats drop live on the spot.",
    rules: [
      "60 seconds per round in prelims; 2 rounds in finals.",
      "No pre-written diss tracks targeting individuals personally.",
      "Beatboxers allowed loop-free solo mics only.",
    ],
  },
  {
    id: "nritya-sangram",
    name: "Nritya Sangram: Group Dance",
    category: "Dance",
    club: "Juventas & Nritya Bhakti",
    date: "2026-12-22",
    time: "04:00 PM",
    venue: "NIET Main Auditorium",
    deadline: "2026-12-19",
    teamSize: "6 - 16 Members",
    prize: "₹18,000 + Trophy",
    description:
      "High-voltage choreography showdown spanning contemporary, hip-hop, and Indian folk fusion.",
    rules: [
      "Performance duration: 6 to 9 minutes.",
      "Submit audio track in MP3 format 24 hours prior.",
      "Props allowed; fire, water, or powder strictly prohibited.",
    ],
  },
  {
    id: "nukkad-natak",
    name: "Awaaz: Street Play (Nukkad Natak)",
    category: "Drama",
    club: "Kathputliyan Theatre Club",
    date: "2026-12-22",
    time: "11:30 AM",
    venue: "Campus Fountain Chowk",
    deadline: "2026-12-19",
    teamSize: "8 - 18 Members",
    prize: "₹12,000",
    description:
      "Raw acoustic street theatre addressing social themes, digital awareness, and campus stories with zero microphones.",
    rules: [
      "Time limit: 18 minutes (empty stage to empty stage).",
      "Only live acoustic instruments (dholak, djembe, flute) allowed.",
      "Languages permitted: Hindi, English, or bilingual.",
    ],
  },
  {
    id: "brutalist-poster",
    name: "Pixel & Ink: Digital Poster Jam",
    category: "Art",
    club: "Design & Media Cell",
    date: "2026-12-23",
    time: "10:30 AM",
    venue: "Innovation Lab 3, Block-A",
    deadline: "2026-12-20",
    teamSize: "Solo",
    prize: "₹6,000 + Wacom Tablet",
    description:
      "90-minute live visual design sprint. Create an anti-grid brutalist or cyber-heritage festival poster from a secret prompt.",
    rules: [
      "Bring your own laptop with Photoshop, Figma, or Illustrator.",
      "Stock textures allowed; pre-made templates or AI generation banned.",
      "Export final output in 300 DPI PNG + source file.",
    ],
  },
  {
    id: "pronite-finale",
    name: "Star Pronite & Indie Collective",
    category: "Pronite",
    club: "Cultural Fest Core Committee",
    date: "2026-12-23",
    time: "07:00 PM",
    venue: "Main Ground Arena",
    deadline: "2026-12-21",
    teamSize: "Open Entry (Fest Pass)",
    prize: "Headliner Live Concert",
    description:
      "Closing night live indie-rock and hip-hop concert under festival lights. Free entry with your generated Fest Pass ID.",
    rules: [
      "Gates open at 6:00 PM; entry closes at 7:30 PM.",
      "Show your Fest Pass ID generated after registration.",
      "Bags and outside beverages not permitted inside the arena.",
    ],
  },
];

// 3. LIVE COUNTDOWN (Home Page)
function initCountdown() {
  const daysEl = document.getElementById("cd-days");
  if (!daysEl) return;

  const targetDate = new Date("2026-12-21T10:00:00+05:30").getTime();

  function tick() {
    const diff = Math.max(0, targetDate - Date.now());
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(d).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(h).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(m).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(s).padStart(2, "0");
  }

  tick();
  setInterval(tick, 1000);
}

// 4. EVENTS TABLE FILTER + SEARCH (events.html)
function initEventsPage() {
  const tbody = document.getElementById("events-tbody");
  if (!tbody) return;

  const pills = document.querySelectorAll(".pill");
  const searchInput = document.getElementById("event-search");
  let activeCat = "All";

  function renderRows() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const filtered = FEST_EVENTS.filter((ev) => {
      const catMatch = activeCat === "All" || ev.category === activeCat;
      const textMatch =
        ev.name.toLowerCase().includes(query) ||
        ev.venue.toLowerCase().includes(query) ||
        ev.club.toLowerCase().includes(query);
      return catMatch && textMatch;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6">No events match that filter. Try another category.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (ev) => `
      <tr>
        <td><strong>${ev.name}</strong><br><small style="color:var(--text-muted)">${ev.club}</small></td>
        <td><span class="badge">${ev.category}</span></td>
        <td>${ev.date} • ${ev.time}</td>
        <td>${ev.venue}</td>
        <td>${ev.deadline}</td>
        <td>
          <a class="btn btn-ghost" style="padding:0.35rem 0.65rem;font-size:0.82rem" href="event-details.html?id=${ev.id}">Details</a>
          <a class="btn btn-primary" style="padding:0.35rem 0.65rem;font-size:0.82rem" href="register.html?event=${encodeURIComponent(ev.category)}">Register</a>
        </td>
      </tr>`
      )
      .join("");
  }

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCat = pill.dataset.category;
      renderRows();
    });
  });

  if (searchInput) searchInput.addEventListener("input", renderRows);
  renderRows();
}

// 5. EVENT DETAILS LOADER (event-details.html)
function initEventDetails() {
  const container = document.getElementById("detail-card");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || FEST_EVENTS[0].id;
  const ev = FEST_EVENTS.find((item) => item.id === id) || FEST_EVENTS[0];

  container.innerHTML = `
    <span class="badge">${ev.category} • ${ev.club}</span>
    <h1>${ev.name}</h1>
    <p class="subtitle">${ev.description}</p>
    <div class="cards" style="margin:1.5rem 0">
      <div class="glass-block" style="box-shadow:none">
        <strong>Date & Time</strong>
        <p class="meta">${ev.date} at ${ev.time}</p>
      </div>
      <div class="glass-block" style="box-shadow:none">
        <strong>Venue & Team</strong>
        <p class="meta">${ev.venue} (${ev.teamSize})</p>
      </div>
      <div class="glass-block" style="box-shadow:none">
        <strong>Prize Pool & Deadline</strong>
        <p class="meta">${ev.prize} • Reg till ${ev.deadline}</p>
      </div>
    </div>
    <h3>Rules & Guidelines</h3>
    <ul style="margin:0.75rem 0 1.5rem 1.25rem; color:var(--text-muted)">
      ${ev.rules.map((r) => `<li style="margin-bottom:0.4rem">${r}</li>`).join("")}
    </ul>
    <div class="btn-group">
      <a href="register.html?event=${encodeURIComponent(ev.category)}" class="btn btn-accent">Register for ${ev.category}</a>
      <a href="events.html" class="btn btn-ghost">Back to All Events</a>
    </div>
  `;
}

// 6. CLIENT-SIDE VALIDATION + SUPABASE SUBMIT (register.html & contact.html)
function initForms() {
  const regForm = document.getElementById("register-form");
  if (regForm) {
    // Pre-select event category if passed via query string
    const preselect = new URLSearchParams(window.location.search).get("event");
    if (preselect && regForm.elements["eventType"]) {
      regForm.elements["eventType"].value = preselect;
    }

    regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const rules = [
        {
          id: "fullName",
          ok: (v) => /^[A-Za-z ]{2,}$/.test(v.trim()),
          msg: "Please enter your full name.",
        },
        {
          id: "email",
          ok: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()),
          msg: "Enter a valid email address.",
        },
        {
          id: "phone",
          ok: (v) => /^\d{10}$/.test(v.trim()),
          msg: "Enter a 10-digit phone number.",
        },
        {
          id: "year",
          ok: (v) => v.trim() !== "",
          msg: "Please select your year.",
        },
        {
          id: "eventType",
          ok: (v) => v.trim() !== "",
          msg: "Choose a preferred event type.",
        },
      ];

      if (!validateFields(regForm, rules)) return;

      const submitBtn = regForm.querySelector("button[type='submit']");
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";

      const passId = "CF26-" + Math.floor(1000 + Math.random() * 9000);
      const payload = {
        pass_id: passId,
        full_name: regForm.elements["fullName"].value.trim(),
        email: regForm.elements["email"].value.trim(),
        phone: regForm.elements["phone"].value.trim(),
        year_of_study: regForm.elements["year"].value,
        event_type: regForm.elements["eventType"].value,
      };

      try {
        const result = await saveToSupabase("registrations", payload);
        const banner = document.getElementById("reg-status");
        banner.innerHTML = `
          <strong>Registration Confirmed!</strong><br>
          Your Fest Pass ID: <span style="color:var(--accent);font-weight:800">${passId}</span>
          (${result.mode === "supabase" ? "Saved to Supabase" : "Validated locally — add Supabase keys in js/app.js to sync cloud DB"}).
        `;
        banner.classList.add("show");
        regForm.reset();
      } catch (err) {
        alert("Supabase Error: " + err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Generate Fest Pass";
      }
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const rules = [
        {
          id: "cName",
          ok: (v) => /^[A-Za-z ]{2,}$/.test(v.trim()),
          msg: "Please enter your full name.",
        },
        {
          id: "cEmail",
          ok: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()),
          msg: "Enter a valid email address.",
        },
        {
          id: "cMessage",
          ok: (v) => v.trim().length >= 10,
          msg: "Please type at least 10 characters.",
        },
      ];

      if (!validateFields(contactForm, rules)) return;

      const payload = {
        full_name: contactForm.elements["cName"].value.trim(),
        email: contactForm.elements["cEmail"].value.trim(),
        message: contactForm.elements["cMessage"].value.trim(),
      };

      try {
        await saveToSupabase("enquiries", payload);
        const banner = document.getElementById("contact-status");
        banner.textContent = "Enquiry sent! The NIET Cultural Committee will reply within 24 hours.";
        banner.classList.add("show");
        contactForm.reset();
      } catch (err) {
        alert("Supabase Error: " + err.message);
      }
    });
  }
}

function validateFields(form, rules) {
  let firstInvalid = null;
  for (const r of rules) {
    const field = form.elements[r.id];
    const errBox = field.nextElementSibling;
    const isBad = !r.ok(field.value);
    if (errBox) errBox.textContent = isBad ? r.msg : "";
    if (isBad && !firstInvalid) firstInvalid = field;
  }
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

// 7. GALLERY LIGHTBOX (gallery.html)
function initGallery() {
  const modal = document.getElementById("lightbox");
  if (!modal) return;

  const modalImg = document.getElementById("lightbox-img");
  const modalCap = document.getElementById("lightbox-cap");

  document.querySelectorAll(".gallery-item").forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      const cap = card.querySelector("figcaption");
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      modalCap.textContent = cap.textContent;
      modal.classList.add("open");
    });
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.id === "close-modal") {
      modal.classList.remove("open");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initCountdown();
  initEventsPage();
  initEventDetails();
  initForms();
  initGallery();
});