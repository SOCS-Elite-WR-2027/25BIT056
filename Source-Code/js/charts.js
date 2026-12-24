/* =====================================================================
   Progressa — Zero-Dependency Crisp SVG Chart Components
   ===================================================================== */

window.ProgressaCharts = {
  /**
   * Circular progress ring SVG
   */
  progressRing(percent, size = 124, stroke = 11) {
    const p = Math.max(0, Math.min(100, percent));
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const offset = c - (p / 100) * c;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${p}% complete">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-alt)" stroke-width="${stroke}" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--primary)" stroke-width="${stroke}"
          stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}"
          transform="rotate(-90 ${size / 2} ${size / 2})" style="transition: stroke-dashoffset 0.45s ease;" />
        <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central"
          fill="var(--text)" font-size="${Math.round(size * 0.22)}" font-weight="700" style="font-variant-numeric: tabular-nums;">
          ${p}%
        </text>
      </svg>
    `;
  },

  /**
   * Vertical bar chart of average progress by category
   */
  categoryBarChart(items) {
    if (!items.length) {
      return `<div class="empty-state">No data to chart yet.</div>`;
    }
    const width = 560;
    const height = 220;
    const padLeft = 36;
    const padRight = 16;
    const padTop = 18;
    const padBottom = 42;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;
    const step = chartW / items.length;
    const barW = Math.min(54, step * 0.56);

    const gridLines = [0, 25, 50, 75, 100].map((v) => {
      const y = padTop + chartH - (v / 100) * chartH;
      return `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="var(--border)" stroke-dasharray="${v === 0 ? "0" : "3 3"}" />
        <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" fill="var(--text-muted)" font-size="11">${v}%</text>
      `;
    }).join("");

    const bars = items.map((item, idx) => {
      const h = (item.value / 100) * chartH;
      const x = padLeft + idx * step + (step - barW) / 2;
      const y = padTop + chartH - h;
      const label = item.label.length > 12 ? item.label.slice(0, 11) + "…" : item.label;
      return `
        <g>
          <rect x="${x}" y="${padTop}" width="${barW}" height="${chartH}" rx="7" fill="var(--surface-alt)" opacity="0.65" />
          <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(4, h)}" rx="7" fill="${item.color || "var(--primary)"}">
            <title>${item.label}: ${item.value}% avg (${item.count} initiatives)</title>
          </rect>
          <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">${item.value}%</text>
          <text x="${x + barW / 2}" y="${height - 16}" text-anchor="middle" fill="var(--text-secondary)" font-size="11.5" font-weight="500">${label}</text>
        </g>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Average progress by category">
        ${gridLines}
        ${bars}
      </svg>
    `;
  },

  /**
   * Status Donut chart with legend
   */
  statusDonut(segments) {
    const total = segments.reduce((s, x) => s + x.value, 0);
    const size = 168;
    const stroke = 24;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    let offset = 0;

    const slices = total > 0
      ? segments
          .filter((s) => s.value > 0)
          .map((seg) => {
            const len = (seg.value / total) * c;
            const el = `
              <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none"
                stroke="${seg.color}" stroke-width="${stroke}"
                stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}"
                transform="rotate(-90 ${size / 2} ${size / 2})">
                <title>${seg.label}: ${seg.value}</title>
              </circle>
            `;
            offset += len;
            return el;
          })
          .join("")
      : `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-alt)" stroke-width="${stroke}" />`;

    const legend = segments
      .map(
        (seg) => `
        <div class="donut-legend-row">
          <span class="legend-item">
            <span class="legend-swatch" style="background:${seg.color}"></span>
            <span>${seg.label}</span>
          </span>
          <strong class="tabular">${seg.value}</strong>
        </div>
      `
      )
      .join("");

    return `
      <div class="donut-layout">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Initiatives by status">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-alt)" stroke-width="${stroke}" />
          ${slices}
          <text x="50%" y="46%" text-anchor="middle" fill="var(--text)" font-size="26" font-weight="700">${total}</text>
          <text x="50%" y="61%" text-anchor="middle" fill="var(--text-muted)" font-size="11.5">Initiatives</text>
        </svg>
        <div class="donut-legend">${legend}</div>
      </div>
    `;
  }
};
