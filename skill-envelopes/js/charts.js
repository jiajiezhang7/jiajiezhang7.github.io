/* ==========================================================================
   Interactive D3.js Charts for VLAs Execute, Code Recovers Project Page
   Slides-style scroll-triggered grow-out animations + zero-shift standby frame
   + instant full-state print fallback.
   ========================================================================== */
(function () {
  if (typeof d3 === "undefined") return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = d3.easeCubicOut;

  const PAL = {
    paper: "#FFFFFF",
    paper2: "#F2ECE6",
    ink: "#1B1E23",
    ink2: "#464B54",
    muted: "#6F747E",
    line: "#E5DFD6",
    line2: "#CFC7BC",
    good: "#527A2D",
    body: "#2F6DB3",
    world: "#C65633",
    view: "#7B60A8",
    warn: "#A86A12",
    crit: "#B8382A",
    fail: "#68645C",
    neutral: "#B7B1A4",
  };

  let tipEl;
  let activeHoverNode = null;

  function getTip() {
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.className = "chart-tip";
      document.body.appendChild(tipEl);
    }
    return tipEl;
  }

  function hideTip() {
    if (tipEl) tipEl.style.opacity = "0";
    if (activeHoverNode) {
      d3.select(activeHoverNode).style("filter", null);
      activeHoverNode = null;
    }
  }

  window.addEventListener("scroll", hideTip, { passive: true });
  window.addEventListener("resize", hideTip, { passive: true });
  window.addEventListener("blur", hideTip);
  document.addEventListener("pointerdown", hideTip, { passive: true });

  function hover(sel, htmlFn) {
    sel
      .style("cursor", "pointer")
      .on("mouseenter", function (ev, d) {
        if (activeHoverNode && activeHoverNode !== this) {
          d3.select(activeHoverNode).style("filter", null);
        }
        activeHoverNode = this;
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
        hideTip();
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

  function hbarPath(x, y, w, h, r) {
    if (w <= 0 || h <= 0) return `M${x},${y}Z`;
    const rr = Math.min(r, w / 2, h / 2);
    return `M${x},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x}Z`;
  }

  function gridX(g, x, h, ticks, fmt) {
    const ax = g.append("g").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(ticks).tickFormat(fmt).tickSize(-h).tickPadding(9));
    ax.select(".domain").remove();
    ax.selectAll(".tick line").attr("stroke", PAL.line).attr("stroke-width", 1);
    ax.selectAll("text").attr("fill", PAL.muted).attr("font-size", 11.5);
  }

  function gridY(g, y, w, ticks, fmt) {
    const ax = g.append("g").call(d3.axisLeft(y).ticks(ticks).tickFormat(fmt).tickSize(-w).tickPadding(8));
    ax.select(".domain").remove();
    ax.selectAll(".tick line").attr("stroke", PAL.line).attr("stroke-width", 1);
    ax.selectAll("text").attr("fill", PAL.muted).attr("font-size", 11.5);
  }

  /* Animation mode helpers:
     - "standby": draws axes/labels/grid with 0-height/width bars (reserves height, zero flash)
     - "animate": smooth Slides-style grow-out transitions from 0 -> final
     - "static":  instant 100% final state (reduced motion / beforeprint) */
  function growV(sel, mode, xFn, yFn, wFn, hBase, valFn, r, delayFn, durMs) {
    if (mode === "standby") {
      sel.attr("d", (d) => barPath(xFn(d), hBase, wFn(d), 0, r));
      return;
    }
    if (mode === "static") {
      sel.attr("d", (d) => {
        const top = yFn(valFn(d));
        return barPath(xFn(d), top, wFn(d), hBase - top, r);
      });
      return;
    }
    sel
      .attr("d", (d) => barPath(xFn(d), hBase, wFn(d), 0, r))
      .transition()
      .delay(delayFn || ((d, i) => 90 + i * 110))
      .duration(durMs || 760)
      .ease(EASE)
      .attrTween("d", (d) => (t) => {
        const top = yFn(valFn(d) * t);
        return barPath(xFn(d), top, wFn(d), hBase - top, r);
      });
  }

  function growH(sel, mode, xScale, yScale, valFn, delayFn, durMs, r) {
    const rad = r || 4;
    if (mode === "standby") {
      sel.attr("d", (d) => hbarPath(0, yScale(d.k), 0, yScale.bandwidth(), rad));
      return;
    }
    if (mode === "static") {
      sel.attr("d", (d) => hbarPath(0, yScale(d.k), xScale(valFn(d)), yScale.bandwidth(), rad));
      return;
    }
    sel
      .attr("d", (d) => hbarPath(0, yScale(d.k), 0, yScale.bandwidth(), rad))
      .transition()
      .delay(delayFn || ((d, i) => 100 + i * 90))
      .duration(durMs || 780)
      .ease(EASE)
      .attrTween("d", (d) => (t) => hbarPath(0, yScale(d.k), xScale(valFn(d) * t), yScale.bandwidth(), rad));
  }

  function reveal(sel, mode, delayFn, durMs) {
    if (mode === "standby") {
      sel.style("opacity", 0);
      return;
    }
    if (mode === "static") {
      sel.style("opacity", 1);
      return;
    }
    sel
      .style("opacity", 0)
      .transition()
      .delay(delayFn || 560)
      .duration(durMs || 420)
      .style("opacity", 1);
  }

  const charts = {};

  /* ---------- 0a. Motivation: Combinatorial Explosion Interactive Slider ---------- */
  charts.combo = function (el, mode) {
    const nIn = el.querySelector("#combo-n");
    const lIn = el.querySelector("#combo-l");
    const out = el.querySelector(".combo-out");
    if (!nIn || !lIn || !out) return;

    function fmtBig(v) {
      if (v >= 1e12) return (v / 1e12).toFixed(1).replace(/\.0$/, "") + "T";
      if (v >= 1e9) return (v / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
      if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
      return d3.format(",")(v);
    }

    function draw(drawMode, durOverride) {
      const N = +nIn.value;
      const L = Math.min(+lIn.value, N);
      el.querySelector("#combo-n-v").textContent = N;
      el.querySelector("#combo-l-v").textContent = L;
      let tasks = 1;
      for (let i = 0; i < L; i++) tasks *= N - i;
      out.querySelector(".combo-task").textContent = fmtBig(tasks);
      out.querySelector(".combo-skill").textContent = N;

      const W = 500,
        H = 104;
      const svg = svgIn(out.querySelector(".combo-bar"), W, H);
      const x = d3
        .scaleLog()
        .domain([1, 1e12])
        .range([0, W - 12]);
      const rows = [
        { k: "End-to-end sequences to demonstrate: P(n, L)", v: tasks, col: PAL.world },
        { k: "Atomic skills to compose: O(n)", v: N, col: PAL.good },
      ];
      rows.forEach((r, i) => {
        const yy = 19 + i * 42;
        svg
          .append("text")
          .attr("x", 0)
          .attr("y", yy - 6)
          .attr("fill", PAL.ink2)
          .attr("font-size", 12)
          .text(r.k);
        const targetW = Math.max(4, x(Math.max(1, r.v)));
        const bar = svg.append("path").attr("fill", r.col);
        if (drawMode === "standby") {
          bar.attr("d", hbarPath(0, yy, 0, 16, 4));
        } else if (drawMode === "static") {
          bar.attr("d", hbarPath(0, yy, targetW, 16, 4));
        } else {
          bar
            .attr("d", hbarPath(0, yy, 0, 16, 4))
            .transition()
            .delay(durOverride ? 0 : 90 + i * 140)
            .duration(durOverride || 780)
            .ease(EASE)
            .attrTween("d", () => (t) => hbarPath(0, yy, Math.max(3, targetW * t), 16, 4));
        }
      });
      const ax = svg
        .append("g")
        .attr("transform", `translate(0,${H - 16})`)
        .call(
          d3
            .axisBottom(x)
            .tickValues([1, 1e3, 1e6, 1e9, 1e12])
            .tickFormat((d) => ({ 1: "1", 1e3: "1K", 1e6: "1M", 1e9: "1B", 1e12: "1T" })[d])
            .tickSize(3)
        );
      ax.select(".domain").attr("stroke", PAL.line);
      ax.selectAll("line").attr("stroke", PAL.line2);
      ax.selectAll("text").attr("fill", PAL.muted).attr("font-size", 11);
    }

    if (!el._comboBound) {
      el._comboBound = true;
      nIn.addEventListener("input", () => draw(reduce ? "static" : "animate", 260));
      lIn.addEventListener("input", () => draw(reduce ? "static" : "animate", 260));
    }
    draw(mode);
  };

  /* ---------- 0b. Motivation: RoboCombine Seen vs Novel Combinations ---------- */
  charts.e2e = function (el, mode) {
    const W = 440,
      H = 228,
      m = { l: 42, r: 12, t: 32, b: 40 };
    const rows = [
      { k: "Seen Combinations", v: 40.0, col: PAL.neutral },
      { k: "Novel Combinations", v: 7.7, col: PAL.world },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.46);
    const y = d3.scaleLinear().domain([0, 50]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d + "%");

    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growV(
      b,
      mode,
      (d) => x(d.k),
      y,
      () => x.bandwidth(),
      h,
      (d) => d.v,
      4,
      (d, i) => 140 + i * 210,
      800
    );

    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 9)
      .attr("text-anchor", "middle")
      .attr("fill", (d) => (d.col === PAL.world ? PAL.world : PAL.ink))
      .attr("font-size", 20)
      .attr("font-weight", 700)
      .text((d) => d.v.toFixed(1) + "%");
    reveal(v, mode, (d, i) => 680 + i * 210);

    g.selectAll(".k")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", h + 24)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.ink2)
      .attr("font-size", 12.5)
      .attr("font-weight", 600)
      .text((d) => d.k);

    hover(
      b,
      (d) =>
        `<b>${d.k}</b>: <b>${d.v.toFixed(
          1
        )}%</b><br><span class="tip-m">End-to-end long-horizon imitation baseline (RoboCombine, arXiv 2610.15425)</span>`
    );
  };

  /* ---------- 0c. Motivation: Single-Seam Gap (98.0 -> 14.2 -> 82.8%) ---------- */
  charts.gap = function (el, mode) {
    const W = 460,
      H = 296,
      m = { l: 38, r: 12, t: 44, b: 44 };
    const rows = [
      { k: "Solo Skill", v: 98.0, col: PAL.good, tip: "Atomic in-distribution baseline: 98.0% (LIBERO-Goal, π₀.₅)" },
      { k: "Direct Chain", v: 14.2, col: PAL.fail, tip: "Switch instruction directly after predecessor: 14.2% (640 handoffs)" },
      { k: "Re-homed", v: 82.8, col: PAL.body, tip: "Standard arm re-homing restores pose: 82.8%, still leaving a 15.2-pt gap" },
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
    const y = d3.scaleLinear().domain([0, 105]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d + "%");

    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growV(
      b,
      mode,
      (d) => x(d.k),
      y,
      () => x.bandwidth(),
      h,
      (d) => d.v,
      5,
      (d, i) => 110 + i * 160,
      740
    );

    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 8)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.ink)
      .attr("font-size", 18)
      .attr("font-weight", 700)
      .text((d) => d.v.toFixed(1) + "%");
    reveal(v, mode, (d, i) => 520 + i * 160);

    g.selectAll(".k")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", h + 24)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.ink2)
      .attr("font-size", 12.5)
      .attr("font-weight", 600)
      .text((d) => d.k);

    const xR = x("Re-homed") + x.bandwidth() / 2;
    const ann = g.append("g");
    ann
      .append("line")
      .attr("x1", x("Solo Skill") + x.bandwidth())
      .attr("x2", x("Re-homed") + x.bandwidth())
      .attr("y1", y(98.0))
      .attr("y2", y(98.0))
      .attr("stroke", PAL.world)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "4 4");
    ann
      .append("text")
      .attr("x", xR)
      .attr("y", y(98.0) - 9)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.world)
      .attr("font-size", 12)
      .attr("font-weight", 700)
      .text("−15.2 pts residual gap");
    reveal(ann, mode, 920);

    hover(b, (d) => `<b>${d.k}</b>: <b>${d.v.toFixed(1)}%</b><br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- 0d. Motivation: 1–5 Step Compounding Decay Curve ---------- */
  charts.compound = function (el, mode) {
    const W = 540,
      H = 296,
      m = { l: 44, r: 168, t: 18, b: 42 };
    const ser = [
      { k: "Ideal (solo every step)", s: 0.98, col: PAL.muted, dash: "5 5" },
      { k: "Re-home + World Reset", s: 0.928, col: PAL.good },
      { k: "Re-home only (82.8%)", s: 0.828, col: PAL.body, emph: true },
      { k: "Direct chain (14.2%)", s: 0.142, col: PAL.fail },
    ];
    const Ls = d3.range(1, 6);
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3.scaleLinear().domain([1, 5]).range([0, w]);
    const y = d3.scaleLinear().domain([0, 1]).range([h, 0]);
    gridY(g, y, w, 5, d3.format(".0%"));

    const ax = g
      .append("g")
      .attr("transform", `translate(0,${h})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat((d) => (d === 1 ? "1 step" : `${d} steps`))
          .tickSize(0)
          .tickPadding(12)
      );
    ax.select(".domain").attr("stroke", PAL.line2);
    ax.selectAll("text").attr("fill", PAL.muted).attr("font-size", 11.5);

    const line = d3
      .line()
      .x((d) => x(d.L))
      .y((d) => y(d.v))
      .curve(d3.curveMonotoneX);
    const ends = [];

    ser.forEach((s, si) => {
      const pts = Ls.map((L) => ({ L, v: 0.98 * Math.pow(s.s, L - 1), s }));
      const p = g
        .append("path")
        .datum(pts)
        .attr("fill", "none")
        .attr("stroke", s.col)
        .attr("stroke-width", s.emph ? 2.8 : 2.1)
        .attr("d", line);
      if (s.dash) {
        p.attr("stroke-dasharray", s.dash);
        reveal(p, mode, 160, 500);
      } else {
        const len = p.node().getTotalLength();
        if (mode === "standby") {
          p.attr("stroke-dasharray", len).attr("stroke-dashoffset", len);
        } else if (mode === "animate") {
          p.attr("stroke-dasharray", len)
            .attr("stroke-dashoffset", len)
            .transition()
            .delay(180 + si * 170)
            .duration(920)
            .ease(EASE)
            .attr("stroke-dashoffset", 0);
        }
      }
      const dots = g
        .selectAll(null)
        .data(pts)
        .enter()
        .append("circle")
        .attr("cx", (d) => x(d.L))
        .attr("cy", (d) => y(d.v))
        .attr("r", s.emph ? 4.8 : 4)
        .attr("fill", s.col)
        .attr("stroke", PAL.paper)
        .attr("stroke-width", 1.8);
      reveal(dots, mode, 680 + si * 170);
      hover(
        dots,
        (d) =>
          `<b>${d.s.k}</b><br>${d.L}-step compounded chain: <b>${(d.v * 100).toFixed(1)}%</b><br><span class="tip-m">Per-seam rate: ${(
            d.s.s * 100
          ).toFixed(1)}% (0.98 × p<sup>L−1</sup>)</span>`
      );
      ends.push({ s, v: pts[pts.length - 1].v, y: y(pts[pts.length - 1].v) });
    });

    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 20);
    const lab = g
      .selectAll(".end")
      .data(ends)
      .enter()
      .append("text")
      .attr("x", w + 10)
      .attr("y", (d) => d.y)
      .attr("dy", "0.35em")
      .attr("fill", (d) => (d.s.emph ? PAL.body : PAL.ink2))
      .attr("font-size", 11.8)
      .attr("font-weight", (d) => (d.s.emph ? 700 : 500))
      .text((d) => `${d.s.k.split(" (")[0]} · ${(d.v * 100).toFixed(0)}%`);
    reveal(lab, mode, 1120);
  };

  /* ---------- 1. Causal Disentanglement Bars ---------- */
  charts.causal = function (el, mode) {
    const W = 540,
      H = 328,
      m = { l: 42, r: 12, t: 84, b: 40 };
    const rows = [
      { k: "Solo\nSkill", v: 98.0, col: PAL.good },
      { k: "Direct\nChain", v: 14.2, col: PAL.fail },
      { k: "Home\n(Body)", v: 82.8, col: PAL.body },
      { k: "View\nReset", v: 84.5, col: PAL.view },
      { k: "World\nReset", v: 92.8, col: PAL.world },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.28);
    const y = d3.scaleLinear().domain([0, 105]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d + "%");

    const bars = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growV(
      bars,
      mode,
      (d) => x(d.k),
      y,
      () => x.bandwidth(),
      h,
      (d) => d.v,
      4,
      (d, i) => 100 + i * 110,
      740
    );

    const vals = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 7)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.ink)
      .attr("font-size", 14.5)
      .attr("font-weight", 700)
      .text((d) => d.v.toFixed(1) + "%");
    reveal(vals, mode, (d, i) => 520 + i * 110);

    rows.forEach((r) => {
      r.k.split("\n").forEach((line, li) => {
        g.append("text")
          .attr("x", x(r.k) + x.bandwidth() / 2)
          .attr("y", h + 18 + li * 14)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? PAL.ink : PAL.muted)
          .attr("font-size", li === 0 ? 12.2 : 11)
          .attr("font-weight", li === 0 ? 600 : 400)
          .text(line);
      });
    });

    const addBr = (a, b, txt, col, topY, del) => {
      const ra = rows[a],
        rb = rows[b];
      const x1 = x(ra.k) + x.bandwidth() / 2,
        x2 = x(rb.k) + x.bandwidth() / 2;
      const yA = y(ra.v) - 24,
        yB = y(rb.v) - 24;
      const gg = g.append("g");
      gg.append("path").attr("d", `M${x1},${yA}V${topY}H${x2}V${yB}`).attr("fill", "none").attr("stroke", col).attr("stroke-width", 1.5);
      gg.append("text")
        .attr("x", (x1 + x2) / 2)
        .attr("y", topY - 5)
        .attr("text-anchor", "middle")
        .attr("fill", col)
        .attr("font-size", 11.8)
        .attr("font-weight", 700)
        .text(txt);
      reveal(gg, mode, del);
    };
    addBr(1, 2, "Body +68.6", PAL.body, -14, 780);
    addBr(2, 3, "View +1.7 (n.s.)", PAL.view, -40, 920);
    addBr(2, 4, "World +10.0", PAL.world, -66, 1060);

    hover(
      bars,
      (d) =>
        `<b>${d.k.replace("\n", " ")}</b>: <b>${d.v.toFixed(
          1
        )}%</b><br><span class="tip-m">LIBERO-Goal · Frozen π₀.₅ · 64 ordered pairs × 10 matched handoff states (640 states)</span>`
    );
  };

  /* ---------- 2. Policy Specificity: Sorted 9-Skill Impact Chart ---------- */
  charts.drawer_split = function (el, mode) {
    const W = 560,
      H = 342,
      m = { l: 140, r: 86, t: 32, b: 30 };
    const rows = [
      { k: "Push plate to stove", home: 0, world: 10, grp: "bad", star: true },
      { k: "Bowl in top drawer", home: 0, world: 10, grp: "bad" },
      { k: "Bowl on cabinet", home: 1, world: 9, grp: "bad" },
      { k: "Bowl on plate", home: 3, world: 10, grp: "bad" },
      { k: "Cheese in bowl", home: 4, world: 10, grp: "bad" },
      { k: "Bottle on cabinet", home: 7, world: 10, grp: "mid" },
      { k: "Bowl on stove", home: 9, world: 10, grp: "ok" },
      { k: "Bottle on rack", home: 9, world: 10, grp: "ok" },
      { k: "Turn on stove", home: 10, world: 10, grp: "ok", star: true },
    ];
    const colOf = (d) => (d.grp === "bad" ? PAL.world : d.grp === "mid" ? PAL.warn : PAL.good);
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3.scaleLinear().domain([0, 10]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, h])
      .padding(0.26);

    const lg = svg.append("g").attr("transform", `translate(${m.l},12)`);
    lg.append("rect").attr("x", 0).attr("y", -5).attr("width", 12).attr("height", 9).attr("rx", 2).attr("fill", PAL.world);
    lg.append("text").attr("x", 16).attr("y", 0).attr("dy", "0.35em").attr("fill", PAL.ink2).attr("font-size", 11.2).text("Drawer open (solid)");
    lg.append("rect")
      .attr("x", 136)
      .attr("y", -5)
      .attr("width", 12)
      .attr("height", 9)
      .attr("rx", 2)
      .attr("fill", PAL.paper2)
      .attr("stroke", PAL.ink2)
      .attr("stroke-dasharray", "3 2");
    lg.append("text").attr("x", 152).attr("y", 0).attr("dy", "0.35em").attr("fill", PAL.ink2).attr("font-size", 11.2).text("Drawer closed (9–10/10)");

    gridX(g, x, h, 5, (d) => d * 10 + "%");

    [4, 5].forEach((idx) => {
      const yy = y(rows[idx].k) + y.bandwidth() + (y.step() - y.bandwidth()) / 2;
      g.append("line")
        .attr("x1", -m.l + 8)
        .attr("x2", w + 76)
        .attr("y1", yy)
        .attr("y2", yy)
        .attr("stroke", PAL.line2)
        .attr("stroke-dasharray", "4 4");
    });

    g.selectAll(".gw")
      .data(rows)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d) => y(d.k))
      .attr("height", y.bandwidth())
      .attr("width", (d) => x(d.world))
      .attr("rx", 3.5)
      .attr("fill", (d) => (d.grp === "ok" ? "none" : PAL.paper2))
      .attr("stroke", (d) => (d.grp === "ok" ? "none" : PAL.line2))
      .attr("stroke-dasharray", "4 3");

    const bars = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => colOf(d));
    if (mode === "standby") {
      bars.attr("d", (d) => hbarPath(0, y(d.k), 0, y.bandwidth(), 3.5));
    } else if (mode === "static") {
      bars.attr("d", (d) => hbarPath(0, y(d.k), Math.max(x(d.home), d.home === 0 ? 4 : 0), y.bandwidth(), 3.5));
    } else {
      bars
        .attr("d", (d) => hbarPath(0, y(d.k), 0, y.bandwidth(), 3.5))
        .transition()
        .delay((d, i) => 90 + i * 60)
        .duration(700)
        .ease(EASE)
        .attrTween("d", (d) => (t) => hbarPath(0, y(d.k), Math.max(x(d.home) * t, d.home === 0 ? 4 * t : 0), y.bandwidth(), 3.5));
    }

    g.selectAll(".lbl")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -10)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.star ? colOf(d) : PAL.ink))
      .attr("font-weight", (d) => (d.star ? 700 : 400))
      .attr("font-size", 12)
      .text((d) => d.k);

    const vt = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => (d.home >= 8 ? x(d.home) - 7 : Math.max(x(d.home) + 8, 12)))
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", (d) => (d.home >= 8 ? "end" : "start"))
      .attr("fill", (d) => (d.home >= 8 ? "#fff" : colOf(d)))
      .attr("font-weight", 700)
      .attr("font-size", 11.5)
      .text((d) => (d.grp === "ok" ? `${d.home}/10` : `${d.home}/10 → ${d.world}/10`));
    reveal(vt, mode, (d, i) => 480 + i * 60);

    [
      { a: 0, b: 4, txt: "5 Broken", sub: "0–4/10", col: PAL.world },
      { a: 5, b: 5, txt: "1 Mild", sub: "7/10", col: PAL.warn },
      { a: 6, b: 8, txt: "3 Spared", sub: "9–10/10", col: PAL.good },
    ].forEach((br) => {
      const y1 = y(rows[br.a].k) + 2,
        y2 = y(rows[br.b].k) + y.bandwidth() - 2,
        ym = (y1 + y2) / 2,
        bx = w + 10;
      if (br.a !== br.b) {
        g.append("path")
          .attr("d", `M${bx},${y1}H${bx + 6}V${y2}H${bx}`)
          .attr("fill", "none")
          .attr("stroke", br.col)
          .attr("stroke-width", 1.6);
      } else {
        g.append("line")
          .attr("x1", bx)
          .attr("x2", bx + 6)
          .attr("y1", ym)
          .attr("y2", ym)
          .attr("stroke", br.col)
          .attr("stroke-width", 1.6);
      }
      g.append("text")
        .attr("x", bx + 11)
        .attr("y", ym - 4)
        .attr("dy", "0.35em")
        .attr("fill", br.col)
        .attr("font-weight", 700)
        .attr("font-size", 12)
        .text(br.txt);
      g.append("text")
        .attr("x", bx + 11)
        .attr("y", ym + 10)
        .attr("dy", "0.35em")
        .attr("fill", PAL.muted)
        .attr("font-size", 10.5)
        .text(br.sub);
    });

    const hits = g
      .selectAll(".hit")
      .data(rows)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d) => y(d.k))
      .attr("width", w)
      .attr("height", y.bandwidth())
      .attr("fill", "transparent");
    hover(
      hits,
      (d) => `<b>Open middle drawer → ${d.k}</b><br>Drawer open (re-homed): <b>${d.home}/10</b><br>Drawer closed (World Reset): <b>${d.world}/10</b>`
    );
  };

  /* ---------- 3. Detection & Cross-Category Generalization ---------- */
  charts.rq1_full = function (el, mode) {
    const W = 720,
      H = 344,
      m = { l: 215, r: 64, t: 54, b: 42 };
    const rows = [
      {
        k: "Collision Detection (Sim)",
        sub: "Direct 3D overlap · 0 training samples",
        v: 0.946,
        col: PAL.body,
        tip: "<b>0-Parameter 3D Overlap (Sim State)</b><br>AUROC 0.946 [0.919, 0.972] · zero failure training",
      },
      {
        k: "Collision Detection (RGB-D)",
        sub: "Single-view depth · 140/140 exact",
        v: 0.944,
        col: PAL.good,
        tip: "<b>0-Parameter 3D Overlap (Single-View RGB-D)</b><br>AUROC 0.944 [0.915, 0.970] · 426 ms median, detector-free",
      },
      {
        k: "Unseen Predecessor Split",
        sub: "Leave-one-predecessor-out (640 states)",
        v: 0.864,
        base: 0.605,
        col: PAL.world,
        tip: "<b>Readiness Model · Unseen Predecessor</b><br>Ours 0.864 vs. Lookup baseline 0.605 (+0.259); removing 3D geometry drops to 0.499",
      },
      {
        k: "Single → Multi-Obstacle",
        sub: "Fit on 1 residue, test on multiple",
        v: 0.971,
        base: 0.79,
        col: PAL.world,
        tip: "<b>Single-Residue → Multi-Residue</b><br>Ours 0.971 vs. Lookup baseline 0.790 (+0.181)",
      },
      {
        k: "Zero-Drawer → Drawer",
        sub: "Fit on tabletop items only, test drawers",
        v: 0.912,
        base: 0.681,
        col: PAL.world,
        tip: "<b>Cross-Category Zero-Drawer Transfer</b><br>Zero drawer examples in training; reaches 0.912 vs. Lookup 0.681 (+0.231)",
      },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3.scaleLinear().domain([0.45, 1.0]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, h])
      .padding(0.3);
    const bh = y.bandwidth();
    gridX(g, x, h, 5, d3.format(".1f"));

    g.append("line")
      .attr("x1", x(0.5))
      .attr("x2", x(0.5))
      .attr("y1", -8)
      .attr("y2", h)
      .attr("stroke", PAL.crit)
      .attr("stroke-width", 1.2)
      .attr("stroke-dasharray", "3 3");
    g.append("text")
      .attr("x", x(0.5) + 4)
      .attr("y", -10)
      .attr("fill", PAL.crit)
      .attr("font-size", 11.2)
      .text("0.50 = Chance (No-Geometry ablation: 0.499)");

    const yDiv = (y(rows[1].k) + bh + y(rows[2].k)) / 2;
    g.append("line")
      .attr("x1", -m.l + 8)
      .attr("x2", w + 46)
      .attr("y1", yDiv)
      .attr("y2", yDiv)
      .attr("stroke", PAL.line2)
      .attr("stroke-dasharray", "4 4");

    const lg = svg.append("g").attr("transform", `translate(${m.l},14)`);
    [
      [PAL.body, "0-Param · Sim", 0],
      [PAL.good, "0-Param · RGB-D", 114],
      [PAL.world, "5-Param Readiness", 244],
    ].forEach(([col, t, lx]) => {
      lg.append("rect").attr("x", lx).attr("y", -5).attr("width", 12).attr("height", 10).attr("rx", 2.5).attr("fill", col);
      lg.append("text")
        .attr("x", lx + 16)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", PAL.ink2)
        .attr("font-size", 11.8)
        .text(t);
    });
    lg.append("circle").attr("cx", 392).attr("cy", 0).attr("r", 5).attr("fill", PAL.neutral);
    lg.append("text").attr("x", 402).attr("y", 0).attr("dy", "0.35em").attr("fill", PAL.ink2).attr("font-size", 11.8).text("Lookup");

    const lab = g
      .selectAll(".l")
      .data(rows)
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(-12,${y(d.k) + bh / 2})`);
    lab
      .append("text")
      .attr("y", -4)
      .attr("text-anchor", "end")
      .attr("fill", PAL.ink)
      .attr("font-size", 13.2)
      .attr("font-weight", 600)
      .text((d) => d.k);
    lab
      .append("text")
      .attr("y", 11)
      .attr("text-anchor", "end")
      .attr("fill", PAL.muted)
      .attr("font-size", 10.6)
      .text((d) => d.sub);

    const rg = g
      .selectAll(".r")
      .data(rows)
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(0,${y(d.k)})`);
    rg.append("rect")
      .attr("x", -m.l)
      .attr("y", -6)
      .attr("width", m.l + w + m.r)
      .attr("height", bh + 12)
      .attr("fill", "transparent");
    const b = rg.append("path").attr("fill", (d) => d.col);
    if (mode === "standby") {
      b.attr("d", hbarPath(0, 0, 0, bh, 4));
    } else if (mode === "static") {
      b.attr("d", (d) => hbarPath(0, 0, x(d.v), bh, 4));
    } else {
      b.attr("d", hbarPath(0, 0, 0, bh, 4))
        .transition()
        .delay((d, i) => 120 + i * 115)
        .duration(780)
        .ease(EASE)
        .attrTween("d", (d) => (t) => hbarPath(0, 0, x(0.45 + (d.v - 0.45) * t), bh, 4));
    }

    const dots = rg.filter((d) => d.base != null).append("g");
    dots
      .append("circle")
      .attr("cx", (d) => x(d.base))
      .attr("cy", bh / 2)
      .attr("r", 6)
      .attr("fill", PAL.neutral)
      .attr("stroke", PAL.paper)
      .attr("stroke-width", 2);
    dots
      .append("text")
      .attr("x", (d) => x(d.base) - 10)
      .attr("y", bh / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", "#fff")
      .attr("font-size", 11.2)
      .attr("font-weight", 600)
      .text((d) => d.base.toFixed(2));
    reveal(dots, mode, 820);

    const vals = rg
      .append("text")
      .attr("x", (d) => x(d.v) + 8)
      .attr("y", bh / 2)
      .attr("dy", "0.35em")
      .attr("fill", PAL.ink)
      .attr("font-size", 15)
      .attr("font-weight", 700)
      .text((d) => d.v.toFixed(3));
    reveal(vals, mode, (d, i) => 560 + i * 100);

    g.append("text")
      .attr("x", w / 2)
      .attr("y", h + 34)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.muted)
      .attr("font-size", 11.8)
      .text("AUROC (higher is better)");
    hover(rg, (d) => d.tip);
  };

  /* ---------- 4. Frontier VLMs vs 3D Skill Envelope ---------- */
  charts.rq2_vlm = function (el, mode) {
    const W = 550,
      H = 342,
      m = { l: 44, r: 56, t: 50, b: 52 };
    const groups = [
      {
        g: "Global Readiness\nWill skill succeed?",
        vals: [
          { k: "Skill Envelope", v: 0.902, col: PAL.good },
          { k: "Qwen4-Max", v: 0.793, col: PAL.view },
          { k: "Qwen3.8-27B", v: 0.724, col: PAL.neutral },
          { k: "GLM-5.3-Flash", v: 0.701, col: PAL.line2 },
        ],
      },
      {
        g: "Same-Scene Ranking\nWhich skill hits?",
        vals: [
          { k: "Skill Envelope", v: 0.834, col: PAL.good },
          { k: "Qwen4-Max", v: 0.666, col: PAL.view },
          { k: "Qwen3.8-27B", v: 0.606, col: PAL.neutral },
          { k: "GLM-5.3-Flash", v: 0.56, col: PAL.line2 },
        ],
      },
      {
        g: "Collision Alert\nContact prediction",
        vals: [
          { k: "Skill Envelope", v: 0.961, col: PAL.good },
          { k: "Qwen4-Max", v: 0.866, col: PAL.view },
          { k: "Qwen3.8-27B", v: 0.802, col: PAL.neutral },
          { k: "GLM-5.3-Flash", v: 0.814, col: PAL.line2 },
        ],
      },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x0 = d3
      .scaleBand()
      .domain(groups.map((d) => d.g))
      .range([0, w])
      .padding(0.18);
    const y = d3.scaleLinear().domain([0.4, 1.02]).range([h, 0]);
    gridY(g, y, w, 6, d3.format(".1f"));

    g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(0.5)).attr("y2", y(0.5)).attr("stroke", PAL.crit).attr("stroke-dasharray", "3 3");
    g.append("text")
      .attr("x", w + 5)
      .attr("y", y(0.5))
      .attr("dy", "0.35em")
      .attr("fill", PAL.crit)
      .attr("font-size", 10.8)
      .text("0.50 rand");

    const leg = [
      ["Skill Envelope", PAL.good],
      ["Qwen4-Max", PAL.view],
      ["Qwen3.8-27B", PAL.neutral],
      ["GLM-5.3-Flash", PAL.line2],
    ];
    const lg = svg.append("g").attr("transform", `translate(${m.l},16)`);
    leg.forEach(([t, col], i) => {
      lg.append("rect")
        .attr("x", i * 122)
        .attr("y", -5)
        .attr("width", 11)
        .attr("height", 10)
        .attr("rx", 2.5)
        .attr("fill", col);
      lg.append("text")
        .attr("x", i * 122 + 15)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", PAL.ink2)
        .attr("font-size", 11.4)
        .text(t);
    });

    groups.forEach((grp, gi) => {
      const x1 = d3
        .scaleBand()
        .domain(grp.vals.map((d) => d.k))
        .range([0, x0.bandwidth()])
        .padding(0.14);
      const gg = g.append("g").attr("transform", `translate(${x0(grp.g)},0)`);
      const b = gg
        .selectAll("path")
        .data(grp.vals)
        .enter()
        .append("path")
        .attr("fill", (d) => d.col);
      if (mode === "standby") {
        b.attr("d", (d) => barPath(x1(d.k), h, x1.bandwidth(), 0, 3.5));
      } else if (mode === "static") {
        b.attr("d", (d) => barPath(x1(d.k), y(d.v), x1.bandwidth(), h - y(d.v), 3.5));
      } else {
        b.attr("d", (d) => barPath(x1(d.k), h, x1.bandwidth(), 0, 3.5))
          .transition()
          .delay((d, i) => 120 + gi * 150 + i * 70)
          .duration(760)
          .ease(EASE)
          .attrTween("d", (d) => (t) => barPath(x1(d.k), y(0.4 + (d.v - 0.4) * t), x1.bandwidth(), h - y(0.4 + (d.v - 0.4) * t), 3.5));
      }

      const vt = gg
        .selectAll("text")
        .data(grp.vals)
        .enter()
        .append("text")
        .attr("x", (d) => x1(d.k) + x1.bandwidth() / 2)
        .attr("y", (d) => y(d.v) - 6)
        .attr("text-anchor", "middle")
        .attr("fill", (d) => (d.col === PAL.good ? PAL.good : PAL.ink2))
        .attr("font-size", 10.6)
        .attr("font-weight", (d) => (d.col === PAL.good ? 700 : 400))
        .text((d) => d.v.toFixed(2));
      reveal(vt, mode, 740 + gi * 150);
      hover(
        b,
        (d) =>
          `<b>${grp.g.replace("\n", " · ")}</b><br>${d.k}: AUROC = <b>${d.v.toFixed(
            3
          )}</b><br><span class="tip-m">429 matched held-out handoffs (image + text visual evaluation; text-only GLM within-scene = 0.500)</span>`
      );

      grp.g.split("\n").forEach((line, li) => {
        g.append("text")
          .attr("x", x0(grp.g) + x0.bandwidth() / 2)
          .attr("y", h + 19 + li * 15)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? PAL.ink : PAL.muted)
          .attr("font-weight", li === 0 ? 600 : 400)
          .attr("font-size", li === 0 ? 12 : 10.8)
          .text(line);
      });
    });
  };

  /* ---------- 5. 9-Successor Diagnostic Matrix (Dual-Zone + FP Callout) ---------- */
  charts.rq2_matrix = function (el, mode) {
    const W = 550,
      H = 348,
      m = { l: 108, r: 12, t: 36, b: 78 };
    const rows = [
      { k: "Top drawer", home: 0, ov: 74.5, hit: 10, qwen: 7, safe: false },
      { k: "Push plate", home: 0, ov: 417.5, hit: 10, qwen: 7, safe: false },
      { k: "Bowl cabinet", home: 1, ov: 167.1, hit: 10, qwen: 7, safe: false },
      { k: "Bowl on plate", home: 3, ov: 499.0, hit: 10, qwen: 7, safe: false },
      { k: "Cheese bowl", home: 4, ov: 199.0, hit: 10, qwen: 7, safe: false },
      { k: "Bowl stove", home: 9, ov: 121.6, hit: 10, qwen: 7, safe: false },
      { k: "Bottle cab.", home: 7, ov: 5.7, hit: 0, qwen: 7, safe: true },
      { k: "Bottle rack", home: 9, ov: 5.1, hit: 1, qwen: 7, safe: true },
      { k: "Turn on stove", home: 10, ov: 0.0, hit: 0, qwen: 6, safe: true },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.16);
    const bw = x.bandwidth();

    const xSplit = (x(rows[5].k) + bw + x(rows[6].k)) / 2;
    g.append("rect")
      .attr("x", 0)
      .attr("y", -26)
      .attr("width", xSplit - 3)
      .attr("height", 264)
      .attr("rx", 8)
      .attr("fill", PAL.world)
      .attr("fill-opacity", 0.045);
    g.append("rect")
      .attr("x", xSplit + 3)
      .attr("y", -26)
      .attr("width", w - xSplit - 3)
      .attr("height", 264)
      .attr("rx", 8)
      .attr("fill", PAL.good)
      .attr("fill-opacity", 0.065);
    g.append("line")
      .attr("x1", xSplit)
      .attr("x2", xSplit)
      .attr("y1", -26)
      .attr("y2", 238)
      .attr("stroke", PAL.line2)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "4 3");

    g.append("text")
      .attr("x", xSplit / 2)
      .attr("y", -10)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.world)
      .attr("font-size", 11.8)
      .attr("font-weight", 700)
      .text("Physically collides (10/10)");
    g.append("text")
      .attr("x", (xSplit + w) / 2)
      .attr("y", -10)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.good)
      .attr("font-size", 11.8)
      .attr("font-weight", 700)
      .text("Clear (0–1/10)");

    const yS = d3.scaleLinear().domain([0, 10]).range([72, 10]);
    g.append("text")
      .attr("x", -10)
      .attr("y", 40)
      .attr("text-anchor", "end")
      .attr("fill", PAL.ink)
      .attr("font-size", 12)
      .attr("font-weight", 600)
      .text("Re-homed");
    g.append("text").attr("x", -10).attr("y", 55).attr("text-anchor", "end").attr("fill", PAL.muted).attr("font-size", 10.5).text("success (/10)");
    const b1 = g
      .selectAll(".bs")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => (d.home <= 4 ? PAL.world : PAL.good));
    growV(
      b1,
      mode,
      (d) => x(d.k),
      yS,
      () => bw,
      72,
      (d) => Math.max(d.home, 0.4),
      3,
      (d, i) => 80 + i * 45,
      660
    );
    const ts = g
      .selectAll(".ts")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + bw / 2)
      .attr("y", (d) => yS(Math.max(d.home, 0.4)) - 4)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.ink2)
      .attr("font-size", 11)
      .text((d) => d.home);
    reveal(ts, mode, (d, i) => 440 + i * 45);

    const yO = d3.scaleSqrt().domain([0, 520]).range([152, 90]);
    g.append("text")
      .attr("x", -10)
      .attr("y", 119)
      .attr("text-anchor", "end")
      .attr("fill", PAL.good)
      .attr("font-size", 12)
      .attr("font-weight", 700)
      .text("3D Overlap");
    g.append("text").attr("x", -10).attr("y", 134).attr("text-anchor", "end").attr("fill", PAL.muted).attr("font-size", 10.5).text("cm³ (Ours ✓)");
    const b2 = g
      .selectAll(".bo")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => (d.safe ? PAL.good : PAL.world));
    growV(
      b2,
      mode,
      (d) => x(d.k),
      yO,
      () => bw,
      152,
      (d) => Math.max(d.ov, 4),
      3,
      (d, i) => 220 + i * 45,
      680
    );
    const to = g
      .selectAll(".to")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + bw / 2)
      .attr("y", (d) => yO(Math.max(d.ov, 4)) - 4)
      .attr("text-anchor", "middle")
      .attr("fill", (d) => (d.safe ? PAL.good : PAL.world))
      .attr("font-size", 10.6)
      .attr("font-weight", 600)
      .text((d) => (d.ov >= 10 ? Math.round(d.ov) : d.ov.toFixed(0)));
    reveal(to, mode, (d, i) => 580 + i * 45);

    const rxMid = (xSplit + 3 + w) / 2;
    const okPill = g.append("g");
    okPill
      .append("rect")
      .attr("x", xSplit + 7)
      .attr("y", 93)
      .attr("width", w - xSplit - 12)
      .attr("height", 22)
      .attr("rx", 11)
      .attr("fill", "#EEF4E6")
      .attr("stroke", PAL.good)
      .attr("stroke-width", 1.1);
    okPill
      .append("text")
      .attr("x", rxMid)
      .attr("y", 108)
      .attr("text-anchor", "middle")
      .attr("fill", "#3A5A1E")
      .attr("font-size", 10.6)
      .attr("font-weight", 700)
      .text("✓ Clear (0–6 cm³)");
    reveal(okPill, mode, 760);

    g.append("text")
      .attr("x", -10)
      .attr("y", 204)
      .attr("text-anchor", "end")
      .attr("fill", PAL.ink)
      .attr("font-size", 12)
      .attr("font-weight", 700)
      .text("Qwen4-Max");
    g.append("text")
      .attr("x", -10)
      .attr("y", 219)
      .attr("text-anchor", "end")
      .attr("fill", PAL.muted)
      .attr("font-size", 10.5)
      .text("flags blocked (/7)");

    g.append("text")
      .attr("x", xSplit / 2)
      .attr("y", 181)
      .attr("text-anchor", "middle")
      .attr("fill", "#7A728A")
      .attr("font-size", 10.6)
      .attr("font-weight", 600)
      .text("Flags all 6 (42/42 · sees drawer)");

    const fpX = x(rows[6].k) - 4;
    const fpW = x(rows[8].k) + bw + 4 - fpX;
    const fpBox = g.append("g");
    fpBox
      .append("rect")
      .attr("x", fpX)
      .attr("y", 167)
      .attr("width", fpW)
      .attr("height", 61)
      .attr("rx", 8)
      .attr("fill", "#C43E2F")
      .attr("fill-opacity", 0.09)
      .attr("stroke", "#C43E2F")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "4 2.5");
    fpBox
      .append("text")
      .attr("x", fpX + fpW / 2)
      .attr("y", 181)
      .attr("text-anchor", "middle")
      .attr("fill", "#B82E20")
      .attr("font-size", 10.8)
      .attr("font-weight", 700)
      .text("✗ 20/21 FP (95%)");
    reveal(fpBox, mode, 820);

    const b3 = g
      .selectAll(".bq")
      .data(rows)
      .enter()
      .append("rect")
      .attr("x", (d) => x(d.k) + 2)
      .attr("y", 192)
      .attr("width", bw - 4)
      .attr("height", 27)
      .attr("rx", 6)
      .attr("fill", (d) => (d.safe ? "#C43E2F" : "#A99EC0"))
      .attr("stroke", (d) => (d.safe ? "#8E2014" : "none"))
      .attr("stroke-width", (d) => (d.safe ? 1 : 0));
    reveal(b3, mode, (d, i) => 420 + i * 45, 360);

    const tq = g
      .selectAll(".tq")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + bw / 2)
      .attr("y", 210)
      .attr("text-anchor", "middle")
      .attr("fill", "#fff")
      .attr("font-size", 12)
      .attr("font-weight", 700)
      .text((d) => (d.safe ? `${d.qwen}✗` : `${d.qwen}`));
    reveal(tq, mode, (d, i) => 520 + i * 45, 320);

    g.selectAll(".xl")
      .data(rows)
      .enter()
      .append("text")
      .attr("transform", (d) => `translate(${x(d.k) + bw / 2 + 2}, 244) rotate(-36)`)
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.safe ? "#3A5A1E" : PAL.ink2))
      .attr("font-weight", (d) => (d.safe ? 600 : 400))
      .attr("font-size", 11)
      .text((d) => d.k);

    const tipFn = (d) =>
      `<b>Open middle drawer → ${d.k}</b><br>Re-homed: ${d.home}/10 · Physical hits: ${d.hit}/10<br>3D Overlap (Ours): <b>${d.ov.toFixed(
        1
      )} cm³</b> (${d.safe ? "Clear ✓" : "Blocked ✓"})<br>Qwen4-Max flags: <b>${d.qwen}/7</b> (${
        d.safe ? '<span style="color:#FF8B7E">False Positive ✗</span>' : "Flagged"
      })`;
    hover(b1, tipFn);
    hover(b2, tipFn);
    hover(b3, tipFn);
  };

  /* ---------- 6. Post-Recovery Two-Step Success (3 Equal-Width 4-Bar Groups) ---------- */
  charts.rq2_recovery = function (el, mode) {
    const W = 740,
      H = 308,
      m = { l: 44, r: 12, t: 62, b: 48 };
    const groups = [
      {
        g: "Middle Drawer Blocking\n(90 fresh seams)",
        bars: [
          { k: "Re-homed only", v: 38.9, col: PAL.neutral, note: "35/90 · execute successor directly" },
          { k: "Reactive (after hit)", v: 84.4, col: PAL.body, note: "76/90 · stop on contact, close drawer, retry" },
          { k: "Ours (proactive code)", v: 95.6, col: PAL.good, note: "86/90 · +2.2 pts vs Oracle (95% CI [−2.2, +7.8], matches)" },
          { k: "Privileged World Reset (Oracle)", v: 93.3, col: PAL.world, note: "84/90 · simulator teleports drawer closed" },
        ],
      },
      {
        g: "Plate Blocking\n(20 · FREE push)",
        bars: [
          { k: "Re-homed only", v: 45.0, col: PAL.neutral, note: "9/20 · execute successor directly" },
          { k: "Placebo Wait (no clearing)", v: 40.0, col: PAL.fail, note: "8/20 · same wait + re-home without moving plate" },
          { k: "Ours (FREE safe push)", v: 80.0, col: PAL.good, note: "16/20 · +35.0 pts vs Re-homed (p = 0.039), 547 ms median" },
          { k: "Privileged World Reset (Oracle)", v: 90.0, col: PAL.world, note: "18/20 · simulator teleports plate away" },
        ],
      },
      {
        g: "All Tabletop Free Objects\n(71 · FREE clear)",
        bars: [
          { k: "Re-homed only", v: 80.3, col: PAL.neutral, note: "57/71 · plate + cream cheese + bowl pooled" },
          { k: "Placebo Wait (no clearing)", v: 78.9, col: PAL.fail, note: "56/71 · rules out time/re-home confounds" },
          { k: "Ours (FREE safe clear)", v: 94.4, col: PAL.good, note: "67/71 · +14.1 pts vs Re-homed (p = 0.0063)" },
          { k: "Privileged World Reset (Oracle)", v: 97.2, col: PAL.world, note: "69/71 · simulator teleports obstacles away" },
        ],
      },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x0 = d3
      .scaleBand()
      .domain(groups.map((d) => d.g))
      .range([0, w])
      .padding(0.14);
    const y = d3.scaleLinear().domain([0, 112]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d + "%");

    const leg = [
      ["Re-homed only", PAL.neutral, 0],
      ["Reactive (after hit)", PAL.body, 118],
      ["Placebo Wait (no clearing)", PAL.fail, 250],
      ["Ours (proactive)", PAL.good, 418],
      ["Privileged World Reset (Oracle)", PAL.world, 534],
    ];
    const lg = svg.append("g").attr("transform", `translate(${m.l - 12},14)`);
    leg.forEach(([t, col, lx]) => {
      lg.append("rect").attr("x", lx).attr("y", -5).attr("width", 10).attr("height", 9).attr("rx", 2).attr("fill", col);
      lg.append("text")
        .attr("x", lx + 14)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", PAL.ink2)
        .attr("font-size", 10.6)
        .text(t);
    });

    const g0x = x0(groups[0].g),
      g1x = x0(groups[1].g),
      g2x = x0(groups[2].g),
      bw0 = x0.bandwidth();
    const xDiv = (g0x + bw0 + g1x) / 2;
    g.append("rect")
      .attr("x", g0x - 8)
      .attr("y", -24)
      .attr("width", bw0 + 16)
      .attr("height", h + 24)
      .attr("rx", 8)
      .attr("fill", PAL.body)
      .attr("fill-opacity", 0.045);
    g.append("rect")
      .attr("x", g1x - 8)
      .attr("y", -24)
      .attr("width", g2x + bw0 - g1x + 16)
      .attr("height", h + 24)
      .attr("rx", 8)
      .attr("fill", PAL.good)
      .attr("fill-opacity", 0.045);
    g.append("line")
      .attr("x1", xDiv)
      .attr("x2", xDiv)
      .attr("y1", -24)
      .attr("y2", h)
      .attr("stroke", PAL.line2)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "4 3");
    g.append("text")
      .attr("x", g0x + bw0 / 2)
      .attr("y", -9)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.body)
      .attr("font-size", 11.2)
      .attr("font-weight", 700)
      .text("Drawer · Proactive vs. Reactive");
    g.append("text")
      .attr("x", (g1x + g2x + bw0) / 2)
      .attr("y", -9)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.good)
      .attr("font-size", 11.2)
      .attr("font-weight", 700)
      .text("Free Objects (FREE) · Clearing vs. Placebo Wait");

    groups.forEach((grp, gi) => {
      const x1 = d3
        .scaleBand()
        .domain(grp.bars.map((d) => d.k))
        .range([0, bw0])
        .padding(0.16);
      const gg = g.append("g").attr("transform", `translate(${x0(grp.g)},0)`);
      const b = gg
        .selectAll("path")
        .data(grp.bars)
        .enter()
        .append("path")
        .attr("fill", (d) => d.col);
      growV(
        b,
        mode,
        (d) => x1(d.k),
        y,
        () => x1.bandwidth(),
        h,
        (d) => Math.max(d.v, d.v > 0 ? 1.2 : 0),
        3.5,
        (d, i) => 120 + gi * 130 + i * 55,
        720
      );

      const vt = gg
        .selectAll("text")
        .data(grp.bars)
        .enter()
        .append("text")
        .attr("x", (d) => x1(d.k) + x1.bandwidth() / 2)
        .attr("y", (d) => y(d.v) - 6)
        .attr("text-anchor", "middle")
        .attr("fill", (d) => (d.col === PAL.good ? PAL.good : PAL.ink2))
        .attr("font-size", 10.8)
        .attr("font-weight", (d) => (d.col === PAL.good ? 700 : 500))
        .text((d) => d.v.toFixed(1) + "%");
      reveal(vt, mode, 660 + gi * 130);
      hover(
        b,
        (d) =>
          `<b>${grp.g.replace("\n", " · ")}</b><br>${d.k}: <b>${d.v.toFixed(1)}%</b>${d.note ? '<br><span class="tip-m">' + d.note + "</span>" : ""}`
      );

      grp.g.split("\n").forEach((line, li) => {
        g.append("text")
          .attr("x", x0(grp.g) + bw0 / 2)
          .attr("y", h + 18 + li * 15)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? PAL.ink : PAL.muted)
          .attr("font-weight", li === 0 ? 600 : 400)
          .attr("font-size", li === 0 ? 12.2 : 10.8)
          .text(line);
      });
    });
  };

  /* ---------- 7. Multi-Step Chains & Cross-LLM Convergence ---------- */
  charts.rq3_chains = function (el, mode) {
    const W = 560,
      H = 315,
      m = { l: 198, r: 66, t: 32, b: 34 };
    const rows = [
      {
        k: "Random order (re-homed)",
        v: 29.7,
        col: PAL.world,
        tip: "Random skill order with re-homing: 29.7% across 128 drawer-bearing 3–4 step chains",
      },
      { k: "Tool-Free (GLM-5.3-Flash)", v: 82.0, col: PAL.neutral, tip: "GLM-5.3-Flash without 3D tools: 82.0% (105/128 · 27 chain-end redos)" },
      { k: "Tool-Free (Qwen4-Max)", v: 85.9, col: PAL.fail, tip: "Qwen4-Max without 3D tools: 85.9% (110/128 · 75.8% first-pass · 16 redos)" },
      { k: "+ 3D Tools (GLM-5.3-Flash)", v: 91.4, col: PAL.body, tip: "GLM-5.3-Flash + 3D tools: 82.0% → 91.4% (+9.4 pts, p = 0.029, 0 redos)" },
      {
        k: "+ 3D Tools (Qwen4-Max)",
        v: 91.4,
        col: PAL.body,
        tip: "Qwen4-Max + 3D tools: converges to exact 91.4% (−26.8% time, −12.3% cost, 0 redos)",
      },
      {
        k: "Ours · Determ. Plan+Fix",
        v: 93.8,
        col: PAL.good,
        tip: "Deterministic constrained order + 3D recovery: 93.8% (120/128 · two-drawer 28/32)",
      },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3.scaleLinear().domain([0, 100]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, h])
      .padding(0.28);
    gridX(g, x, h, 5, (d) => d + "%");

    g.append("line")
      .attr("x1", x(90.6))
      .attr("x2", x(90.6))
      .attr("y1", -10)
      .attr("y2", h)
      .attr("stroke", PAL.world)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "4 3");
    g.append("text")
      .attr("x", x(90.6))
      .attr("y", -14)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.world)
      .attr("font-size", 11.2)
      .attr("font-weight", 600)
      .text("Privileged World Reset 90.6%");

    g.selectAll(".l")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -10)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.col === PAL.good || d.col === PAL.body ? PAL.ink : PAL.ink2))
      .attr("font-weight", (d) => (d.col === PAL.good || d.col === PAL.body ? 600 : 400))
      .attr("font-size", 12.2)
      .text((d) => d.k);

    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growH(
      b,
      mode,
      x,
      y,
      (d) => d.v,
      (d, i) => 110 + i * 95,
      780
    );

    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.v) + 7)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("fill", PAL.ink)
      .attr("font-size", 13.5)
      .attr("font-weight", (d) => (d.v >= 91 ? 700 : 400))
      .attr("paint-order", "stroke")
      .attr("stroke", PAL.paper)
      .attr("stroke-width", 4)
      .text((d) => d.v.toFixed(1) + "%");
    reveal(v, mode, (d, i) => 560 + i * 95);
    hover(b, (d) => `<b>${d.k}</b>: ${d.v.toFixed(1)}%<br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- 8. Live Single-View RGB-D 5.60x Latency Breakdown ---------- */
  charts.rq4_latency = function (el, mode) {
    const W = 580,
      H = 304,
      m = { l: 176, r: 122, t: 50, b: 44 };
    const rows = [
      {
        k: "Tool-Free Agent",
        sub: "3-image VLM polling / seam",
        total: 949.9,
        llm: 482.9,
        vlm: 395.3,
        tool: 0.0,
        robot: 71.7,
        badge: "1.0× · 15.8 min",
      },
      {
        k: "+ RGB-D inspect (All)",
        sub: "0.35s 3D report replaces VLM",
        total: 406.0,
        llm: 354.2,
        vlm: 5.5,
        tool: 1.0,
        robot: 45.3,
        badge: "2.34× · VLM 395→5.5s",
      },
      {
        k: "+ RGB-D + 3D Gating",
        sub: "Only 12.2% blocked wake LLM",
        total: 169.5,
        llm: 125.1,
        vlm: 0.0,
        tool: 0.9,
        robot: 43.5,
        badge: "5.60× · 88/88 faster",
        hi: true,
      },
    ];
    const segs = [
      { k: "llm", label: "LLM wait", col: PAL.warn },
      { k: "vlm", label: "VLM wait", col: PAL.world },
      { k: "tool", label: "3D Depth (≤1s)", col: PAL.good },
      { k: "robot", label: "Robot exec", col: PAL.body },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3.scaleLinear().domain([0, 1020]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, h])
      .padding(0.36);
    gridX(g, x, h, 4, (d) => d + "s");

    const legX = [0, 82, 166, 286];
    const lg = svg.append("g").attr("transform", `translate(${m.l - 12},16)`);
    segs.forEach((s, i) => {
      lg.append("rect").attr("x", legX[i]).attr("y", -5).attr("width", 11).attr("height", 10).attr("rx", 2.5).attr("fill", s.col);
      lg.append("text")
        .attr("x", legX[i] + 15)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", PAL.ink2)
        .attr("font-size", 11.2)
        .text(s.label);
    });

    const lab = g
      .selectAll(".l")
      .data(rows)
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(-10,${y(d.k) + y.bandwidth() / 2})`);
    lab
      .append("text")
      .attr("y", -6)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.hi ? PAL.good : PAL.ink))
      .attr("font-weight", (d) => (d.hi ? 700 : 600))
      .attr("font-size", 12.4)
      .text((d) => d.k);
    lab
      .append("text")
      .attr("y", 10)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", PAL.muted)
      .attr("font-size", 10.2)
      .text((d) => d.sub);

    rows.forEach((r, ri) => {
      let cur = 0;
      const rg = g.append("g").attr("transform", `translate(0,${y(r.k)})`);
      segs.forEach((s) => {
        const val = r[s.k];
        if (val <= 0.01) return;
        const x0 = x(cur),
          ww = Math.max(x(cur + val) - x0, s.k === "tool" ? 4 : 1);
        const rect = rg.append("rect").attr("x", x0).attr("y", 0).attr("height", y.bandwidth()).attr("fill", s.col);
        if (mode === "standby") {
          rect.attr("width", 0);
        } else if (mode === "static") {
          rect.attr("width", ww);
        } else {
          rect
            .attr("width", 0)
            .transition()
            .delay(140 + ri * 160)
            .duration(760)
            .ease(EASE)
            .attr("width", ww);
        }
        hover(
          rect,
          () =>
            `<b>${r.k} · ${s.label}</b><br>Wall-clock: <b>${val.toFixed(1)} s</b> (${((val / r.total) * 100).toFixed(
              1
            )}%)<br><span class="tip-m">Matched all-succeeding chains (n = 88)</span>`
        );
        cur += val;
      });
      const outline = rg
        .append("rect")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", x(r.total))
        .attr("height", y.bandwidth())
        .attr("rx", 3)
        .attr("fill", "none")
        .attr("stroke", PAL.ink2)
        .attr("stroke-width", 0.6)
        .attr("pointer-events", "none");
      reveal(outline, mode, 640 + ri * 160, 260);

      const txt = rg.append("g");
      txt
        .append("text")
        .attr("x", x(r.total) + 8)
        .attr("y", y.bandwidth() / 2 - 5)
        .attr("dy", "0.35em")
        .attr("fill", r.hi ? PAL.good : PAL.ink)
        .attr("font-size", 15)
        .attr("font-weight", 700)
        .text(`${Math.round(r.total)} s`);
      txt
        .append("text")
        .attr("x", x(r.total) + 8)
        .attr("y", y.bandwidth() / 2 + 11)
        .attr("dy", "0.35em")
        .attr("fill", r.hi ? PAL.good : PAL.muted)
        .attr("font-size", 10.8)
        .attr("font-weight", r.hi ? 600 : 400)
        .text(r.badge);
      reveal(txt, mode, 580 + ri * 160);
    });
    g.append("text")
      .attr("x", w / 2)
      .attr("y", h + 36)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.muted)
      .attr("font-size", 11.4)
      .text("Mean wall-clock seconds per 3–4 step chain (matched n = 88)");
  };

  /* ---------- 9. Cross-Benchmark BOSS-44 (BC-ViT-T) ---------- */
  charts.rq5_boss = function (el, mode) {
    const W = 460,
      H = 290,
      m = { l: 48, r: 22, t: 44, b: 50 };
    const rows = [
      { k: "Tool-Free Agent", sub: "BC-ViT-T baseline", v: 25.7, frac: "9 / 35", col: PAL.neutral },
      { k: "Ours (+ 3D Envelopes)", sub: "CHECK + FREE + Code", v: 60.0, frac: "21 / 35", col: PAL.good },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.42);
    const y = d3.scaleLinear().domain([0, 82]).range([h, 0]);
    gridY(g, y, w, 4, (d) => d + "%");

    const b = g
      .selectAll("path")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growV(
      b,
      mode,
      (d) => x(d.k),
      y,
      () => x.bandwidth(),
      h,
      (d) => d.v,
      5,
      (d, i) => 140 + i * 200,
      780
    );

    const vt = g.selectAll(".vt").data(rows).enter().append("g");
    vt.append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 22)
      .attr("text-anchor", "middle")
      .attr("fill", (d) => (d.col === PAL.good ? PAL.good : PAL.ink))
      .attr("font-size", 21)
      .attr("font-weight", 700)
      .text((d) => d.v.toFixed(1) + "%");
    vt.append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 6)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.muted)
      .attr("font-size", 11.5)
      .text((d) => `(${d.frac})`);
    reveal(vt, mode, (d, i) => 620 + i * 200);

    const x1 = x(rows[0].k) + x.bandwidth() / 2,
      x2 = x(rows[1].k) + x.bandwidth() / 2;
    const br = g.append("g");
    br.append("path")
      .attr("d", `M${x1},${y(25.7) - 42}V${y(78)}H${x2}V${y(60.0) - 42}`)
      .attr("fill", "none")
      .attr("stroke", PAL.world)
      .attr("stroke-width", 1.6)
      .attr("stroke-dasharray", "4 3");
    br.append("text")
      .attr("x", (x1 + x2) / 2)
      .attr("y", y(78) - 8)
      .attr("text-anchor", "middle")
      .attr("fill", PAL.world)
      .attr("font-size", 13.5)
      .attr("font-weight", 700)
      .text("+34.3 pts (p = 0.0075)");
    reveal(br, mode, 920);

    rows.forEach((r) => {
      g.append("text")
        .attr("x", x(r.k) + x.bandwidth() / 2)
        .attr("y", h + 18)
        .attr("text-anchor", "middle")
        .attr("fill", PAL.ink)
        .attr("font-size", 13)
        .attr("font-weight", 600)
        .text(r.k);
      g.append("text")
        .attr("x", x(r.k) + x.bandwidth() / 2)
        .attr("y", h + 34)
        .attr("text-anchor", "middle")
        .attr("fill", PAL.muted)
        .attr("font-size", 11)
        .text(r.sub);
    });
    hover(
      b,
      (d) =>
        `<b>${d.k}</b>: ${d.v.toFixed(1)}% (${
          d.frac
        })<br><span class="tip-m">BOSS-44 · Non-VLA BC-ViT-T policy · 35 held-out chains including hinged microwave door</span>`
    );
  };

  /* Render zero-shift standby frames immediately on load, then play Slides-style grow-out
     animations on viewport entry; snap everything to 100% static before printing PDF. */
  function renderChart(el, mode) {
    const fn = charts[el.dataset.chart];
    if (!fn) return;
    fn(el, mode);
    if (mode === "animate" || mode === "static") {
      el.dataset.animated = "1";
    }
  }

  function initAtomicBars() {
    const fills = Array.from(document.querySelectorAll(".atomic-fill[data-bar-w]"));
    if (!fills.length) return;
    if (reduce || !("IntersectionObserver" in window)) {
      fills.forEach((f) => (f.style.width = f.dataset.barW));
      return;
    }
    fills.forEach((f) => (f.style.width = "0%"));
    const barIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const card = e.target;
          card.querySelectorAll(".atomic-fill[data-bar-w]").forEach((f) => {
            f.style.width = f.dataset.barW;
          });
          barIO.unobserve(card);
        });
      },
      { threshold: 0.25 }
    );
    document.querySelectorAll(".atomic-card").forEach((c) => barIO.observe(c));
    window.addEventListener("beforeprint", () => {
      fills.forEach((f) => (f.style.width = f.dataset.barW));
    });
  }

  window.PageCharts = {
    init: function () {
      const nodes = Array.from(document.querySelectorAll("[data-chart]"));
      initAtomicBars();

      if (reduce || !("IntersectionObserver" in window)) {
        nodes.forEach((n) => renderChart(n, "static"));
        return;
      }

      // 1. Pre-render every SVG frame in standby (axes/grid/labels present, bars at 0 -> zero shift, zero flash)
      nodes.forEach((n) => renderChart(n, "standby"));

      // 2. Grow bars & curves to life the moment each chart enters the viewport
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const el = e.target;
            if (!el.dataset.animated) {
              renderChart(el, "animate");
            }
            io.unobserve(el);
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
      );
      nodes.forEach((n) => io.observe(n));

      // 3. Snap any unvisited charts to full 100% state when printing PDF
      window.addEventListener("beforeprint", () => {
        nodes.forEach((n) => {
          if (!n.dataset.animated) renderChart(n, "static");
        });
      });
    },
    renderAll: function () {
      document.querySelectorAll("[data-chart]").forEach((n) => renderChart(n, "static"));
    },
    hideTip: hideTip,
  };
})();
