(() => {
  "use strict";
  const services = Array.isArray(window.SERVICE_DATA) ? window.SERVICE_DATA : [];
  const grid = document.getElementById("serviceGrid");
  const count = document.getElementById("resultCount");
  const empty = document.getElementById("emptyState");
  const search = document.getElementById("searchInput");
  const serviceSelect = document.getElementById("serviceSelect");
  const slotSelect = document.getElementById("slotSelect");
  const form = document.getElementById("bookingForm");
  const message = document.getElementById("formMessage");
  let activeFilter = "all";

  const safeText = value => String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));

  function validateDataset(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return { valid:false, reason:"At least one service record is required." };
    const ids = new Set();
    for (const row of rows) {
      if (!row || !String(row.service_id || "").trim() || !String(row.name || "").trim()) {
        return { valid:false, reason:"A service is missing its ID or name." };
      }
      if (ids.has(String(row.service_id))) return { valid:false, reason:"Duplicate service ID found." };
      ids.add(String(row.service_id));
      if (!Number.isFinite(Number(row.duration_min)) || Number(row.duration_min) <= 0) {
        return { valid:false, reason:"Service duration must be a positive number." };
      }
      if (!Number.isFinite(Number(row.price)) || Number(row.price) < 0) {
        return { valid:false, reason:"Service price must be zero or greater." };
      }
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(row.available_slot || ""))) {
        return { valid:false, reason:"Available time must use HH:MM format." };
      }
    }
    return { valid:true, reason:"Dataset is valid." };
  }

  function renderServices() {
    const query = search.value.trim().toLowerCase();
    const shown = services.filter(item => {
      const matchesFilter = activeFilter === "all" || item.name === activeFilter;
      const matchesSearch = [item.name, item.service_id, item.available_slot].some(v => String(v).toLowerCase().includes(query));
      return matchesFilter && matchesSearch;
    });
    count.textContent = `${shown.length} of ${services.length} services`;
    empty.hidden = shown.length !== 0;
    grid.innerHTML = shown.map((item, index) => `
      <article class="service-card">
        <div class="card-top"><span class="service-icon" aria-hidden="true">${["✦","◈","✧"][index % 3]}</span><span class="service-tag">${safeText(item.name)}</span></div>
        <h3>${safeText(item.name)}</h3><p class="service-id">${safeText(item.service_id)}</p>
        <div class="card-meta"><span>Duration<strong>${Number(item.duration_min)} min</strong></span><span>Practice price<strong>${Number(item.price).toFixed(0)} units</strong></span></div>
        <div class="card-bottom"><span><span class="slot-label">Available</span><br><span class="slot-time">${safeText(item.available_slot)}</span></span>
          <button class="book-link" type="button" data-book="${safeText(item.service_id)}">Choose service →</button></div>
      </article>`).join("");
  }

  function populateForm() {
    serviceSelect.innerHTML = '<option value="">Choose a service</option>' + services.map(item =>
      `<option value="${safeText(item.service_id)}">${safeText(item.name)} — ${safeText(item.service_id)}</option>`).join("");
    const slots = [...new Set(services.map(item => item.available_slot))].sort();
    slotSelect.innerHTML = '<option value="">Choose a time</option>' + slots.map(slot =>
      `<option value="${safeText(slot)}">${safeText(slot)}</option>`).join("");
  }

  document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      document.querySelectorAll(".filter-button").forEach(item => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderServices();
    });
  });
  search.addEventListener("input", renderServices);
  grid.addEventListener("click", event => {
    const button = event.target.closest("[data-book]");
    if (!button) return;
    serviceSelect.value = button.dataset.book;
    const selected = services.find(item => item.service_id === button.dataset.book);
    if (selected) slotSelect.value = selected.available_slot;
    document.getElementById("booking").scrollIntoView({behavior:"smooth"});
    document.getElementById("customerName").focus({preventScroll:true});
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    ["nameError","serviceError","slotError"].forEach(id => document.getElementById(id).textContent = "");
    message.textContent = ""; message.classList.remove("error");
    const name = document.getElementById("customerName").value.trim();
    const serviceId = serviceSelect.value;
    const slot = slotSelect.value;
    let valid = true;
    if (name.length < 2 || name.length > 60) {
      document.getElementById("nameError").textContent = "Enter a name between 2 and 60 characters."; valid = false;
    }
    const selected = services.find(item => item.service_id === serviceId);
    if (!selected) { document.getElementById("serviceError").textContent = "Choose a valid service."; valid = false; }
    if (!slot || !services.some(item => item.available_slot === slot)) {
      document.getElementById("slotError").textContent = "Choose one of the listed available times."; valid = false;
    }
    if (selected && selected.available_slot !== slot) {
      document.getElementById("slotError").textContent = `This service is listed at ${selected.available_slot}.`; valid = false;
    }
    if (!valid) { message.textContent = "Please correct the highlighted fields."; message.classList.add("error"); return; }
    message.textContent = `Demo booking confirmed for ${name}: ${selected.name} at ${slot}. No appointment was saved.`;
    form.reset();
  });

  const dataCheck = validateDataset(services);
  if (!dataCheck.valid) {
    grid.innerHTML = `<p class="empty-state">${safeText(dataCheck.reason)}</p>`;
    count.textContent = "Unable to load service data";
    return;
  }
  populateForm();
  renderServices();
  window.serviceDemo = { validateDataset, renderServices, serviceCount: services.length };
})();
