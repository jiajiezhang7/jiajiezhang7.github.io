/* ==========================================================================
   Warm-Paper Interactive D3.js Charts for /projects/* Editorial Pages
   All figures strictly sourced from verified project reports.
   ========================================================================== */
(function () {
  if (typeof d3 === "undefined") return;

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = (ms) => (reduce ? 0 : ms);
  const EASE = d3.easeCubicOut;

  const PAL = {
    paper: "#FFFFFF",
    paper2: "#EEEDE4",
    ink: "#222320",
    ink2: "#4B4D47",
    muted: "#70726A",
    line: "#E5E2D9",
    line2: "#CFCBC0",
    accent: "#1F4B8E",
    good: "#436E36",
    body: "#245B9E",
    world: "#C04E2A",
    view: "#70589C",
    warn: "#A36510",
    neutral: "#B7B1A4",
  };

  let tipEl;
  function getTip() {
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.className = "chart-tip";
      document.body.appendChild(tipEl);
    }
    return tipEl;
  }

  function hover(sel, htmlFn) {
    sel
      .style("cursor", "pointer")
      .on("mouseenter", function (ev, d) {
        const t = getTip();
        t.innerHTML = htmlFn(d);
        t.style.opacity = "1";
        d3.select(this).style("filter", "brightness(1.06)");
      })
      .on("mousemove", function (ev) {
        const t = getTip();
        const x = Math.min(ev.clientX + 14, window.innerWidth - t.offsetWidth - 14);
        const y = Math.max(12, ev.clientY - t.offsetHeight - 14);
        t.style.left = x + "px";
        t.style.top = y + "px";
      })
      .on("mouseleave", function () {
        getTip().style.opacity = "0";
        d3.select(this).style("filter", null);
      });
  }

  function svgIn(el, W, H) {
    d3.select(el).selectAll("*").remove();
    return d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("width", "100%");
  }

  function barPath(x, y, w, h, r) {
    if (h <= 0 || w <= 0) return `M${x},${y}Z`;
    const rr = Math.min(r, w / 2, h / 2);
    return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
  }

  function gridY(g, y, w, ticks, fmt) {
    const ax = g.append("g").call(d3.axisLeft(y).ticks(ticks).tickFormat(fmt).tickSize(-w).tickPadding(8));
    ax.select(".domain").remove();
    ax.selectAll(".tick line").attr("stroke", PAL.line).attr("stroke-width", 1);
    ax.selectAll("text").attr("fill", PAL.muted).attr("font-size", 11.5);
  }

  function fadeIn(sel, delay) {
    sel
      .style("opacity", 0)
      .transition()
      .delay(delay || T(420))
      .duration(T(300))
      .style("opacity", 1);
  }

  const charts = {};

  /* ---------- Project 4: RGB-D Path Safety Score (Fig. 4 from Report) ---------- */
  charts.dl_rgbd_safety = function (el) {
    const W = 520,
      H = 310,
      m = { l: 44, r: 16, t: 54, b: 48 };
    const rows = [
      { k: "Gibson\nBaseline", v: 3.61, col: PAL.neutral, grp: "Gibson → MP3D", delta: null },
      { k: "Gibson\nShaped", v: 4.13, col: PAL.good, grp: "Gibson → MP3D", delta: "+0.52 (+14.4%)" },
      { k: "MP3D\nBaseline", v: 3.95, col: PAL.neutral, grp: "MP3D → MP3D", delta: null },
      { k: "MP3D\nShaped", v: 4.48, col: PAL.body, grp: "MP3D → MP3D", delta: "+0.53 (+13.4%)" },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.32);
    const y = d3.scaleLinear().domain([0, 5.2]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d.toFixed(1));

    const bars = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    bars
      .attr("d", (d) => barPath(x(d.k), h, x.bandwidth(), 0, 5))
      .transition()
      .delay((d, i) => T(80 + i * 90))
      .duration(T(640))
      .ease(EASE)
      .attrTween("d", (d) => (t) => barPath(x(d.k), y(d.v * t), x.bandwidth(), h - y(d.v * t), 5));

    const vals = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 7)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.ink)
      .attr("font-size", 14)
      .attr("font-weight", 700)
      .text((d) => d.v.toFixed(2));
    fadeIn(vals, T(460));

    rows.forEach((r) => {
      r.k.split("\n").forEach((ln, li) => {
        g.append("text")
          .attr("x", x(r.k) + x.bandwidth() / 2)
          .attr("y", h + 19 + li * 14)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? PAL.ink : PAL.muted)
          .attr("font-size", li === 0 ? 12.2 : 11.2)
          .attr("font-weight", li === 0 ? 600 : 400)
          .text(ln);
      });
    });

    const addBracket = (a, b, txt, col) => {
      const x1 = x(rows[a].k) + x.bandwidth() / 2;
      const x2 = x(rows[b].k) + x.bandwidth() / 2;
      const yA = y(rows[a].v) - 24;
      const yB = y(rows[b].v) - 24;
      const topY = Math.min(yA, yB) - 18;
      const gg = g.append("g");
      gg.append("path").attr("d", `M${x1},${yA}V${topY}H${x2}V${yB}`).attr("fill", "none").attr("stroke", col).attr("stroke-width", 1.6);
      gg.append("text")
        .attr("x", (x1 + x2) / 2)
        .attr("y", topY - 5)
        .attr("text-anchor", "middle")
        .attr("fill", col)
        .attr("font-size", 11.8)
        .attr("font-weight", 700)
        .text(txt);
      fadeIn(gg, T(620));
    };
    addBracket(0, 1, "+0.52 (+14.4%)", PAL.good);
    addBracket(2, 3, "+0.53 (+13.4%)", PAL.body);

    hover(
      bars,
      (d) =>
        `<b>${d.k.replace("\n", " ")} (RGB-D)</b><br>Path Safety Score: <b>${d.v.toFixed(2)}</b>` +
        (d.delta ? `<br>Gain over baseline: <b>${d.delta}</b>` : "") +
        `<br><span class="tip-m">Evaluated on MP3D without active reward shaping (Report Fig. 4)</span>`
    );
  };

  /* ---------- Project 4: RGB-Only Modality Boundary (Fig. 5 from Report) ---------- */
  charts.dl_rgb_ablation = function (el) {
    const W = 520,
      H = 310,
      m = { l: 44, r: 16, t: 54, b: 48 };
    const rows = [
      { k: "Gibson\nRGB Base", v: 2.43, col: PAL.neutral, delta: null },
      { k: "Gibson\nRGB Shaped", v: 2.49, col: PAL.world, delta: "+0.06 (+2.5%)" },
      { k: "MP3D\nRGB Base", v: 2.96, col: PAL.neutral, delta: null },
      { k: "MP3D\nRGB Shaped", v: 3.01, col: PAL.view, delta: "+0.05 (+1.7%)" },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.32);
    const y = d3.scaleLinear().domain([0, 5.2]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d.toFixed(1));

    // Reference line showing RGB-D Shaped ceiling
    g.append("line")
      .attr("x1", 0)
      .attr("x2", w)
      .attr("y1", y(4.48))
      .attr("y2", y(4.48))
      .attr("stroke", PAL.good)
      .attr("stroke-width", 1.2)
      .attr("stroke-dasharray", "4 4");
    g.append("text")
      .attr("x", w - 2)
      .attr("y", y(4.48) - 6)
      .attr("text-anchor", "end")
      .attr("fill", PAL.good)
      .attr("font-size", 11)
      .attr("font-weight", 600)
      .text("RGB-D Shaped ceiling (4.48)");

    const bars = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    bars
      .attr("d", (d) => barPath(x(d.k), h, x.bandwidth(), 0, 5))
      .transition()
      .delay((d, i) => T(80 + i * 90))
      .duration(T(640))
      .ease(EASE)
      .attrTween("d", (d) => (t) => barPath(x(d.k), y(d.v * t), x.bandwidth(), h - y(d.v * t), 5));

    const vals = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 7)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.ink)
      .attr("font-size", 14)
      .attr("font-weight", 700)
      .text((d) => d.v.toFixed(2));
    fadeIn(vals, T(460));

    rows.forEach((r) => {
      r.k.split("\n").forEach((ln, li) => {
        g.append("text")
          .attr("x", x(r.k) + x.bandwidth() / 2)
          .attr("y", h + 19 + li * 14)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? PAL.ink : PAL.muted)
          .attr("font-size", li === 0 ? 12.2 : 11.2)
          .attr("font-weight", li === 0 ? 600 : 400)
          .text(ln);
      });
    });

    const addBracket = (a, b, txt, col) => {
      const x1 = x(rows[a].k) + x.bandwidth() / 2;
      const x2 = x(rows[b].k) + x.bandwidth() / 2;
      const yA = y(rows[a].v) - 24;
      const yB = y(rows[b].v) - 24;
      const topY = Math.min(yA, yB) - 18;
      const gg = g.append("g");
      gg.append("path").attr("d", `M${x1},${yA}V${topY}H${x2}V${yB}`).attr("fill", "none").attr("stroke", col).attr("stroke-width", 1.5);
      gg.append("text")
        .attr("x", (x1 + x2) / 2)
        .attr("y", topY - 5)
        .attr("text-anchor", "middle")
        .attr("fill", col)
        .attr("font-size", 11.5)
        .attr("font-weight", 600)
        .text(txt);
      fadeIn(gg, T(620));
    };
    addBracket(0, 1, "+0.06 (marginal)", PAL.world);
    addBracket(2, 3, "+0.05 (marginal)", PAL.view);

    hover(
      bars,
      (d) =>
        `<b>${d.k.replace("\n", " ")} (No Depth)</b><br>Path Safety Score: <b>${d.v.toFixed(2)}</b>` +
        (d.delta ? `<br>Change: <b>${d.delta}</b>` : "") +
        `<br><span class="tip-m">Same Y-scale as RGB-D chart (Report Fig. 5)</span>`
    );
  };

  window.ProjectCharts = {
    init() {
      const nodes = Array.from(document.querySelectorAll("[data-chart]"));
      if (!nodes.length) return;
      nodes.forEach((el) => {
        const fn = charts[el.dataset.chart];
        if (fn && !el.dataset.drawn) {
          el.dataset.drawn = "1";
          fn(el);
        }
      });
    },
  };
})();
