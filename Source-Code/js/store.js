/* =====================================================================
   Progressa — LocalStorage State Store & Helpers
   ===================================================================== */

(function () {
  const STORAGE_KEY = "progressa_state_v1";
  const THEME_KEY = "progressa_theme_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.initiatives)) return parsed;
      }
    } catch (e) {
      console.warn("Could not load saved state, using seed data.", e);
    }
    return deepClone(window.PROGRESSA_SEED);
  }

  let state = loadState();
  const listeners = new Set();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Could not persist state.", e);
    }
    listeners.forEach((fn) => fn(state));
  }

  function getProgress(init) {
    if (!init || !init.milestones || init.milestones.length === 0) {
      return init && init.status === "Completed" ? 100 : 0;
    }
    const done = init.milestones.filter((m) => m.completed).length;
    return Math.round((done / init.milestones.length) * 100);
  }

  function logActivity(type, htmlText) {
    state.activities.unshift({
      id: "a-" + Date.now(),
      type,
      text: htmlText,
      time: "Just now"
    });
    if (state.activities.length > 25) {
      state.activities = state.activities.slice(0, 25);
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  window.ProgressaStore = {
    getState: () => state,
    subscribe: (fn) => listeners.add(fn),
    getProgress,
    escapeHtml,

    getTheme: () => localStorage.getItem(THEME_KEY) || "light",
    setTheme: (theme) => {
      localStorage.setItem(THEME_KEY, theme);
      document.documentElement.setAttribute("data-theme", theme);
    },

    getInitiativeById: (id) => state.initiatives.find((i) => i.id === id),

    getVolunteersForInitiative: (id) =>
      state.volunteers.filter((v) => v.initiativeId === id),

    getStats: () => {
      const inits = state.initiatives;
      const total = inits.length;
      const completed = inits.filter((i) => i.status === "Completed").length;
      const active = total - completed;
      const atRisk = inits.filter((i) => i.status === "At Risk").length;
      const avgProgress = total
        ? Math.round(inits.reduce((sum, i) => sum + getProgress(i), 0) / total)
        : 0;
      const totalBudget = inits.reduce((sum, i) => sum + Number(i.budget || 0), 0);
      const totalSpent = inits.reduce((sum, i) => sum + Number(i.spent || 0), 0);
      const totalVolunteers = state.volunteers.length;
      const totalHours = state.volunteers.reduce((sum, v) => sum + Number(v.hours || 0), 0);
      const allMilestones = inits.flatMap((i) => i.milestones || []);
      const pendingMilestones = allMilestones.filter((m) => !m.completed).length;
      return {
        total,
        active,
        completed,
        atRisk,
        avgProgress,
        totalBudget,
        totalSpent,
        totalVolunteers,
        totalHours,
        totalMilestones: allMilestones.length,
        pendingMilestones
      };
    },

    saveInitiative: (payload) => {
      if (payload.id) {
        const idx = state.initiatives.findIndex((i) => i.id === payload.id);
        if (idx !== -1) {
          state.initiatives[idx] = { ...state.initiatives[idx], ...payload };
          logActivity(
            "update",
            `Updated initiative <strong>${escapeHtml(payload.title)}</strong>`
          );
          persist();
          return state.initiatives[idx];
        }
      }
      const created = {
        ...payload,
        id: "init-" + Date.now(),
        milestones: [],
        comments: []
      };
      state.initiatives.unshift(created);
      logActivity(
        "create",
        `Created new initiative <strong>${escapeHtml(created.title)}</strong>`
      );
      persist();
      return created;
    },

    deleteInitiative: (id) => {
      const target = state.initiatives.find((i) => i.id === id);
      if (!target) return;
      state.initiatives = state.initiatives.filter((i) => i.id !== id);
      state.volunteers = state.volunteers.map((v) =>
        v.initiativeId === id ? { ...v, initiativeId: "" } : v
      );
      logActivity("risk", `Deleted initiative <strong>${escapeHtml(target.title)}</strong>`);
      persist();
    },

    setInitiativeStatus: (id, status) => {
      const init = state.initiatives.find((i) => i.id === id);
      if (!init) return;
      init.status = status;
      logActivity(
        status === "At Risk" ? "risk" : status === "Completed" ? "complete" : "update",
        `Set <strong>${escapeHtml(init.title)}</strong> status to <strong>${escapeHtml(status)}</strong>`
      );
      persist();
    },

    addMilestone: (initId, title, dueDate) => {
      const init = state.initiatives.find((i) => i.id === initId);
      if (!init) return;
      init.milestones.push({
        id: "m-" + Date.now(),
        title: title.trim(),
        dueDate: dueDate || new Date().toISOString().slice(0, 10),
        completed: false
      });
      logActivity(
        "milestone",
        `Added milestone <strong>${escapeHtml(title)}</strong> to <strong>${escapeHtml(init.title)}</strong>`
      );
      persist();
    },

    toggleMilestone: (initId, milestoneId) => {
      const init = state.initiatives.find((i) => i.id === initId);
      if (!init) return;
      const ms = init.milestones.find((m) => m.id === milestoneId);
      if (!ms) return;
      ms.completed = !ms.completed;
      const prog = getProgress(init);
      if (prog === 100 && init.status !== "Completed") {
        init.status = "Completed";
      } else if (prog < 100 && init.status === "Completed") {
        init.status = "On Track";
      }
      logActivity(
        ms.completed ? "complete" : "milestone",
        `${ms.completed ? "Completed" : "Reopened"} milestone <strong>${escapeHtml(ms.title)}</strong>`
      );
      persist();
    },

    deleteMilestone: (initId, milestoneId) => {
      const init = state.initiatives.find((i) => i.id === initId);
      if (!init) return;
      init.milestones = init.milestones.filter((m) => m.id !== milestoneId);
      persist();
    },

    addComment: (initId, author, text) => {
      const init = state.initiatives.find((i) => i.id === initId);
      if (!init) return;
      init.comments.unshift({
        id: "c-" + Date.now(),
        author: author.trim() || "Community Member",
        text: text.trim(),
        date: new Date().toISOString().slice(0, 10)
      });
      logActivity(
        "comment",
        `<strong>${escapeHtml(author || "Community Member")}</strong> commented on <strong>${escapeHtml(init.title)}</strong>`
      );
      persist();
    },

    addVolunteer: (payload) => {
      const vol = {
        id: "v-" + Date.now(),
        name: payload.name.trim(),
        role: payload.role.trim(),
        hours: Number(payload.hours || 0),
        initiativeId: payload.initiativeId || ""
      };
      state.volunteers.unshift(vol);
      logActivity(
        "milestone",
        `<strong>${escapeHtml(vol.name)}</strong> joined as ${escapeHtml(vol.role)}`
      );
      persist();
      return vol;
    },

    removeVolunteer: (id) => {
      state.volunteers = state.volunteers.filter((v) => v.id !== id);
      persist();
    },

    resetDemoData: () => {
      state = deepClone(window.PROGRESSA_SEED);
      persist();
    },

    exportJSON: () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `progressa-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    exportCSV: () => {
      const headers = ["Title", "Category", "Status", "Lead", "Location", "Progress %", "Budget", "Spent", "Target Date"];
      const rows = state.initiatives.map((i) => [
        `"${String(i.title).replace(/"/g, '""')}"`,
        i.category,
        i.status,
        `"${String(i.lead).replace(/"/g, '""')}"`,
        `"${String(i.location || "").replace(/"/g, '""')}"`,
        getProgress(i),
        i.budget,
        i.spent,
        i.targetDate
      ]);
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `progressa-initiatives-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };
})();
