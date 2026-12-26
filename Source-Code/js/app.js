/* =====================================================================
   Progressa — Application Controller & View Renderers
   ===================================================================== */

(function () {
  const Store = window.ProgressaStore;
  const Charts = window.ProgressaCharts;
  const esc = Store.escapeHtml;

  const ui = {
    view: "dashboard",
    selectedInitiativeId: null,
    search: "",
    statusFilter: "All",
    categoryFilter: "All",
    sortBy: "progress_desc",
    layoutMode: "grid", // grid | table
    milestoneInitFilter: "All"
  };

  const viewContainer = document.getElementById("viewContainer");
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const globalSearch = document.getElementById("globalSearch");

  const VIEW_META = {
    dashboard: { title: "Overview", sub: "Track neighborhood impact, milestones, and volunteer momentum" },
    initiatives: { title: "Initiatives", sub: "Explore, filter, and manage active community projects" },
    detail: { title: "Initiative Detail", sub: "Manage milestones, team volunteers, and live updates" },
    milestones: { title: "Milestones Board", sub: "Cross-initiative tracker for upcoming, overdue, and finished work" },
    volunteers: { title: "Volunteers", sub: "Recognize community contributors and track hours logged" },
    reports: { title: "Reports & Export", sub: "Measure category outcomes and export initiative records" },
    roles: { title: "Roles & Access", sub: "Admin, Coordinator, and Member permissions and account roles" },
    profile: { title: "My Profile", sub: "View and edit your personal details, ward, and interests" }
  };

  const VALID_ROLES = ["Admin", "Coordinator", "Member"];
  const ROLE_PERMISSIONS = {
    Admin: [
      "create_initiative", "edit_initiative", "delete_initiative",
      "manage_milestones", "manage_volunteers", "post_comment",
      "export_reports", "reset_data", "manage_roles"
    ],
    Coordinator: [
      "create_initiative", "edit_initiative",
      "manage_milestones", "manage_volunteers", "post_comment",
      "export_reports"
    ],
    Member: [
      "toggle_milestone", "post_comment", "export_reports"
    ]
  };

  function normalizeRole(role) {
    const r = String(role || "").toLowerCase();
    if (r === "admin") return "Admin";
    if (r === "coordinator" || r === "project lead" || r === "community organizer") return "Coordinator";
    return "Member";
  }

  function getActiveRole() {
    const s = getSession();
    return s ? normalizeRole(s.role) : "Admin";
  }

  function can(action) {
    const role = getActiveRole();
    const perms = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.Member;
    if (action === "toggle_milestone") return true;
    return perms.includes(action);
  }

  function requireRole(action, label) {
    if (can(action)) return true;
    const role = getActiveRole();
    showToast(`${role} role cannot ${label}. Ask an Admin or Coordinator.`);
    return false;
  }

  function roleBadge(role) {
    const norm = normalizeRole(role);
    const cls = norm.toLowerCase();
    return `<span class="role-badge role-badge-${cls}">${esc(norm)}</span>`;
  }

  const STATUS_COLORS = {
    "On Track": "var(--primary)",
    "At Risk": "var(--danger)",
    "Planning": "var(--info)",
    "Completed": "var(--purple)"
  };

  function statusBadge(status) {
    const cls = status.toLowerCase().replace(/\s+/g, "-");
    return `<span class="badge badge-${cls}">${esc(status)}</span>`;
  }

  function formatMoney(n) {
    return "$" + Number(n || 0).toLocaleString("en-US");
  }

  function formatDate(d) {
    if (!d) return "—";
    const dt = new Date(d + "T00:00:00");
    if (isNaN(dt)) return d;
    return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function isOverdue(dueDate, completed) {
    if (completed || !dueDate) return false;
    const today = new Date().toISOString().slice(0, 10);
    return dueDate < today;
  }

  function initials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("");
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  function applyTheme(theme) {
    Store.setTheme(theme);
    const isDark = theme === "dark";
    document.getElementById("themeIconSun").style.display = isDark ? "none" : "block";
    document.getElementById("themeIconMoon").style.display = isDark ? "block" : "none";
    document.getElementById("themeLabel").textContent = isDark ? "Light Mode" : "Dark Mode";
    const lSun = document.getElementById("landingSun");
    const lMoon = document.getElementById("landingMoon");
    if (lSun && lMoon) {
      lSun.style.display = isDark ? "none" : "block";
      lMoon.style.display = isDark ? "block" : "none";
    }
  }

  function renderLanding() {
    const state = Store.getState();
    const stats = Store.getStats();
    const preview = document.getElementById("heroPreviewCard");
    const impact = document.getElementById("landingImpactStats");
    if (!preview || !impact) return;

    const topThree = state.initiatives.slice(0, 3);

    preview.innerHTML = `
      <div class="preview-head">
        <div>
          <div class="preview-eyebrow">Live Workspace Snapshot</div>
          <div class="preview-title">Community Portfolio</div>
        </div>
        <span class="badge badge-on-track">Active</span>
      </div>
      <div class="preview-ring-row">
        ${Charts.progressRing(stats.avgProgress, 92, 9)}
        <div class="preview-mini-stats">
          <div>
            <div class="preview-mini-label">Active</div>
            <div class="preview-mini-val">${stats.active}</div>
          </div>
          <div>
            <div class="preview-mini-label">Volunteers</div>
            <div class="preview-mini-val">${stats.totalVolunteers}</div>
          </div>
          <div>
            <div class="preview-mini-label">Milestones</div>
            <div class="preview-mini-val">${stats.totalMilestones - stats.pendingMilestones}/${stats.totalMilestones}</div>
          </div>
          <div>
            <div class="preview-mini-label">Completed</div>
            <div class="preview-mini-val">${stats.completed}</div>
          </div>
        </div>
      </div>
      <div class="preview-list">
        ${topThree
          .map((i) => {
            const p = Store.getProgress(i);
            const cls = i.status === "At Risk" ? "danger" : i.status === "Planning" ? "blue" : "";
            return `
              <div class="preview-item">
                <div class="preview-item-top">
                  <span>${esc(i.title)}</span>
                  <span class="tabular" style="color:var(--primary)">${p}%</span>
                </div>
                <div class="progress-track progress-sm">
                  <div class="progress-fill ${cls}" style="width:${p}%"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    impact.innerHTML = `
      <div class="impact-stat">
        <div class="impact-value">${stats.active}</div>
        <div class="impact-label">Active Initiatives</div>
      </div>
      <div class="impact-stat">
        <div class="impact-value">${stats.avgProgress}%</div>
        <div class="impact-label">Average Completion</div>
      </div>
      <div class="impact-stat">
        <div class="impact-value">${stats.totalVolunteers}</div>
        <div class="impact-label">Volunteers Engaged</div>
      </div>
      <div class="impact-stat">
        <div class="impact-value">${stats.totalHours.toLocaleString()}</div>
        <div class="impact-label">Community Hours Logged</div>
      </div>
    `;
  }

  function showLanding() {
    renderLanding();
    document.getElementById("landingPage").classList.remove("is-hidden");
    document.getElementById("appShell").classList.add("is-hidden");
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function enterApp(view = "dashboard") {
    document.getElementById("landingPage").classList.add("is-hidden");
    document.getElementById("appShell").classList.remove("is-hidden");
    navigate(view);
  }

  function updateSidebarStats() {
    const stats = Store.getStats();
    document.getElementById("navInitiativeCount").textContent = stats.total;
    document.getElementById("navPendingCount").textContent = stats.pendingMilestones;
    document.getElementById("sidebarCompletion").textContent = stats.avgProgress + "%";
    document.getElementById("sidebarProgressBar").style.width = stats.avgProgress + "%";
  }

  function setActiveNav() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      const target = btn.dataset.view;
      btn.classList.toggle("active", target === ui.view || (ui.view === "detail" && target === "initiatives"));
    });
  }

  function navigate(view, initiativeId = null) {
    ui.view = view;
    if (initiativeId) ui.selectedInitiativeId = initiativeId;
    const meta = VIEW_META[view] || VIEW_META.dashboard;
    pageTitle.textContent = meta.title;
    pageSubtitle.textContent = meta.sub;
    setActiveNav();
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function getFilteredInitiatives() {
    const q = ui.search.trim().toLowerCase();
    let list = Store.getState().initiatives.filter((i) => {
      if (ui.statusFilter !== "All" && i.status !== ui.statusFilter) return false;
      if (ui.categoryFilter !== "All" && i.category !== ui.categoryFilter) return false;
      if (q) {
        const hay = `${i.title} ${i.description} ${i.lead} ${i.location} ${i.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (ui.sortBy) {
        case "progress_desc": return Store.getProgress(b) - Store.getProgress(a);
        case "progress_asc": return Store.getProgress(a) - Store.getProgress(b);
        case "date_asc": return (a.targetDate || "").localeCompare(b.targetDate || "");
        case "budget_desc": return Number(b.budget || 0) - Number(a.budget || 0);
        case "title_asc": return a.title.localeCompare(b.title);
        default: return 0;
      }
    });
    return list;
  }

  // ===================================================================
  // View Renderers
  // ===================================================================

  function renderDashboard() {
    const state = Store.getState();
    const stats = Store.getStats();
    const budgetPct = stats.totalBudget ? Math.round((stats.totalSpent / stats.totalBudget) * 100) : 0;

    // Category aggregation
    const catMap = {};
    state.initiatives.forEach((i) => {
      if (!catMap[i.category]) catMap[i.category] = { sum: 0, count: 0 };
      catMap[i.category].sum += Store.getProgress(i);
      catMap[i.category].count += 1;
    });
    const catColors = {
      Environment: "var(--primary)",
      Education: "var(--info)",
      Health: "var(--purple)",
      Infrastructure: "var(--amber)",
      "Civic Tech": "#0d9488"
    };
    const catData = Object.entries(catMap).map(([label, d]) => ({
      label,
      value: Math.round(d.sum / d.count),
      count: d.count,
      color: catColors[label] || "var(--primary)"
    }));

    const statusSegments = ["On Track", "At Risk", "Planning", "Completed"].map((s) => ({
      label: s,
      value: state.initiatives.filter((i) => i.status === s).length,
      color: STATUS_COLORS[s]
    }));

    const priorityInits = [...state.initiatives]
      .sort((a, b) => (a.status === "At Risk" ? -1 : 1) - (b.status === "At Risk" ? -1 : 1))
      .slice(0, 4);

    viewContainer.innerHTML = `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Active Initiatives</span>
            <span class="kpi-icon green"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg></span>
          </div>
          <div class="kpi-value">${stats.active}</div>
          <div class="kpi-meta">${stats.completed} completed · ${stats.atRisk} at risk</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Average Progress</span>
            <span class="kpi-icon blue"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></span>
          </div>
          <div class="kpi-value">${stats.avgProgress}%</div>
          <div class="kpi-meta">${stats.totalMilestones - stats.pendingMilestones} of ${stats.totalMilestones} milestones done</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Volunteers Engaged</span>
            <span class="kpi-icon purple"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg></span>
          </div>
          <div class="kpi-value">${stats.totalVolunteers}</div>
          <div class="kpi-meta">${stats.totalHours.toLocaleString()} hours contributed</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Budget Utilized</span>
            <span class="kpi-icon amber"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></span>
          </div>
          <div class="kpi-value">${formatMoney(stats.totalSpent)}</div>
          <div class="kpi-meta">${budgetPct}% of ${formatMoney(stats.totalBudget)} allocated</div>
        </div>
      </section>

      <section class="dashboard-charts">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Progress by Category</h2>
              <p class="card-subtitle">Average milestone completion across focus areas</p>
            </div>
          </div>
          <div class="chart-wrap">${Charts.categoryBarChart(catData)}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Portfolio Health</h2>
              <p class="card-subtitle">Distribution by current initiative status</p>
            </div>
          </div>
          ${Charts.statusDonut(statusSegments)}
        </div>
      </section>

      <section class="dashboard-bottom">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Priority Initiatives</h2>
              <p class="card-subtitle">Click any initiative to manage milestones & updates</p>
            </div>
            <button class="btn-ghost btn-sm" data-goto="initiatives">View all →</button>
          </div>
          <div class="priority-list">
            ${priorityInits
              .map((i) => {
                const p = Store.getProgress(i);
                const fillCls = i.status === "At Risk" ? "danger" : p === 100 ? "" : "";
                return `
                  <div class="priority-item" data-open-init="${i.id}">
                    <div>
                      <div class="priority-title">${esc(i.title)}</div>
                      <div class="priority-sub">${esc(i.category)} · Lead: ${esc(i.lead)} · Due ${formatDate(i.targetDate)}</div>
                    </div>
                    <div>
                      <div class="init-progress-row"><span>Progress</span><strong class="tabular">${p}%</strong></div>
                      <div class="progress-track progress-sm"><div class="progress-fill ${fillCls}" style="width:${p}%"></div></div>
                    </div>
                    <div style="text-align:right">${statusBadge(i.status)}</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Recent Activity</h2>
              <p class="card-subtitle">Latest community updates and milestones</p>
            </div>
          </div>
          <div class="activity-list">
            ${state.activities
              .slice(0, 6)
              .map((a) => {
                const dotCls = a.type === "risk" ? "amber" : a.type === "comment" ? "blue" : a.type === "complete" ? "purple" : "";
                return `
                  <div class="activity-item">
                    <span class="activity-dot ${dotCls}"></span>
                    <div>
                      <div class="activity-text">${a.text}</div>
                      <div class="activity-time">${esc(a.time)}</div>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderInitiatives() {
    const statuses = ["All", "On Track", "At Risk", "Planning", "Completed"];
    const categories = ["All", "Environment", "Education", "Health", "Infrastructure", "Civic Tech"];
    const items = getFilteredInitiatives();

    const bodyHtml = !items.length
      ? `<div class="card empty-state"><h3>No matching initiatives</h3><p>Try adjusting your search or filter criteria, or create a new initiative.</p></div>`
      : ui.layoutMode === "grid"
      ? `
        <div class="initiative-grid">
          ${items
            .map((i) => {
              const p = Store.getProgress(i);
              const done = i.milestones.filter((m) => m.completed).length;
              const vols = Store.getVolunteersForInitiative(i.id).length;
              const fillCls = i.status === "At Risk" ? "danger" : i.status === "Planning" ? "blue" : "";
              return `
                <article class="init-card" data-open-init="${i.id}">
                  <div class="init-card-top">
                    <span class="chip">${esc(i.category)}</span>
                    ${statusBadge(i.status)}
                  </div>
                  <h3>${esc(i.title)}</h3>
                  <p>${esc(i.description)}</p>
                  <div>
                    <div class="init-progress-row">
                      <span>${done}/${i.milestones.length} milestones</span>
                      <strong class="tabular">${p}%</strong>
                    </div>
                    <div class="progress-track"><div class="progress-fill ${fillCls}" style="width:${p}%"></div></div>
                  </div>
                  <div class="init-meta-grid">
                    <span>${esc(i.lead)} · ${vols} vol${vols === 1 ? "" : "s"}</span>
                    <span class="tabular">Due ${formatDate(i.targetDate)}</span>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      `
      : `
        <div class="card table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Initiative</th>
                <th>Category</th>
                <th>Status</th>
                <th>Lead</th>
                <th>Progress</th>
                <th>Budget</th>
                <th>Target Date</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map((i) => {
                  const p = Store.getProgress(i);
                  return `
                    <tr class="clickable" data-open-init="${i.id}">
                      <td><strong>${esc(i.title)}</strong><div class="priority-sub">${esc(i.location || "")}</div></td>
                      <td><span class="chip">${esc(i.category)}</span></td>
                      <td>${statusBadge(i.status)}</td>
                      <td>${esc(i.lead)}</td>
                      <td style="min-width:120px">
                        <div class="init-progress-row"><span>${p}%</span></div>
                        <div class="progress-track progress-sm"><div class="progress-fill" style="width:${p}%"></div></div>
                      </td>
                      <td class="tabular">${formatMoney(i.spent)} / ${formatMoney(i.budget)}</td>
                      <td class="tabular">${formatDate(i.targetDate)}</td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;

    viewContainer.innerHTML = `
      <div class="filter-bar">
        <div class="filter-pills">
          ${statuses
            .map(
              (s) =>
                `<button class="pill ${ui.statusFilter === s ? "active" : ""}" data-filter-status="${s}">${s}</button>`
            )
            .join("")}
        </div>
        <div class="filter-controls">
          <select class="select-input" id="categoryFilterSelect" aria-label="Filter by category">
            ${categories
              .map((c) => `<option value="${c}" ${ui.categoryFilter === c ? "selected" : ""}>${c === "All" ? "All Categories" : c}</option>`)
              .join("")}
          </select>
          <select class="select-input" id="sortSelect" aria-label="Sort initiatives">
            <option value="progress_desc" ${ui.sortBy === "progress_desc" ? "selected" : ""}>Highest Progress</option>
            <option value="progress_asc" ${ui.sortBy === "progress_asc" ? "selected" : ""}>Lowest Progress</option>
            <option value="date_asc" ${ui.sortBy === "date_asc" ? "selected" : ""}>Soonest Due Date</option>
            <option value="budget_desc" ${ui.sortBy === "budget_desc" ? "selected" : ""}>Largest Budget</option>
            <option value="title_asc" ${ui.sortBy === "title_asc" ? "selected" : ""}>Title (A–Z)</option>
          </select>
          <div class="view-toggle" role="group" aria-label="View layout">
            <button class="${ui.layoutMode === "grid" ? "active" : ""}" data-layout="grid" title="Card grid view">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            </button>
            <button class="${ui.layoutMode === "table" ? "active" : ""}" data-layout="table" title="Table view">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
            </button>
          </div>
        </div>
      </div>
      ${bodyHtml}
    `;
  }

  function renderDetail() {
    const init = Store.getInitiativeById(ui.selectedInitiativeId);
    if (!init) {
      navigate("initiatives");
      return;
    }
    const p = Store.getProgress(init);
    const budgetPct = init.budget ? Math.min(100, Math.round((init.spent / init.budget) * 100)) : 0;
    const vols = Store.getVolunteersForInitiative(init.id);

    pageTitle.textContent = init.title;
    pageSubtitle.textContent = `${init.category} · ${init.location || "Community-wide"}`;

    viewContainer.innerHTML = `
      <button class="detail-back" data-goto="initiatives">← Back to Initiatives</button>

      <section class="detail-hero">
        <div class="detail-hero-main">
          <div class="detail-badges">
            <span class="chip">${esc(init.category)}</span>
            ${statusBadge(init.status)}
          </div>
          <h2 class="detail-title">${esc(init.title)}</h2>
          <p class="detail-desc">${esc(init.description)}</p>
          <div class="detail-stats">
            <div><div class="detail-stat-label">Lead</div><div class="detail-stat-value">${esc(init.lead)}</div></div>
            <div><div class="detail-stat-label">Location</div><div class="detail-stat-value">${esc(init.location || "—")}</div></div>
            <div><div class="detail-stat-label">Target Date</div><div class="detail-stat-value">${formatDate(init.targetDate)}</div></div>
            <div><div class="detail-stat-label">Budget Used</div><div class="detail-stat-value">${formatMoney(init.spent)} / ${formatMoney(init.budget)} (${budgetPct}%)</div></div>
            <div><div class="detail-stat-label">Volunteers</div><div class="detail-stat-value">${vols.length} / ${init.volunteerGoal || 20}</div></div>
          </div>
          <div class="detail-actions">
            <select class="select-input" id="detailStatusSelect" aria-label="Change status">
              ${["Planning", "On Track", "At Risk", "Completed"]
                .map((s) => `<option value="${s}" ${init.status === s ? "selected" : ""}>Status: ${s}</option>`)
                .join("")}
            </select>
            <button class="btn-secondary btn-sm" id="editInitBtn">Edit Details</button>
            <button class="btn-danger btn-sm" id="deleteInitBtn">Delete</button>
          </div>
        </div>
        <div class="detail-ring-wrap">
          ${Charts.progressRing(p, 130, 12)}
          <span class="card-subtitle">${init.milestones.filter((m) => m.completed).length} of ${init.milestones.length} milestones</span>
        </div>
      </section>

      <section class="detail-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Milestones</h3>
              <p class="card-subtitle">Checking off milestones updates overall progress automatically</p>
            </div>
          </div>
          <form class="milestone-add-form" id="addMilestoneForm">
            <input type="text" id="newMilestoneTitle" placeholder="Add a new milestone..." required />
            <input type="date" id="newMilestoneDue" value="${init.targetDate || ""}" />
            <button type="submit" class="btn-primary btn-sm">Add</button>
          </form>
          <div class="milestone-list">
            ${init.milestones.length
              ? init.milestones
                  .map((m) => {
                    const over = isOverdue(m.dueDate, m.completed);
                    return `
                      <div class="milestone-item ${m.completed ? "done" : ""}">
                        <button class="milestone-check" data-toggle-ms="${m.id}" aria-label="Toggle milestone ${esc(m.title)}">
                          ${m.completed ? `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>` : ""}
                        </button>
                        <div class="milestone-body">
                          <div class="milestone-title">${esc(m.title)}</div>
                          <div class="milestone-meta ${over ? "overdue" : ""}">
                            Due ${formatDate(m.dueDate)}${over ? " · Overdue" : ""}
                          </div>
                        </div>
                        <button class="icon-btn" data-delete-ms="${m.id}" title="Remove milestone" aria-label="Remove milestone">
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>
                        </button>
                      </div>
                    `;
                  })
                  .join("")
              : `<div class="empty-state"><p>No milestones yet. Add your first milestone above!</p></div>`}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Budget Utilization</h3>
              <strong class="tabular">${budgetPct}%</strong>
            </div>
            <div class="progress-track" style="height:10px;margin-bottom:8px">
              <div class="progress-fill ${budgetPct > 90 ? "amber" : ""}" style="width:${budgetPct}%"></div>
            </div>
            <p class="card-subtitle">${formatMoney(init.spent)} spent of ${formatMoney(init.budget)} allocated (${formatMoney(Math.max(0, init.budget - init.spent))} remaining)</p>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Assigned Volunteers (${vols.length})</h3>
              <button class="btn-secondary btn-sm" id="addVolForInitBtn">+ Assign</button>
            </div>
            ${vols.length
              ? `<div style="display:flex;flex-direction:column;gap:10px">
                  ${vols
                    .map(
                      (v) => `
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="avatar" style="width:34px;height:34px;font-size:12px">${initials(v.name)}</div>
                      <div style="flex:1">
                        <div style="font-weight:600;font-size:13px">${esc(v.name)}</div>
                        <div class="priority-sub">${esc(v.role)}</div>
                      </div>
                      <span class="chip tabular">${v.hours} hrs</span>
                    </div>
                  `
                    )
                    .join("")}
                </div>`
              : `<p class="card-subtitle">No volunteers assigned yet.</p>`}
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Community Updates</h3>
            </div>
            <form class="comment-form" id="commentForm">
              <input type="text" id="commentAuthor" placeholder="Your name" required />
              <textarea id="commentText" rows="2" placeholder="Post a status update or field note..." required></textarea>
              <button type="submit" class="btn-primary btn-sm" style="align-self:flex-end">Post Update</button>
            </form>
            ${(init.comments || [])
              .map(
                (c) => `
                <div class="comment-item">
                  <div class="comment-head">
                    <span class="comment-author">${esc(c.author)}</span>
                    <span class="comment-date">${formatDate(c.date)}</span>
                  </div>
                  <div style="font-size:13px">${esc(c.text)}</div>
                </div>
              `
              )
              .join("") || `<p class="card-subtitle">No updates posted yet.</p>`}
          </div>
        </div>
      </section>
    `;
  }

  function renderMilestones() {
    const state = Store.getState();
    const filterId = ui.milestoneInitFilter;
    const all = state.initiatives
      .filter((i) => filterId === "All" || i.id === filterId)
      .flatMap((i) =>
        (i.milestones || []).map((m) => ({
          ...m,
          initiativeId: i.id,
          initiativeTitle: i.title,
          category: i.category
        }))
      );

    const overdue = all.filter((m) => isOverdue(m.dueDate, m.completed));
    const upcoming = all.filter((m) => !m.completed && !isOverdue(m.dueDate, m.completed));
    const done = all.filter((m) => m.completed);

    function colHtml(title, list, accent) {
      return `
        <div class="kanban-col">
          <div class="kanban-header">
            <span style="color:${accent}">${title}</span>
            <span class="chip tabular">${list.length}</span>
          </div>
          ${list.length
            ? list
                .map(
                  (m) => `
                <div class="kanban-card">
                  <div class="kanban-card-top">
                    <button class="milestone-check ${m.completed ? "done" : ""}" style="${m.completed ? "background:var(--primary);border-color:var(--primary);color:var(--primary-text)" : ""}" data-board-toggle="${m.initiativeId}|${m.id}" aria-label="Toggle milestone">
                      ${m.completed ? `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>` : ""}
                    </button>
                    <div style="font-weight:600;font-size:13px;${m.completed ? "text-decoration:line-through;color:var(--text-muted)" : ""}">${esc(m.title)}</div>
                  </div>
                  <div class="kanban-card-footer">
                    <button class="btn-ghost btn-sm" style="padding:2px 4px;font-size:11.5px" data-open-init="${m.initiativeId}">${esc(m.initiativeTitle)}</button>
                    <span class="tabular ${isOverdue(m.dueDate, m.completed) ? "milestone-meta overdue" : ""}">${formatDate(m.dueDate)}</span>
                  </div>
                </div>
              `
                )
                .join("")
            : `<p class="card-subtitle" style="padding:8px">No milestones here.</p>`}
        </div>
      `;
    }

    viewContainer.innerHTML = `
      <div class="filter-bar">
        <span class="card-subtitle">${all.length} total milestones · ${done.length} completed · ${overdue.length} overdue</span>
        <div class="filter-controls">
          <select class="select-input" id="milestoneInitFilter" aria-label="Filter by initiative">
            <option value="All">All Initiatives</option>
            ${state.initiatives
              .map((i) => `<option value="${i.id}" ${filterId === i.id ? "selected" : ""}>${esc(i.title)}</option>`)
              .join("")}
          </select>
        </div>
      </div>
      <section class="kanban-grid">
        ${colHtml("Overdue", overdue, "var(--danger)")}
        ${colHtml("Upcoming & Active", upcoming, "var(--info)")}
        ${colHtml("Completed", done, "var(--primary)")}
      </section>
    `;
  }

  function renderVolunteers() {
    const state = Store.getState();
    const totalHours = state.volunteers.reduce((s, v) => s + Number(v.hours || 0), 0);
    const q = ui.search.trim().toLowerCase();
    const vols = state.volunteers.filter((v) => {
      if (!q) return true;
      return `${v.name} ${v.role}`.toLowerCase().includes(q);
    });

    viewContainer.innerHTML = `
      <div class="filter-bar">
        <span class="card-subtitle"><strong>${state.volunteers.length}</strong> volunteers · <strong class="tabular">${totalHours.toLocaleString()}</strong> total community hours logged</span>
        <div class="filter-controls">
          <button class="btn-primary btn-sm" id="openAddVolunteerBtn">+ Add Volunteer</button>
        </div>
      </div>
      <section class="volunteer-grid">
        ${vols
          .map((v) => {
            const init = Store.getInitiativeById(v.initiativeId);
            return `
              <div class="volunteer-card">
                <div class="avatar">${initials(v.name)}</div>
                <div style="flex:1;min-width:0">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                    <strong style="font-size:14.5px">${esc(v.name)}</strong>
                    <span class="chip tabular">${v.hours} hrs</span>
                  </div>
                  <div class="priority-sub" style="margin:2px 0 8px">${esc(v.role)}</div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    ${init
                      ? `<button class="btn-ghost btn-sm" style="padding:2px 6px;font-size:11.5px;color:var(--primary)" data-open-init="${init.id}">${esc(init.title)}</button>`
                      : `<span class="card-subtitle">Unassigned</span>`}
                    <button class="icon-btn" style="width:28px;height:28px" data-remove-vol="${v.id}" title="Remove volunteer">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")}
      </section>
    `;
  }

  function renderReports() {
    const state = Store.getState();
    const stats = Store.getStats();
    const categories = ["Environment", "Education", "Health", "Infrastructure", "Civic Tech"];
    const rows = categories
      .map((cat) => {
        const list = state.initiatives.filter((i) => i.category === cat);
        if (!list.length) return null;
        const avg = Math.round(list.reduce((s, i) => s + Store.getProgress(i), 0) / list.length);
        const budget = list.reduce((s, i) => s + Number(i.budget || 0), 0);
        const spent = list.reduce((s, i) => s + Number(i.spent || 0), 0);
        const completed = list.filter((i) => i.status === "Completed").length;
        return { cat, count: list.length, completed, avg, budget, spent };
      })
      .filter(Boolean);

    viewContainer.innerHTML = `
      <section class="card" style="margin-bottom:18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px">
        <div>
          <h2 class="card-title">Export Community Impact Data</h2>
          <p class="card-subtitle">Download all initiatives, milestones, and budgets for council or grant reporting. All changes persist automatically in your browser.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn-secondary btn-sm" id="exportCsvBtn">Export CSV</button>
          <button class="btn-primary btn-sm" id="exportJsonBtn">Export JSON</button>
          <button class="btn-danger btn-sm" id="resetDataBtn">Reset Demo Data</button>
        </div>
      </section>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span>Total Initiatives</span></div>
          <div class="kpi-value">${stats.total}</div>
          <div class="kpi-meta">${stats.completed} completed</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span>Milestone Completion</span></div>
          <div class="kpi-value">${stats.totalMilestones ? Math.round(((stats.totalMilestones - stats.pendingMilestones) / stats.totalMilestones) * 100) : 0}%</div>
          <div class="kpi-meta">${stats.totalMilestones - stats.pendingMilestones} / ${stats.totalMilestones} done</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span>Total Budget</span></div>
          <div class="kpi-value">${formatMoney(stats.totalBudget)}</div>
          <div class="kpi-meta">${formatMoney(stats.totalSpent)} spent</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span>Volunteer Hours</span></div>
          <div class="kpi-value">${stats.totalHours.toLocaleString()}</div>
          <div class="kpi-meta">Across ${stats.totalVolunteers} volunteers</div>
        </div>
      </section>

      <section class="card table-wrap">
        <div class="card-header">
          <div>
            <h2 class="card-title">Impact Summary by Category</h2>
            <p class="card-subtitle">Rollup of completion rates and funding utilization</p>
          </div>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Initiatives</th>
              <th>Completed</th>
              <th>Avg Progress</th>
              <th>Budget Allocated</th>
              <th>Spent</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr>
                <td><strong>${esc(r.cat)}</strong></td>
                <td class="tabular">${r.count}</td>
                <td class="tabular">${r.completed}</td>
                <td style="min-width:140px">
                  <div class="init-progress-row"><span class="tabular">${r.avg}%</span></div>
                  <div class="progress-track progress-sm"><div class="progress-fill" style="width:${r.avg}%"></div></div>
                </td>
                <td class="tabular">${formatMoney(r.budget)}</td>
                <td class="tabular">${formatMoney(r.spent)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </section>
    `;
  }

  function renderRoles() {
    const session = getSession();
    const activeRole = getActiveRole();
    const users = loadUsers();

    const cards = [
      {
        role: "Admin",
        desc: "Full platform governance, initiative deletion, data resets, and user role assignments.",
        perms: [
          "Create, edit & delete initiatives",
          "Add, edit & delete milestones",
          "Manage volunteers & assignments",
          "Export reports & reset demo data",
          "Promote/demote user roles"
        ]
      },
      {
        role: "Coordinator",
        desc: "Day-to-day initiative delivery, team management, milestone tracking, and reporting.",
        perms: [
          "Create & edit initiatives",
          "Add, toggle & delete milestones",
          "Assign & remove volunteers",
          "Post updates & export reports",
          "No delete initiative / reset / role admin"
        ]
      },
      {
        role: "Member",
        desc: "Community participant who views initiatives, updates milestones, and posts field notes.",
        perms: [
          "View dashboard, initiatives & reports",
          "Check off completed milestones",
          "Post community updates & comments",
          "Export CSV / JSON summaries",
          "Read-only for project settings"
        ]
      }
    ];

    const matrix = [
      { label: "View initiatives & dashboards", a: true, c: true, m: true },
      { label: "Toggle milestones & post comments", a: true, c: true, m: true },
      { label: "Create & edit initiatives", a: true, c: true, m: false },
      { label: "Manage volunteers & add/delete milestones", a: true, c: true, m: false },
      { label: "Delete initiatives", a: true, c: false, m: false },
      { label: "Reset demo data", a: true, c: false, m: false },
      { label: "Manage Admin / Coordinator / Member roles", a: true, c: false, m: false }
    ];

    viewContainer.innerHTML = `
      <section class="card" style="margin-bottom:18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
        <div>
          <h2 class="card-title">Current Access Level</h2>
          <p class="card-subtitle">
            ${session
              ? `Signed in as <strong>${esc(session.name)}</strong> (${esc(session.email)}) with role:`
              : `Viewing as Guest preview (full demo permissions). Register or Login to use a specific role.`}
          </p>
        </div>
        <div>${roleBadge(activeRole)}</div>
      </section>

      <section class="role-cards-grid">
        ${cards
          .map(
            (card) => `
          <article class="role-card ${activeRole === card.role ? "active-role" : ""}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <h3>${card.role}</h3>
              ${roleBadge(card.role)}
            </div>
            <p>${card.desc}</p>
            <ul class="role-perm-list">
              ${card.perms.map((p) => `<li>${p}</li>`).join("")}
            </ul>
          </article>
        `
          )
          .join("")}
      </section>

      <section class="card table-wrap" style="margin-bottom:18px">
        <div class="card-header">
          <div>
            <h2 class="card-title">Permission Matrix</h2>
            <p class="card-subtitle">Comparison of Admin, Coordinator, and Member capabilities</p>
          </div>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Capability</th>
              <th>Admin</th>
              <th>Coordinator</th>
              <th>Member</th>
            </tr>
          </thead>
          <tbody>
            ${matrix
              .map(
                (row) => `
              <tr>
                <td>${row.label}</td>
                <td>${row.a ? `<span class="perm-yes">✓ Yes</span>` : `<span class="perm-no">—</span>`}</td>
                <td>${row.c ? `<span class="perm-yes">✓ Yes</span>` : `<span class="perm-no">—</span>`}</td>
                <td>${row.m ? `<span class="perm-yes">✓ Yes</span>` : `<span class="perm-no">—</span>`}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </section>

      <section class="card table-wrap">
        <div class="card-header">
          <div>
            <h2 class="card-title">Registered Accounts (${users.length})</h2>
            <p class="card-subtitle">Admins can assign Admin, Coordinator, or Member roles to registered users.</p>
          </div>
        </div>
        ${users.length
          ? `<table class="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Ward</th>
                  <th>Role</th>
                  <th>Change Role</th>
                </tr>
              </thead>
              <tbody>
                ${users
                  .map((u) => {
                    const norm = normalizeRole(u.role);
                    return `
                      <tr>
                        <td><strong>${esc(u.name)}</strong></td>
                        <td>${esc(u.email)}</td>
                        <td>${esc(u.ward || "—")}</td>
                        <td>${roleBadge(norm)}</td>
                        <td>
                          ${can("manage_roles")
                            ? `<select class="select-input" data-change-user-role="${esc(u.email)}" aria-label="Change role for ${esc(u.name)}">
                                ${VALID_ROLES.map((r) => `<option value="${r}" ${norm === r ? "selected" : ""}>${r}</option>`).join("")}
                              </select>`
                            : `<span class="card-subtitle">Admin only</span>`}
                        </td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>`
          : `<div class="empty-state"><p>No registered accounts yet. Use <strong>Register</strong> on the homepage to create an Admin, Coordinator, or Member account.</p></div>`}
      </section>
    `;
  }

  function renderProfile() {
    const session = getSession();
    if (!session) {
      viewContainer.innerHTML = `
        <section class="card empty-state">
          <h3>Sign in to view your profile</h3>
          <p style="margin-bottom:16px">Create an account or login to manage your name, phone number, neighborhood ward, and areas of interest.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn-secondary" data-open-modal="loginModal">Login</button>
            <button class="btn-primary" data-open-modal="registerModal">Register Account</button>
          </div>
        </section>
      `;
      return;
    }

    const users = loadUsers();
    const record = users.find((u) => u.email === session.email) || session;
    const interests = Array.isArray(record.interests) ? record.interests : [];
    const allCategories = ["Environment", "Education", "Health", "Infrastructure", "Civic Tech"];
    const joined = record.createdAt ? formatDate(record.createdAt.slice(0, 10)) : "Active member";

    viewContainer.innerHTML = `
      <section class="profile-layout">
        <aside class="profile-summary-card">
          <div class="avatar profile-avatar-lg">${initials(record.name)}</div>
          <div class="profile-summary-name">${esc(record.name)}</div>
          <div class="profile-summary-email">${esc(record.email)}</div>
          ${roleBadge(record.role)}
          ${interests.length
            ? `<div class="profile-interests-preview">${interests.map((c) => `<span class="chip">${esc(c)}</span>`).join("")}</div>`
            : `<span class="card-subtitle">No areas of interest selected</span>`}
          <div class="profile-meta-list">
            <div class="profile-meta-row"><span>Phone</span><strong>${esc(record.phone || "Not set")}</strong></div>
            <div class="profile-meta-row"><span>Ward</span><strong>${esc(record.ward || "Not set")}</strong></div>
            <div class="profile-meta-row"><span>Member Since</span><strong>${esc(joined)}</strong></div>
          </div>
        </aside>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Edit Profile Details</h2>
              <p class="card-subtitle">Changes update your active session and are saved locally in this browser.</p>
            </div>
          </div>
          <form id="profileForm" style="display:flex;flex-direction:column;gap:14px">
            <div class="form-row">
              <div class="form-group">
                <label for="profName">Full Name <span class="req">*</span></label>
                <input type="text" id="profName" required minlength="2" value="${esc(record.name)}" />
              </div>
              <div class="form-group">
                <label for="profEmail">Email Address</label>
                <input type="email" id="profEmail" value="${esc(record.email)}" disabled />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="profPhone">Phone Number</label>
                <input type="tel" id="profPhone" value="${esc(record.phone || "")}" placeholder="+91 98765 43210" />
              </div>
              <div class="form-group">
                <label for="profWard">Neighborhood / Ward</label>
                <input type="text" id="profWard" value="${esc(record.ward || "")}" placeholder="e.g., Riverside Ward 4" />
              </div>
            </div>

            <div class="form-group">
              <label for="profBio">Bio / Community Focus</label>
              <textarea id="profBio" rows="3" placeholder="Share a short note about how you contribute to the community...">${esc(record.bio || "")}</textarea>
            </div>

            <div class="form-group">
              <label>Areas of Interest</label>
              <div class="interest-chips" id="profInterests">
                ${allCategories
                  .map(
                    (cat) => `
                  <label class="interest-chip">
                    <input type="checkbox" value="${cat}" ${interests.includes(cat) ? "checked" : ""} />
                    <span>${cat}</span>
                  </label>
                `
                  )
                  .join("")}
              </div>
            </div>

            <div class="auth-error is-hidden" id="profileError"></div>

            <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:4px">
              <button type="submit" class="btn-primary">Save Profile</button>
            </div>
          </form>
        </div>
      </section>
    `;
  }

  function render() {
    updateSidebarStats();
    switch (ui.view) {
      case "dashboard": renderDashboard(); break;
      case "initiatives": renderInitiatives(); break;
      case "detail": renderDetail(); break;
      case "milestones": renderMilestones(); break;
      case "volunteers": renderVolunteers(); break;
      case "reports": renderReports(); break;
      case "roles": renderRoles(); break;
      case "profile": renderProfile(); break;
      default: renderDashboard();
    }
  }

  // ===================================================================
  // Modals
  // ===================================================================

  function openModal(id) {
    const el = document.getElementById(id);
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function openInitiativeModal(existing = null) {
    document.getElementById("initiativeModalTitle").textContent = existing ? "Edit Initiative" : "New Community Initiative";
    document.getElementById("initId").value = existing ? existing.id : "";
    document.getElementById("initTitle").value = existing ? existing.title : "";
    document.getElementById("initDesc").value = existing ? existing.description : "";
    document.getElementById("initCategory").value = existing ? existing.category : "Environment";
    document.getElementById("initStatus").value = existing ? existing.status : "Planning";
    document.getElementById("initLead").value = existing ? existing.lead : "";
    document.getElementById("initLocation").value = existing ? existing.location || "" : "";
    document.getElementById("initBudget").value = existing ? existing.budget : 5000;
    document.getElementById("initSpent").value = existing ? existing.spent : 0;
    document.getElementById("initTargetDate").value = existing ? existing.targetDate : "2027-03-15";
    document.getElementById("initVolGoal").value = existing ? existing.volunteerGoal || 20 : 20;
    openModal("initiativeModal");
  }

  function openVolunteerModal(preselectInitId = "") {
    const sel = document.getElementById("volInitiative");
    sel.innerHTML = `<option value="">— Unassigned —</option>` +
      Store.getState().initiatives
        .map((i) => `<option value="${i.id}" ${i.id === preselectInitId ? "selected" : ""}>${esc(i.title)}</option>`)
        .join("");
    document.getElementById("volunteerForm").reset();
    if (preselectInitId) sel.value = preselectInitId;
    openModal("volunteerModal");
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
  }

  // ===================================================================
  // Event Listeners
  // ===================================================================

  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.dataset.view));
  });

  document.querySelectorAll("[data-enter-app]").forEach((btn) => {
    btn.addEventListener("click", () => enterApp(btn.dataset.enterApp));
  });

  document.querySelectorAll("[data-go-home]").forEach((el) => {
    el.addEventListener("click", () => showLanding());
  });

  document.getElementById("landingThemeBtn").addEventListener("click", () => {
    const next = Store.getTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // ===================================================================
  // Secure Client-Side Auth (Salted SHA-256, Lockout, Token Expiry)
  // Note: For production multi-user deployments, move auth to a backend
  //       server using HttpOnly Secure cookies and Argon2/bcrypt.
  // ===================================================================

  const USERS_KEY = "progressa_users_v1";
  const SESSION_KEY = "progressa_session_v1";
  const LOCKOUT_KEY = "progressa_auth_lockout_v1";
  const MAX_FAILED_ATTEMPTS = 5;
  const LOCKOUT_MS = 30 * 1000;
  const SESSION_SHORT_MS = 2 * 60 * 60 * 1000;  // 2 hours
  const SESSION_LONG_MS = 24 * 60 * 60 * 1000;  // 24 hours
  let lockoutTimer = null;

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function randomHex(byteLength = 16) {
    const arr = new Uint8Array(byteLength);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  async function hashPassword(password, salt) {
    const combined = `${salt}:${password}`;
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(combined);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return `sha256:${toHex(digest)}`;
    }
    // Lightweight fallback only if Web Crypto is unavailable (e.g. restricted origin)
    let h = 2166136261;
    for (let i = 0; i < combined.length; i++) {
      h ^= combined.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `fnv:${(h >>> 0).toString(16)}`;
  }

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getLockoutState() {
    try {
      return JSON.parse(localStorage.getItem(LOCKOUT_KEY)) || { attempts: 0, lockUntil: 0 };
    } catch {
      return { attempts: 0, lockUntil: 0 };
    }
  }

  function setLockoutState(st) {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(st));
  }

  function clearLockoutState() {
    localStorage.removeItem(LOCKOUT_KEY);
    if (lockoutTimer) {
      clearInterval(lockoutTimer);
      lockoutTimer = null;
    }
    const btn = document.getElementById("loginSubmitBtn");
    if (btn) btn.disabled = false;
  }

  function updateLockoutUI() {
    const st = getLockoutState();
    const remaining = Math.ceil((st.lockUntil - Date.now()) / 1000);
    const btn = document.getElementById("loginSubmitBtn");
    if (remaining > 0) {
      if (btn) btn.disabled = true;
      showAuthError("loginError", `Too many failed attempts. Please wait ${remaining}s before trying again.`);
      if (!lockoutTimer) {
        lockoutTimer = setInterval(() => {
          const left = Math.ceil((getLockoutState().lockUntil - Date.now()) / 1000);
          if (left <= 0) {
            clearLockoutState();
            showAuthError("loginError", "");
          } else {
            showAuthError("loginError", `Too many failed attempts. Please wait ${left}s before trying again.`);
          }
        }, 1000);
      }
      return true;
    }
    if (st.lockUntil > 0) clearLockoutState();
    return false;
  }

  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY));
      if (!s || !s.token) return null;
      if (s.expiresAt && Date.now() > s.expiresAt) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch {
      return null;
    }
  }

  function setSession(user, remember = false) {
    if (user) {
      const now = Date.now();
      const session = {
        token: randomHex(24),
        name: user.name,
        email: user.email,
        role: user.role || "Community Member",
        ward: user.ward || "",
        interests: user.interests || [],
        createdAt: now,
        expiresAt: now + (remember ? SESSION_LONG_MS : SESSION_SHORT_MS)
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    updateAuthUI();
  }

  function performLogout(message = "Signed out securely.") {
    setSession(null);
    closeLandingDrawer();
    const loginPw = document.getElementById("loginPassword");
    if (loginPw) loginPw.value = "";
    showToast(message);
    showLanding();
  }

  function updateAuthUI() {
    const session = getSession();
    const guest = document.getElementById("authNavGuest");
    const userNav = document.getElementById("authNavUser");
    const mGuest = document.getElementById("mobileAuthGuest");
    const mUser = document.getElementById("mobileAuthUser");
    const nameEl = document.getElementById("authUserName");
    const sideCard = document.getElementById("sidebarUserCard");
    const sideAvatar = document.getElementById("sidebarUserAvatar");
    const sideName = document.getElementById("sidebarUserName");
    const sideRole = document.getElementById("sidebarUserRole");

    if (session) {
      if (guest) guest.classList.add("is-hidden");
      if (userNav) userNav.classList.remove("is-hidden");
      if (mGuest) mGuest.classList.add("is-hidden");
      if (mUser) mUser.classList.remove("is-hidden");
      if (nameEl) nameEl.textContent = session.name;
      if (sideCard) sideCard.classList.remove("is-hidden");
      if (sideAvatar) sideAvatar.textContent = initials(session.name);
      if (sideName) sideName.textContent = session.name;
      if (sideRole) sideRole.textContent = session.role;
    } else {
      if (guest) guest.classList.remove("is-hidden");
      if (userNav) userNav.classList.add("is-hidden");
      if (mGuest) mGuest.classList.remove("is-hidden");
      if (mUser) mUser.classList.add("is-hidden");
      if (sideCard) sideCard.classList.add("is-hidden");
    }
  }

  function closeLandingDrawer() {
    const drawer = document.getElementById("landingMobileDrawer");
    const btn = document.getElementById("landingMenuBtn");
    if (drawer) drawer.classList.add("is-hidden");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  const landingMenuBtn = document.getElementById("landingMenuBtn");
  if (landingMenuBtn) {
    landingMenuBtn.addEventListener("click", () => {
      const drawer = document.getElementById("landingMobileDrawer");
      const open = drawer.classList.toggle("is-hidden") === false;
      landingMenuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  document.querySelectorAll("#landingMobileDrawer .mobile-drawer-link, #landingMobileDrawer button").forEach((el) => {
    el.addEventListener("click", closeLandingDrawer);
  });

  const mobileLogoutBtn = document.getElementById("mobileLogoutBtn");
  if (mobileLogoutBtn) {
    mobileLogoutBtn.addEventListener("click", () => performLogout());
  }

  const sidebarLogoutBtn = document.getElementById("sidebarLogoutBtn");
  if (sidebarLogoutBtn) {
    sidebarLogoutBtn.addEventListener("click", () => performLogout());
  }

  function showAuthError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-hidden", !msg);
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showAuthError("loginError", "");
      showAuthError("registerError", "");
      if (btn.dataset.openModal === "loginModal") updateLockoutUI();
      openModal(btn.dataset.openModal);
    });
  });

  document.querySelectorAll("[data-switch-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [fromId, toId] = btn.dataset.switchModal.split("|");
      closeModal(fromId);
      showAuthError("loginError", "");
      showAuthError("registerError", "");
      if (toId === "loginModal") updateLockoutUI();
      openModal(toId);
    });
  });

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (updateLockoutUI()) return;

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const remember = document.getElementById("loginRemember").checked;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return showAuthError("loginError", "Please enter a valid email address.");
    }
    if (!password) {
      return showAuthError("loginError", "Please enter your password.");
    }

    const users = loadUsers();
    const userIndex = users.findIndex((u) => u.email === email);
    let verified = false;

    if (userIndex !== -1) {
      const user = users[userIndex];
      if (user.passwordHash && user.salt) {
        const candidateHash = await hashPassword(password, user.salt);
        verified = candidateHash === user.passwordHash;
      } else if (user.password) {
        // One-time migration for legacy plaintext entries
        if (user.password === password) {
          const salt = randomHex(16);
          user.salt = salt;
          user.passwordHash = await hashPassword(password, salt);
          delete user.password;
          saveUsers(users);
          verified = true;
        }
      }
    }

    if (verified) {
      const user = users[userIndex];
      clearLockoutState();
      setSession(user, remember);
      e.target.reset();
      showAuthError("loginError", "");
      closeModal("loginModal");
      showToast(`Welcome back, ${user.name}!`);
      enterApp("dashboard");
      return;
    }

    // Track failed attempt for brute-force lockout
    const lock = getLockoutState();
    const nextAttempts = (lock.attempts || 0) + 1;
    if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
      setLockoutState({ attempts: 0, lockUntil: Date.now() + LOCKOUT_MS });
      updateLockoutUI();
    } else {
      setLockoutState({ attempts: nextAttempts, lockUntil: 0 });
      const left = MAX_FAILED_ATTEMPTS - nextAttempts;
      showAuthError(
        "loginError",
        users.length === 0
          ? `No registered account found. Please register first. (${left} attempt${left === 1 ? "" : "s"} left)`
          : `Invalid email or password. (${left} attempt${left === 1 ? "" : "s"} left before temporary lockout)`
      );
    }
  });

  // Show / Hide password toggles
  document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.togglePw);
      if (!input) return;
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      btn.textContent = reveal ? "Hide" : "Show";
      btn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
    });
  });

  // Live password strength indicator
  const regPwInput = document.getElementById("regPassword");
  const pwFill = document.getElementById("pwStrengthFill");
  const pwLabel = document.getElementById("pwStrengthLabel");
  if (regPwInput && pwFill && pwLabel) {
    regPwInput.addEventListener("input", () => {
      const val = regPwInput.value;
      if (!val) {
        pwFill.style.width = "0%";
        pwLabel.textContent = "Enter password";
        pwLabel.style.color = "var(--text-muted)";
        return;
      }
      let score = 0;
      if (val.length >= 6) score++;
      if (val.length >= 10) score++;
      if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
      if (/\d/.test(val) || /[^A-Za-z0-9]/.test(val)) score++;

      const levels = [
        { w: "25%", c: "var(--danger)", t: "Weak" },
        { w: "50%", c: "var(--amber)", t: "Fair" },
        { w: "75%", c: "var(--info)", t: "Good" },
        { w: "100%", c: "var(--primary)", t: "Strong" }
      ];
      const lv = levels[Math.max(0, Math.min(3, score - 1))];
      pwFill.style.width = lv.w;
      pwFill.style.background = lv.c;
      pwLabel.textContent = lv.t;
      pwLabel.style.color = lv.c;
    });
  }

  document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const phone = document.getElementById("regPhone").value.trim();
    const role = document.getElementById("regRole").value;
    const ward = document.getElementById("regWard").value.trim();
    const interests = Array.from(
      document.querySelectorAll("#regInterests input[type='checkbox']:checked")
    ).map((cb) => cb.value);
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("regConfirmPassword").value;
    const terms = document.getElementById("regTerms").checked;

    if (name.length < 2) {
      return showAuthError("registerError", "Please enter your full name (at least 2 characters).");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return showAuthError("registerError", "Please enter a valid email address.");
    }
    if (phone && phone.replace(/\D/g, "").length < 7) {
      return showAuthError("registerError", "Please enter a valid phone number or leave it blank.");
    }
    if (password.length < 6) {
      return showAuthError("registerError", "Password must be at least 6 characters long.");
    }
    if (password !== confirmPassword) {
      return showAuthError("registerError", "Passwords do not match. Please re-enter them.");
    }
    if (!terms) {
      return showAuthError("registerError", "Please agree to the community guidelines to continue.");
    }

    const users = loadUsers();
    if (users.some((u) => u.email === email)) {
      return showAuthError("registerError", "An account with this email already exists. Please login instead.");
    }

    const salt = randomHex(16);
    const passwordHash = await hashPassword(password, salt);
    const account = {
      name,
      email,
      phone,
      role,
      ward,
      interests,
      salt,
      passwordHash,
      createdAt: new Date().toISOString()
    };
    users.push(account);
    saveUsers(users);
    clearLockoutState();
    setSession(account, false);
    e.target.reset();
    if (pwFill && pwLabel) {
      pwFill.style.width = "0%";
      pwLabel.textContent = "Enter password";
      pwLabel.style.color = "var(--text-muted)";
    }
    showAuthError("registerError", "");
    closeModal("registerModal");
    showToast(`Account created! Welcome to Progressa, ${name}.`);
    enterApp("dashboard");
  });

  document.getElementById("logoutBtn").addEventListener("click", () => performLogout());

  document.getElementById("newInitiativeBtn").addEventListener("click", () => {
    if (!requireRole("create_initiative", "create initiatives")) return;
    openInitiativeModal(null);
  });

  document.getElementById("quickThemeBtn").addEventListener("click", () => {
    const next = Store.getTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarBackdrop").classList.add("open");
  });

  document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

  globalSearch.addEventListener("input", (e) => {
    ui.search = e.target.value;
    if (ui.view !== "initiatives" && ui.view !== "volunteers") {
      navigate("initiatives");
    } else {
      render();
    }
  });

  // Close modal buttons & backdrop click
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll(".modal-overlay").forEach((ov) => {
    ov.addEventListener("click", (e) => {
      if (e.target === ov) closeModal(ov.id);
    });
  });

  // Initiative Form Submit
  document.getElementById("initiativeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("initId").value;
    const saved = Store.saveInitiative({
      id: id || undefined,
      title: document.getElementById("initTitle").value.trim(),
      description: document.getElementById("initDesc").value.trim(),
      category: document.getElementById("initCategory").value,
      status: document.getElementById("initStatus").value,
      lead: document.getElementById("initLead").value.trim(),
      location: document.getElementById("initLocation").value.trim(),
      budget: Number(document.getElementById("initBudget").value || 0),
      spent: Number(document.getElementById("initSpent").value || 0),
      targetDate: document.getElementById("initTargetDate").value,
      volunteerGoal: Number(document.getElementById("initVolGoal").value || 20)
    });
    closeModal("initiativeModal");
    showToast(id ? "Initiative updated" : "New initiative created");
    if (!id) navigate("detail", saved.id);
    else render();
  });

  // Volunteer Form Submit
  document.getElementById("volunteerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    Store.addVolunteer({
      name: document.getElementById("volName").value,
      role: document.getElementById("volRole").value,
      hours: document.getElementById("volHours").value,
      initiativeId: document.getElementById("volInitiative").value
    });
    closeModal("volunteerModal");
    showToast("Volunteer added");
    render();
  });

  // Delegated click handler inside viewContainer
  viewContainer.addEventListener("click", (e) => {
    const gotoBtn = e.target.closest("[data-goto]");
    if (gotoBtn) return navigate(gotoBtn.dataset.goto);

    const openBtn = e.target.closest("[data-open-init]");
    if (openBtn && !e.target.closest("[data-board-toggle]")) {
      return navigate("detail", openBtn.dataset.openInit);
    }

    const statusPill = e.target.closest("[data-filter-status]");
    if (statusPill) {
      ui.statusFilter = statusPill.dataset.filterStatus;
      return render();
    }

    const layoutBtn = e.target.closest("[data-layout]");
    if (layoutBtn) {
      ui.layoutMode = layoutBtn.dataset.layout;
      return render();
    }

    const toggleMs = e.target.closest("[data-toggle-ms]");
    if (toggleMs) {
      Store.toggleMilestone(ui.selectedInitiativeId, toggleMs.dataset.toggleMs);
      showToast("Milestone updated");
      return render();
    }

    const deleteMs = e.target.closest("[data-delete-ms]");
    if (deleteMs) {
      if (!requireRole("manage_milestones", "delete milestones")) return;
      Store.deleteMilestone(ui.selectedInitiativeId, deleteMs.dataset.deleteMs);
      showToast("Milestone removed");
      return render();
    }

    const boardToggle = e.target.closest("[data-board-toggle]");
    if (boardToggle) {
      const [initId, msId] = boardToggle.dataset.boardToggle.split("|");
      Store.toggleMilestone(initId, msId);
      showToast("Milestone updated");
      return render();
    }

    const remVol = e.target.closest("[data-remove-vol]");
    if (remVol) {
      if (!requireRole("manage_volunteers", "remove volunteers")) return;
      Store.removeVolunteer(remVol.dataset.removeVol);
      showToast("Volunteer removed");
      return render();
    }

    if (e.target.closest("#editInitBtn")) {
      if (!requireRole("edit_initiative", "edit initiatives")) return;
      return openInitiativeModal(Store.getInitiativeById(ui.selectedInitiativeId));
    }

    if (e.target.closest("#deleteInitBtn")) {
      if (!requireRole("delete_initiative", "delete initiatives")) return;
      if (confirm("Delete this initiative and its milestones? This cannot be undone.")) {
        Store.deleteInitiative(ui.selectedInitiativeId);
        showToast("Initiative deleted");
        navigate("initiatives");
      }
      return;
    }

    if (e.target.closest("#addVolForInitBtn")) {
      if (!requireRole("manage_volunteers", "assign volunteers")) return;
      return openVolunteerModal(ui.selectedInitiativeId);
    }

    if (e.target.closest("#openAddVolunteerBtn")) {
      if (!requireRole("manage_volunteers", "add volunteers")) return;
      return openVolunteerModal("");
    }

    if (e.target.closest("#exportCsvBtn")) {
      Store.exportCSV();
      return showToast("Exported CSV file");
    }

    if (e.target.closest("#exportJsonBtn")) {
      Store.exportJSON();
      return showToast("Exported JSON file");
    }

    if (e.target.closest("#resetDataBtn")) {
      if (!requireRole("reset_data", "reset demo data")) return;
      if (confirm("Reset all initiatives, milestones, and volunteers back to demo data?")) {
        Store.resetDemoData();
        showToast("Demo data restored");
        render();
      }
    }
  });

  // Delegated change handler inside viewContainer
  viewContainer.addEventListener("change", (e) => {
    if (e.target.dataset && e.target.dataset.changeUserRole) {
      if (!requireRole("manage_roles", "change user roles")) return render();
      const targetEmail = e.target.dataset.changeUserRole;
      const newRole = normalizeRole(e.target.value);
      const users = loadUsers();
      const user = users.find((u) => u.email === targetEmail);
      if (user) {
        user.role = newRole;
        saveUsers(users);
        const sess = getSession();
        if (sess && sess.email === targetEmail) {
          sess.role = newRole;
          localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
          updateAuthUI();
        }
        showToast(`Updated ${user.name}'s role to ${newRole}`);
        render();
      }
      return;
    }
    if (e.target.id === "categoryFilterSelect") {
      ui.categoryFilter = e.target.value;
      render();
    } else if (e.target.id === "sortSelect") {
      ui.sortBy = e.target.value;
      render();
    } else if (e.target.id === "detailStatusSelect") {
      if (!requireRole("edit_initiative", "change initiative status")) return render();
      Store.setInitiativeStatus(ui.selectedInitiativeId, e.target.value);
      showToast(`Status set to ${e.target.value}`);
      render();
    } else if (e.target.id === "milestoneInitFilter") {
      ui.milestoneInitFilter = e.target.value;
      render();
    }
  });

  // Delegated submit handler inside viewContainer
  viewContainer.addEventListener("submit", (e) => {
    if (e.target.id === "profileForm") {
      e.preventDefault();
      const session = getSession();
      if (!session) return;
      const name = document.getElementById("profName").value.trim();
      const phone = document.getElementById("profPhone").value.trim();
      const ward = document.getElementById("profWard").value.trim();
      const bio = document.getElementById("profBio").value.trim();
      const interests = Array.from(
        document.querySelectorAll("#profInterests input[type='checkbox']:checked")
      ).map((cb) => cb.value);

      if (name.length < 2) {
        return showAuthError("profileError", "Full name must be at least 2 characters.");
      }
      if (phone && phone.replace(/\D/g, "").length < 7) {
        return showAuthError("profileError", "Please enter a valid phone number or leave it blank.");
      }

      const users = loadUsers();
      const idx = users.findIndex((u) => u.email === session.email);
      if (idx !== -1) {
        users[idx] = { ...users[idx], name, phone, ward, bio, interests };
        saveUsers(users);
      }
      const updatedSession = { ...session, name, phone, ward, bio, interests };
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
      updateAuthUI();
      showAuthError("profileError", "");
      showToast("Profile updated successfully!");
      render();
    } else if (e.target.id === "addMilestoneForm") {
      e.preventDefault();
      const title = document.getElementById("newMilestoneTitle").value.trim();
      const due = document.getElementById("newMilestoneDue").value;
      if (!title) return;
      Store.addMilestone(ui.selectedInitiativeId, title, due);
      showToast("Milestone added");
      render();
    } else if (e.target.id === "commentForm") {
      e.preventDefault();
      const author = document.getElementById("commentAuthor").value.trim();
      const text = document.getElementById("commentText").value.trim();
      if (!text) return;
      Store.addComment(ui.selectedInitiativeId, author, text);
      showToast("Update posted");
      render();
    }
  });

  // Sidebar user card opens Profile view
  const sidebarUserCard = document.getElementById("sidebarUserCard");
  if (sidebarUserCard) {
    sidebarUserCard.addEventListener("click", (e) => {
      if (e.target.closest("#sidebarLogoutBtn")) return;
      navigate("profile");
    });
  }

  // Initialize on the Homepage
  applyTheme(Store.getTheme());
  updateAuthUI();
  render();
  renderLanding();
})();
