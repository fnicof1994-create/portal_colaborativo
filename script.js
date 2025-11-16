// Datos de demo: embarques iniciales
const shipments = [
  {
    id: "IMP-2025-001",
    client: "Cliente Alfa",
    origin: "Shanghai, CN",
    destination: "Valencia, ES",
    mode: "Marítimo",
    incoterm: "FOB",
    etd: "2025-03-01",
    eta: "2025-03-28",
    cost: 3800,
    status: "En tránsito"
  },
  {
    id: "IMP-2025-002",
    client: "Cliente Beta",
    origin: "Hamburgo, DE",
    destination: "Buenos Aires, AR",
    mode: "Marítimo",
    incoterm: "CIF",
    etd: "2025-02-05",
    eta: "2025-02-25",
    cost: 4200,
    status: "Entregado"
  },
  {
    id: "IMP-2025-003",
    client: "Cliente Gamma",
    origin: "Santos, BR",
    destination: "Barcelona, ES",
    mode: "Marítimo",
    incoterm: "DAP",
    etd: "2025-03-10",
    eta: "2025-03-22",
    cost: 3100,
    status: "En aduana"
  }
];

// Helpers
function diffDays(start, end) {
  const d1 = new Date(start);
  const d2 = new Date(end);
  if (isNaN(d1) || isNaN(d2)) return null;
  const diffMs = d2 - d1;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

// Render tablas
function renderShipmentsTable() {
  const tbody = document.querySelector("#shipments-table tbody");
  const statusFilter = document.getElementById("filter-status").value;
  const search = document
    .getElementById("filter-search")
    .value.toLowerCase()
    .trim();

  tbody.innerHTML = "";

  const filtered = shipments.filter((s) => {
    const matchesStatus =
      statusFilter === "all" ? true : s.status === statusFilter;
    const matchesSearch =
      !search ||
      s.id.toLowerCase().includes(search) ||
      s.client.toLowerCase().includes(search);
    return matchesStatus && matchesSearch;
  });

  filtered.forEach((s) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${s.client}</td>
      <td>${s.origin}</td>
      <td>${s.destination}</td>
      <td>${s.status}</td>
      <td>${s.eta || "-"}</td>
      <td>${s.mode}</td>
    `;
    tbody.appendChild(tr);
  });

  if (filtered.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = "No hay embarques que coincidan con el filtro.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
}

function renderHistoryTable() {
  const tbody = document.querySelector("#history-table tbody");
  tbody.innerHTML = "";

  const delivered = shipments.filter((s) => s.status === "Entregado");

  delivered.forEach((s) => {
    const days = diffDays(s.etd, s.eta);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${s.client}</td>
      <td>${s.origin}</td>
      <td>${s.destination}</td>
      <td>${s.eta || "-"}</td>
      <td>${days !== null ? days : "-"}</td>
    `;
    tbody.appendChild(tr);
  });

  if (delivered.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent =
      "Todavía no hay embarques en estado 'Entregado' en esta demo.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
}

// Render métricas
function renderMetrics() {
  const container = document.getElementById("metrics-cards");
  container.innerHTML = "";

  if (shipments.length === 0) {
    container.textContent =
      "Todavía no hay datos suficientes. Añade embarques para ver métricas.";
    return;
  }

  const total = shipments.length;
  const delivered = shipments.filter((s) => s.status === "Entregado");
  const inTransit = shipments.filter((s) => s.status === "En tránsito");
  const totalCost = shipments.reduce((sum, s) => sum + (s.cost || 0), 0);
  const avgCost = totalCost / total || 0;

  const deliveriesWithDays = delivered
    .map((s) => diffDays(s.etd, s.eta))
    .filter((d) => d !== null && d >= 0);
  const avgTransit =
    deliveriesWithDays.reduce((sum, d) => sum + d, 0) /
      (deliveriesWithDays.length || 1) || 0;

  const onTime = delivered.filter((s) => {
    if (!s.eta) return false;
    const eta = new Date(s.eta);
    const target = new Date(s.eta); // demo: asumimos que llega en fecha objetivo
    return eta.getTime() <= target.getTime();
  });

  const onTimeRate =
    delivered.length > 0 ? (onTime.length / delivered.length) * 100 : 0;

  const metrics = [
    {
      label: "Embarques totales (demo)",
      value: total,
      note: "Registros cargados en esta sesión"
    },
    {
      label: "Embarques entregados",
      value: delivered.length,
      note: "Base para métricas de transit time"
    },
    {
      label: "En tránsito actualmente",
      value: inTransit.length,
      note: "Visibilidad de la carga en curso"
    },
    {
      label: "Coste medio por embarque",
      value: `$${avgCost.toFixed(0)}`,
      note: "Estimación a partir de datos de demo"
    },
    {
      label: "Transit time medio (entregados)",
      value:
        deliveriesWithDays.length > 0
          ? `${avgTransit.toFixed(1)} días`
          : "N/D",
      note: "Entre ETD y ETA"
    },
    {
      label: "Entregas en fecha (demo)",
      value: `${onTimeRate.toFixed(0)}%`,
      note: "Basado en embarques en estado 'Entregado'"
    }
  ];

  metrics.forEach((m) => {
    const div = document.createElement("div");
    div.className = "kpi";
    div.innerHTML = `
      <div class="kpi__label">${m.label}</div>
      <div class="kpi__value">${m.value}</div>
      <div class="kpi__note">${m.note}</div>
    `;
    container.appendChild(div);
  });
}

// Tabs
function setupTabs() {
  const buttons = document.querySelectorAll(".tabs__button");
  const panels = document.querySelectorAll(".tab-panel");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;

      buttons.forEach((b) => b.classList.remove("tabs__button--active"));
      btn.classList.add("tabs__button--active");

      panels.forEach((panel) => {
        panel.classList.toggle(
          "tab-panel--active",
          panel.dataset.panel === tab
        );
      });

      // Refrescar contenidos al cambiar de pestaña
      if (tab === "create") {
        renderShipmentsTable();
      } else if (tab === "history") {
        renderHistoryTable();
      } else if (tab === "metrics") {
        renderMetrics();
      }
    });
  });
}

// Formulario
function setupForm() {
  const form = document.getElementById("shipment-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = new FormData(form);
    const newShipment = {
      id: data.get("shipId"),
      client: data.get("client"),
      origin: data.get("origin"),
      destination: data.get("destination"),
      mode: data.get("mode"),
      incoterm: data.get("incoterm"),
      etd: data.get("etd"),
      eta: data.get("eta"),
      cost: parseFloat(data.get("cost")) || 0,
      status: data.get("status")
    };

    shipments.unshift(newShipment); // al principio para que se vea arriba
    form.reset();
    renderShipmentsTable();
    renderHistoryTable();
    renderMetrics();
  });

  document.getElementById("filter-status").addEventListener("change", () => {
    renderShipmentsTable();
  });

  document.getElementById("filter-search").addEventListener("input", () => {
    renderShipmentsTable();
  });
}

// Scroll suave
function setupSmoothScroll() {
  document.querySelectorAll("[data-scroll]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetSelector = el.getAttribute("data-scroll");
      const target = document.querySelector(targetSelector);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  document.querySelectorAll('.nav__link[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}

// Modal
function setupModal() {
  const backdrop = document.getElementById("modal-backdrop");
  const btnOpen = document.getElementById("btn-ver-demo");
  const btnClose = document.getElementById("modal-close");
  const btnClose2 = document.getElementById("modal-close-2");

  function open() {
    backdrop.style.display = "flex";
  }

  function close() {
    backdrop.style.display = "none";
  }

  btnOpen.addEventListener("click", open);
  btnClose.addEventListener("click", close);
  btnClose2.addEventListener("click", close);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) {
      close();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

// Init
document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  setupForm();
  setupSmoothScroll();
  setupModal();

  // Render inicial
  renderShipmentsTable();
  renderHistoryTable();
  renderMetrics();
});
