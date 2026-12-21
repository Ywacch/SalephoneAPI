const data = window.SALEPHONE_SHOWCASE;
const state = {
  query: "",
  brand: "all",
  selectedId: data.phones[0].id,
};

const money = (value) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: data.currency, maximumFractionDigits: 0 }).format(value);

function totals(phone) {
  return phone.listings.map((listing) => listing.price + listing.shipping);
}

function marketLow(phone) {
  return Math.min(...totals(phone));
}

function marketHigh(phone) {
  return Math.max(...totals(phone));
}

function median(phone) {
  const values = totals(phone).slice().sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? values[mid] : Math.round((values[mid - 1] + values[mid]) / 2);
}

function trend(phone) {
  const first = phone.history[0];
  const last = phone.history[phone.history.length - 1];
  return ((last - first) / first) * 100;
}

function filteredPhones() {
  return data.phones.filter((phone) => {
    const haystack = `${phone.brand} ${phone.model} ${phone.storage}`.toLowerCase();
    const matchesQuery = haystack.includes(state.query.toLowerCase());
    const matchesBrand = state.brand === "all" || phone.brand === state.brand;
    return matchesQuery && matchesBrand;
  });
}

function selectedPhone() {
  return data.phones.find((phone) => phone.id === state.selectedId) || data.phones[0];
}

function sparkline(values) {
  const width = 520;
  const height = 180;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * (width - 16) + 8;
    const y = height - 16 - ((value - min) / Math.max(max - min, 1)) * (height - 32);
    return `${x},${y}`;
  });
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Synthetic 12-week price trend">
    <polyline fill="none" stroke="#7dce6a" stroke-width="3" points="${points.join(" ")}"></polyline>
  </svg>`;
}

function renderStats() {
  const phones = data.phones;
  const listingCount = phones.reduce((sum, phone) => sum + phone.listings.length, 0);
  const avgSpread = Math.round(
    phones.reduce((sum, phone) => sum + (marketHigh(phone) - marketLow(phone)), 0) / phones.length,
  );
  document.getElementById("stats").innerHTML = `
    <div class="stat"><span>Tracked models</span><strong>${phones.length}</strong></div>
    <div class="stat"><span>Fixture listings</span><strong>${listingCount}</strong></div>
    <div class="stat"><span>Sources compared</span><strong>${data.sources.length}</strong></div>
    <div class="stat"><span>Avg. source spread</span><strong>${money(avgSpread)}</strong></div>
  `;
}

function renderPhoneList() {
  const phones = filteredPhones();
  const root = document.getElementById("phone-grid");
  if (!phones.length) {
    root.innerHTML = `<div class="panel">No fixture phones match that filter.</div>`;
    document.getElementById("detail").innerHTML = `<p class="meta">Select a phone after adjusting the filters.</p>`;
    return;
  }
  if (!phones.some((phone) => phone.id === state.selectedId)) {
    state.selectedId = phones[0].id;
  }
  root.innerHTML = phones
    .map((phone) => {
      const change = trend(phone);
      return `<button class="phone-card ${phone.id === state.selectedId ? "active" : ""}" data-id="${phone.id}">
        <div class="device" style="background:${phone.imageTone}"></div>
        <div>
          <h3>${phone.model}</h3>
          <div class="meta">${phone.storage} · ${phone.color} · ${phone.listings.length} fixture listings</div>
        </div>
        <div class="price-stack">
          <strong>${money(median(phone))}</strong>
          <div class="meta">median ask</div>
          <div class="${change <= 0 ? "delta-down" : "delta-up"}">${change.toFixed(1)}% / 12w</div>
        </div>
      </button>`;
    })
    .join("");
  root.querySelectorAll("[data-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.getAttribute("data-id");
      render();
    });
  });
}

function renderDetail() {
  const phone = selectedPhone();
  const low = marketLow(phone);
  const high = marketHigh(phone);
  const suggested = Math.round(median(phone) * 0.98);
  const maxTotal = Math.max(...totals(phone));
  document.getElementById("detail").innerHTML = `
    <div class="kicker">Price comparison</div>
    <h3>${phone.model} ${phone.storage}</h3>
    <p class="meta">Suggested list price from fixture median: <strong>${money(suggested)}</strong>. Spread ${money(low)} – ${money(high)}.</p>
    ${sparkline(phone.history)}
    <div class="bars">
      ${phone.listings
        .map((listing) => {
          const total = listing.price + listing.shipping;
          return `<div class="bar-row">
            <span>${listing.source}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${(total / maxTotal) * 100}%"></div></div>
            <strong>${money(total)}</strong>
          </div>`;
        })
        .join("")}
    </div>
    <table class="listings">
      <thead><tr><th>Source</th><th>Condition</th><th>Ask</th><th>Ship</th><th>Seen</th></tr></thead>
      <tbody>
        ${phone.listings
          .map(
            (listing) => `<tr>
              <td>${listing.source}</td>
              <td>${listing.condition}</td>
              <td>${money(listing.price)}</td>
              <td>${money(listing.shipping)}</td>
              <td>${listing.ageHours}h · ${listing.location}</td>
            </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderPipeline() {
  document.getElementById("pipeline-grid").innerHTML = data.pipeline
    .map(
      (item) => `<article class="pipe">
        <div class="kicker">${item.step} · ${item.repo}</div>
        <strong>${item.title}</strong>
        <p>${item.detail}</p>
      </article>`,
    )
    .join("");
}

function render() {
  renderStats();
  renderPhoneList();
  if (filteredPhones().length) {
    renderDetail();
  }
}

function init() {
  document.getElementById("disclaimer").textContent = data.disclaimer;
  const brands = ["all", ...new Set(data.phones.map((phone) => phone.brand))];
  document.getElementById("brand").innerHTML = brands
    .map((brand) => `<option value="${brand}">${brand === "all" ? "All brands" : brand}</option>`)
    .join("");
  document.getElementById("search").addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });
  document.getElementById("brand").addEventListener("change", (event) => {
    state.brand = event.target.value;
    render();
  });
  renderPipeline();
  render();
}

init();
