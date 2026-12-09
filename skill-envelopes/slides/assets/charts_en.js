/* Interactive D3.js charts for "VLAs Execute, Code Recovers" (English Conference Deck).
   Paper-and-ink academic aesthetic (Source Serif 4), semantic color discipline:
     --c-body (#3F7BBF)  Body / Re-homing / Robot execution / State-based envelope
     --c-world (#C6613F) World residue / Physical collision / Primary accent
     --c-view (#8467B0)  Visual view / VLM baselines
     --c-good (#5F7D3A)  Success / 3D Skill Envelope / Code recovery / Live RGB-D
     --st-warn (#A86A12) LLM wait latency / Active milestone
     --c-fail (#6B675E)  Direct chaining / Tool-free baseline
   All numbers verified 1-to-1 against code_paper/paper/numbers.tex (frozen Stage-1 baseline f3cd935). */
(function () {
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({
    body: css("--c-body"),
    world: css("--c-world"),
    view: css("--c-view"),
    good: css("--c-good"),
    fail: css("--c-fail"),
    neutral: css("--c-neutral"),
    warn: css("--st-warn"),
    crit: css("--st-crit"),
    ink: css("--ink"),
    ink2: css("--ink-2"),
    muted: css("--muted"),
    line: css("--line"),
    line2: css("--line-2"),
    card: css("--card"),
    paper: css("--paper"),
    paper2: css("--paper-2"),
    clay: css("--clay"),
  });

  const tip = document.createElement("div");
  tip.className = "tip";
  tip.hidden = true;
  document.body.appendChild(tip);

  function moveTip(ev) {
    const w = tip.offsetWidth,
      h = tip.offsetHeight;
    let x = ev.clientX + 14,
      y = ev.clientY + 14;
    if (x + w > innerWidth - 8) x = ev.clientX - w - 14;
    if (y + h > innerHeight - 8) y = ev.clientY - h - 14;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }

  function hover(sel, fn) {
    sel
      .style("cursor", "default")
      .on("mouseenter", (e, d) => {
        tip.innerHTML = fn(d);
        tip.hidden = false;
        moveTip(e);
      })
      .on("mousemove", moveTip)
      .on("mouseleave", () => {
        tip.hidden = true;
      });
  }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = (ms) => (reduce ? 0 : ms);
  const EASE = d3.easeCubicOut;
  const pct = (v, d = 1) => (v * 100).toFixed(d) + "%";

  const TASKS = [
    "Open mid drawer",
    "Bowl on stove",
    "Bottle on cabinet",
    "Bowl in top drawer",
    "Bowl on cabinet",
    "Push plate to stove",
    "Cheese in bowl",
    "Turn on stove",
    "Bowl on plate",
    "Bottle on rack",
  ];
  const TASKS_EN = [
    "open the middle drawer",
    "put the bowl on the stove",
    "put the wine bottle on top of the cabinet",
    "open the top drawer and put the bowl inside",
    "put the bowl on top of the cabinet",
    "push the plate to the front of the stove",
    "put the cream cheese in the bowl",
    "turn on the stove",
    "put the bowl on the plate",
    "put the wine bottle on the rack",
  ];
  // [A, B, n, direct, home, view, world] successes out of 10 (028/e0_states.jsonl, 640 handoffs)
  const MAT = [
    [0, 1, 10, 0, 9, 8, 10],
    [0, 2, 10, 0, 7, 10, 10],
    [0, 3, 10, 0, 0, 10, 10],
    [0, 4, 10, 0, 1, 1, 9],
    [0, 5, 10, 0, 0, 0, 10],
    [0, 6, 10, 0, 4, 3, 10],
    [0, 7, 10, 0, 10, 10, 10],
    [0, 8, 10, 0, 3, 0, 10],
    [0, 9, 10, 0, 9, 10, 10],
    [1, 0, 10, 0, 10, 10, 10],
    [1, 2, 10, 4, 9, 10, 10],
    [1, 5, 10, 3, 10, 10, 10],
    [1, 7, 10, 6, 10, 10, 10],
    [1, 9, 10, 0, 10, 10, 9],
    [2, 0, 10, 0, 10, 10, 10],
    [2, 1, 10, 4, 10, 9, 10],
    [2, 3, 10, 0, 9, 8, 7],
    [2, 5, 10, 3, 10, 10, 10],
    [2, 6, 10, 7, 9, 8, 8],
    [2, 7, 10, 8, 9, 9, 9],
    [2, 8, 10, 2, 9, 9, 9],
    [3, 0, 10, 0, 1, 1, 8],
    [3, 2, 10, 0, 8, 8, 9],
    [3, 5, 10, 0, 0, 0, 9],
    [3, 7, 10, 1, 10, 10, 10],
    [3, 9, 10, 1, 8, 9, 9],
    [4, 0, 10, 0, 10, 10, 10],
    [4, 5, 10, 4, 8, 10, 10],
    [4, 7, 10, 6, 10, 10, 10],
    [4, 9, 10, 0, 9, 10, 10],
    [5, 0, 10, 3, 10, 8, 8],
    [5, 1, 10, 1, 10, 10, 10],
    [5, 2, 10, 1, 10, 10, 10],
    [5, 3, 10, 0, 10, 10, 10],
    [5, 4, 10, 1, 8, 10, 10],
    [5, 6, 10, 0, 5, 10, 10],
    [5, 7, 10, 1, 9, 9, 9],
    [5, 9, 10, 2, 10, 10, 9],
    [6, 0, 10, 2, 10, 10, 10],
    [6, 2, 10, 3, 10, 10, 10],
    [6, 5, 10, 8, 10, 10, 10],
    [6, 7, 10, 4, 10, 10, 10],
    [6, 9, 10, 2, 9, 9, 9],
    [7, 0, 10, 0, 10, 10, 10],
    [7, 1, 10, 1, 10, 9, 9],
    [7, 2, 10, 0, 10, 9, 9],
    [7, 3, 10, 0, 9, 8, 8],
    [7, 4, 10, 2, 10, 10, 10],
    [7, 5, 10, 1, 8, 9, 9],
    [7, 6, 10, 0, 10, 10, 10],
    [7, 8, 10, 4, 10, 10, 10],
    [7, 9, 10, 0, 9, 9, 9],
    [8, 0, 10, 3, 10, 8, 9],
    [8, 2, 10, 0, 10, 10, 10],
    [8, 7, 10, 1, 10, 10, 10],
    [8, 9, 10, 1, 8, 8, 8],
    [9, 0, 10, 0, 8, 8, 8],
    [9, 1, 10, 0, 9, 8, 8],
    [9, 3, 10, 0, 7, 7, 7],
    [9, 4, 10, 0, 7, 7, 6],
    [9, 5, 10, 0, 7, 7, 7],
    [9, 6, 10, 0, 7, 8, 9],
    [9, 7, 10, 1, 9, 10, 10],
    [9, 8, 10, 0, 9, 7, 7],
  ];

  function svgIn(el, W, H) {
    el.innerHTML = "";
    return d3
      .select(el)
      .append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`)
      .attr("width", "100%")
      .attr("role", "img")
      .attr("aria-label", el.dataset.label || "");
  }

  function gridX(g, x, h, ticks, fmt) {
    const c = C();
    const a = g.append("g").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(ticks).tickFormat(fmt).tickSize(-h).tickPadding(8));
    a.selectAll("line").attr("stroke", c.line);
    a.select(".domain").remove();
    a.selectAll("text").attr("fill", c.muted).attr("font-size", 13);
  }

  function gridY(g, y, w, ticks, fmt) {
    const c = C();
    const a = g.append("g").call(d3.axisLeft(y).ticks(ticks).tickFormat(fmt).tickSize(-w).tickPadding(8));
    a.selectAll("line").attr("stroke", c.line);
    a.select(".domain").remove();
    a.selectAll("text").attr("fill", c.muted).attr("font-size", 13);
  }

  function barPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, Math.max(h, 0));
    if (h <= 0) return `M${x},${y}h${w}v0h${-w}Z`;
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }

  function hbarPath(x, y, w, h, r) {
    r = Math.min(r, h / 2, Math.max(w, 0));
    if (w <= 0) return `M${x},${y}h0v${h}h0Z`;
    return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
  }

  function growH(sel, x, y, val, delay) {
    sel
      .attr("d", (d) => hbarPath(0, y(d.k), 0, y.bandwidth(), 4))
      .transition()
      .delay(delay)
      .duration(T(850))
      .ease(EASE)
      .attrTween("d", (d) => (t) => hbarPath(0, y(d.k), Math.max(0, x(val(d))) * t, y.bandwidth(), 4));
  }

  function fadeIn(sel, delay) {
    sel.style("opacity", 0).transition().delay(delay).duration(T(480)).style("opacity", 1);
  }

  const charts = {};

  /* ---------- S04: combinatorics interactive slider ---------- */
  charts.combo = function (el) {
    const nIn = el.querySelector("#combo-n"),
      lIn = el.querySelector("#combo-l"),
      out = el.querySelector(".combo-out");
    function upd(first) {
      const N = +nIn.value,
        L = Math.min(+lIn.value, N);
      el.querySelector("#combo-n-v").textContent = N;
      el.querySelector("#combo-l-v").textContent = L;
      let tasks = 1;
      for (let i = 0; i < L; i++) tasks *= N - i;
      const fmt = (v) =>
        v >= 1e12
          ? (v / 1e12).toFixed(1).replace(/\.0$/, "") + "T"
          : v >= 1e9
            ? (v / 1e9).toFixed(1).replace(/\.0$/, "") + "B"
            : v >= 1e6
              ? (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M"
              : d3.format(",")(v);
      out.querySelector(".combo-task").textContent = fmt(tasks);
      out.querySelector(".combo-skill").textContent = N;
      const W = 560,
        H = 108,
        c = C();
      const svg = svgIn(out.querySelector(".combo-bar"), W, H);
      const x = d3
        .scaleLog()
        .domain([1, 1e12])
        .range([0, W - 12]);
      const rows = [
        { k: "End-to-end sequences to demonstrate: P(n, L)", v: tasks, col: c.world },
        { k: "Atomic skills to compose: O(n)", v: N, col: c.good },
      ];
      rows.forEach((r, i) => {
        const yy = 20 + i * 44;
        svg
          .append("text")
          .attr("x", 0)
          .attr("y", yy - 6)
          .attr("fill", c.ink2)
          .attr("font-size", 13.5)
          .text(r.k);
        svg
          .append("path")
          .attr("fill", r.col)
          .attr("d", hbarPath(0, yy, 0, 18, 4))
          .transition()
          .duration(T(first ? 800 : 280))
          .ease(EASE)
          .attrTween("d", () => (t) => hbarPath(0, yy, Math.max(3, x(Math.max(1, r.v)) * t), 18, 4));
      });
      const ax = svg
        .append("g")
        .attr("transform", `translate(0,${H - 14})`)
        .call(
          d3
            .axisBottom(x)
            .tickValues([1, 1e3, 1e6, 1e9, 1e12])
            .tickFormat((d) => ({ 1: "1", 1e3: "1K", 1e6: "1M", 1e9: "1B", 1e12: "1T" })[d])
            .tickSize(3)
        );
      ax.select(".domain").attr("stroke", c.line);
      ax.selectAll("line").attr("stroke", c.line2);
      ax.selectAll("text").attr("fill", c.muted).attr("font-size", 12);
    }
    nIn.oninput = () => upd(false);
    lIn.oninput = () => upd(false);
    upd(true);
  };

  /* ---------- S04: end-to-end seen vs novel combos (RoboCombine) ---------- */
  charts.e2e = function (el) {
    const c = C(),
      W = 450,
      H = 240,
      m = { l: 42, r: 10, t: 36, b: 38 };
    const rows = [
      { k: "Seen Combinations", v: 40.0, col: c.neutral },
      { k: "Novel Combinations", v: 7.7, col: c.world },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.45);
    const y = d3.scaleLinear().domain([0, 50]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d + "%");
    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col)
      .attr("d", (d) => barPath(x(d.k), h, x.bandwidth(), 0, 4));
    b.transition()
      .delay((d, i) => T(280 + i * 240))
      .duration(T(850))
      .ease(EASE)
      .attrTween("d", (d) => (t) => barPath(x(d.k), y(d.v * t), x.bandwidth(), h - y(d.v * t), 4));
    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 10)
      .attr("text-anchor", "middle")
      .attr("fill", c.ink)
      .attr("font-size", 24)
      .text((d) => d.v.toFixed(1) + "%");
    fadeIn(v, (d, i) => T(850 + i * 240));
    g.selectAll(".k")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", h + 26)
      .attr("text-anchor", "middle")
      .attr("fill", c.ink2)
      .attr("font-size", 14)
      .text((d) => d.k);
    hover(
      b,
      (d) => `<b>${d.k}</b>: ${d.v}%<br><span class="tip-m">End-to-end long-horizon imitation baseline (RoboCombine, arXiv 2610.15425)</span>`
    );
  };

  /* ---------- S05: the gap 98.0% -> 14.2% -> 82.8% ---------- */
  charts.gap = function (el) {
    const c = C(),
      W = 490,
      H = 355,
      m = { l: 10, r: 10, t: 56, b: 54 };
    const rows = [
      { k: "Solo Skill", v: 98.0, col: c.good, tip: "Atomic in-distribution baseline: 98.0% (LIBERO-Goal, π₀.₅)" },
      { k: "Direct Chain", v: 14.2, col: c.fail, tip: "Switch instruction directly after predecessor: 14.2% (640 handoffs)" },
      { k: "Re-homed", v: 82.8, col: c.body, tip: "Standard arm re-homing restores pose: 82.8%, still leaving a 15.2-pt gap" },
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
    const y = d3.scaleLinear().domain([0, 100]).range([h, 0]);
    g.append("line").attr("x1", 0).attr("x2", w).attr("y1", h).attr("y2", h).attr("stroke", c.line2);
    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col)
      .attr("d", (d) => barPath(x(d.k), h, x.bandwidth(), 0, 5));
    b.transition()
      .delay((d, i) => T(140 + i * 180))
      .duration(T(700))
      .ease(EASE)
      .attrTween("d", (d) => (t) => barPath(x(d.k), y(d.v * t), x.bandwidth(), h - y(d.v * t), 5));
    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 12)
      .attr("text-anchor", "middle")
      .attr("fill", c.ink)
      .attr("font-size", 30)
      .text((d) => d.v.toFixed(1) + "%");
    fadeIn(v, (d, i) => T(540 + i * 180));
    g.selectAll(".k")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", h + 28)
      .attr("text-anchor", "middle")
      .attr("fill", c.ink2)
      .attr("font-size", 15.5)
      .text((d) => d.k);
    // Highlight the remaining 15.2-point gap above Re-homing
    const ann = g.append("g");
    ann
      .append("line")
      .attr("x1", x("Solo Skill") + x.bandwidth())
      .attr("x2", x("Re-homed") + x.bandwidth())
      .attr("y1", y(98.0))
      .attr("y2", y(98.0))
      .attr("stroke", c.world)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "4 4");
    ann
      .append("text")
      .attr("x", x("Re-homed") + x.bandwidth())
      .attr("y", y(98.0) - 10)
      .attr("text-anchor", "end")
      .attr("fill", c.world)
      .attr("font-size", 15)
      .attr("font-weight", 600)
      .text("−15.2 pts residual gap (our target)");
    fadeIn(ann, T(980));
    hover(b, (d) => `<b>${d.k}</b>: ${d.v.toFixed(1)}%<br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- S05: compounding decay over chain length ---------- */
  charts.compound = function (el) {
    const c = C(),
      W = 580,
      H = 320,
      m = { l: 46, r: 196, t: 14, b: 38 };
    const ser = [
      { k: "Ideal (solo every step)", short: "Ideal (solo)", s: 0.98, col: c.muted, dash: "5 5" },
      { k: "Re-home + World Reset", short: "Re-home + World", s: 0.928, col: c.good },
      { k: "Re-home only (82.8%)", short: "Re-home only", s: 0.828, col: c.body },
      { k: "Direct chain (14.2%)", short: "Direct chain", s: 0.142, col: c.fail },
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
    ax.select(".domain").attr("stroke", c.line2);
    ax.selectAll("text").attr("fill", c.muted).attr("font-size", 12.5);
    const line = d3
      .line()
      .x((d) => x(d.L))
      .y((d) => y(d.v))
      .curve(d3.curveMonotoneX);
    const ends = [];
    ser.forEach((s, si) => {
      const pts = Ls.map((L) => ({ L, v: 0.98 * Math.pow(s.s, L - 1), s }));
      const p = g.append("path").datum(pts).attr("fill", "none").attr("stroke", s.col).attr("stroke-width", 2.2).attr("d", line);
      if (s.dash) p.attr("stroke-dasharray", s.dash).style("opacity", 0).transition().delay(T(200)).duration(T(550)).style("opacity", 1);
      else {
        const len = p.node().getTotalLength();
        p.attr("stroke-dasharray", len)
          .attr("stroke-dashoffset", len)
          .transition()
          .delay(T(280 + si * 200))
          .duration(T(1000))
          .ease(EASE)
          .attr("stroke-dashoffset", 0);
      }
      const dots = g
        .selectAll(null)
        .data(pts)
        .enter()
        .append("circle")
        .attr("cx", (d) => x(d.L))
        .attr("cy", (d) => y(d.v))
        .attr("r", 4.5)
        .attr("fill", s.col)
        .attr("stroke", c.paper)
        .attr("stroke-width", 2);
      fadeIn(dots, T(850 + si * 200));
      hover(
        dots,
        (d) =>
          `<b>${d.s.k}</b><br>${d.L}-step compounded chain: ${pct(d.v, 1)}<br><span class="tip-m">Per-seam rate ${pct(
            d.s.s,
            1
          )} (0.98 × p<sup>L−1</sup>)</span>`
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
      .attr("x", w + 12)
      .attr("y", (d) => d.y)
      .attr("dy", "0.35em")
      .attr("fill", c.ink2)
      .attr("font-size", 13.5)
      .text((d) => `${d.s.short} · ${pct(d.v, 0)}`);
    lab
      .filter((d) => d.s.s === 0.828)
      .attr("fill", c.ink)
      .attr("font-weight", 600);
    fadeIn(lab, T(1400));
  };

  /* ---------- S14: V2 causal disentanglement stepped bars ---------- */
  charts.v2 = function (el) {
    const c = C(),
      W = 680,
      H = 395,
      m = { l: 46, r: 16, t: 108, b: 44 };
    const rows = [
      { k: "Solo Skill", v: 98.0, col: c.good, at: 0 },
      { k: "Direct Chain", v: 14.2, col: c.fail, at: 0 },
      { k: "Home (Body)", v: 82.8, col: c.body, at: 1 },
      { k: "View Reset", v: 84.5, col: c.view, at: 2 },
      { k: "World Reset", v: 92.8, col: c.world, at: 3 },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.3);
    const y = d3.scaleLinear().domain([0, 100]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d + "%");
    const bars = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col)
      .attr("d", (d) => barPath(x(d.k), h, x.bandwidth(), 0, 4));
    const vals = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 10)
      .attr("text-anchor", "middle")
      .attr("fill", c.ink)
      .attr("font-size", 19.5)
      .text((d) => d.v.toFixed(1) + "%")
      .style("opacity", 0);
    const keys = g
      .selectAll(".k")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", h + 26)
      .attr("text-anchor", "middle")
      .attr("font-size", 14)
      .text((d) => d.k);
    hover(
      bars,
      (d) =>
        `<b>${d.k}</b>: ${d.v.toFixed(
          1
        )}%<br><span class="tip-m">LIBERO-Goal · Frozen π₀.₅ · 64 ordered pairs × 10 matched handoffs (640 states)</span>`
    );
    const br = (a, bk, txt, col, lvl, at) => {
      const ra = rows.find((r) => r.k === a),
        rb = rows.find((r) => r.k === bk);
      const x1 = x(a) + x.bandwidth() / 2,
        x2 = x(bk) + x.bandwidth() / 2;
      const yA = y(ra.v) - 34,
        yB = y(rb.v) - 34,
        top = Math.min(yA, yB) - 10 - lvl * 31;
      const gg = g.append("g").style("opacity", 0).datum({ at });
      gg.append("path").attr("d", `M${x1},${yA}V${top}H${x2}V${yB}`).attr("fill", "none").attr("stroke", col).attr("stroke-width", 1.5);
      gg.append("text")
        .attr("x", (x1 + x2) / 2)
        .attr("y", top - 7)
        .attr("text-anchor", "middle")
        .attr("fill", c.ink)
        .attr("font-size", 13.5)
        .text(txt);
      return gg;
    };
    const brs = [
      br("Direct Chain", "Home (Body)", "Body +68.6", c.body, 0, 1),
      br("Home (Body)", "View Reset", "View +1.7 (n.s.)", c.view, 1, 2),
      br("Home (Body)", "World Reset", "World +10.0", c.world, 2, 3),
    ];
    let shown = -1;
    function step(n) {
      if (n === shown) return;
      shown = n;
      bars
        .transition()
        .duration(T(850))
        .ease(EASE)
        .delay((d, i) => (d.at === 0 ? T(i * 180) : 0))
        .attrTween("d", function (d) {
          const target = d.at <= n ? d.v : 0;
          const cur = this._v || 0;
          this._v = target;
          return (t) => {
            const v = cur + (target - cur) * t;
            return barPath(x(d.k), y(v), x.bandwidth(), h - y(v), 4);
          };
        });
      vals
        .transition()
        .delay((d) => (d.at <= n ? T(d.at === 0 ? 650 : 550) : 0))
        .duration(T(380))
        .style("opacity", (d) => (d.at <= n ? 1 : 0));
      keys
        .transition()
        .duration(T(380))
        .attr("fill", (d) => (d.at <= n ? c.ink : c.line2));
      brs.forEach((b) =>
        b
          .transition()
          .delay(T(b.datum().at <= n ? 650 : 0))
          .duration(T(380))
          .style("opacity", b.datum().at <= n ? 1 : 0)
      );
    }
    return { step };
  };

  /* ---------- S15: contact rates (hide vs remove) ---------- */
  charts.contact = function (el) {
    const c = C(),
      W = 520,
      H = 205,
      m = { l: 176, r: 62, t: 6, b: 30 };
    const rows = [
      { k: "Home (residue stays)", v: 17.8, col: c.body },
      { k: "View Reset (pixels only)", v: 17.0, col: c.view },
      { k: "World Reset (physics)", v: 2.0, col: c.world },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3.scaleLinear().domain([0, 20]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, h])
      .padding(0.34);
    gridX(g, x, h, 4, (d) => d + "%");
    g.selectAll(".l")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -12)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 14.5)
      .text((d) => d.k);
    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growH(
      b,
      x,
      y,
      (d) => d.v,
      (d, i) => T(220 + i * 200)
    );
    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.v) + 8)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("fill", c.ink)
      .attr("font-size", 18)
      .text((d) => d.v.toFixed(1) + "%");
    fadeIn(v, (d, i) => T(880 + i * 200));
    hover(
      b,
      (d) =>
        `<b>${d.k}</b><br>Physical contact rate with residue: ${d.v}%<br><span class="tip-m">640 matched handoffs; on "open middle drawer → push plate", both Home and View hit 10/10</span>`
    );
  };

  /* ---------- S15: success with vs without touching residue ---------- */
  charts.e0contact = function (el) {
    const c = C(),
      W = 520,
      H = 205,
      m = { l: 176, r: 62, t: 20, b: 30 };
    const rows = [
      { k: "No residue contact", n: 526, v: 93.7, col: c.good },
      { k: "Collided with residue", n: 114, v: 32.5, col: c.world },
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
      .padding(0.36);
    gridX(g, x, h, 5, (d) => d + "%");
    g.append("line").attr("x1", x(98)).attr("x2", x(98)).attr("y1", -10).attr("y2", h).attr("stroke", c.ink2).attr("stroke-dasharray", "4 4");
    g.append("text")
      .attr("x", x(98) - 4)
      .attr("y", -6)
      .attr("text-anchor", "end")
      .attr("fill", c.ink2)
      .attr("font-size", 12)
      .text("Solo baseline 98.0%");
    g.selectAll(".l")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -12)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2 - 4)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 14.5)
      .text((d) => d.k);
    g.selectAll(".n")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -12)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2 + 15)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", c.muted)
      .attr("font-size", 12)
      .text((d) => `${d.n} handoffs`);
    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growH(
      b,
      x,
      y,
      (d) => d.v,
      (d, i) => T(220 + i * 240)
    );
    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => Math.min(x(d.v) + 8, w + 6))
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("fill", c.ink)
      .attr("font-size", 18)
      .text((d) => d.v.toFixed(1) + "%");
    fadeIn(v, (d, i) => T(920 + i * 240));
    hover(
      b,
      (d) =>
        `<b>Re-homed · ${d.k}</b><br>Success rate: ${d.v}% (${d.n} / 640 states)<br><span class="tip-m">Post-hoc per-state split across E0 handoffs</span>`
    );
  };

  /* ---------- S16: Intuitive sorted 9-skill impact chart ---------- */
  charts.drawer_split = function (el) {
    const c = C(),
      W = 600,
      H = 438,
      m = { l: 152, r: 96, t: 38, b: 36 };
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
    const colOf = (d) => (d.grp === "bad" ? c.world : d.grp === "mid" ? c.warn : c.good);
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3.scaleLinear().domain([0, 10]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, h])
      .padding(0.28);

    // Top compact legend
    const lg = svg.append("g").attr("transform", `translate(${m.l},14)`);
    lg.append("rect").attr("x", 0).attr("y", -6).attr("width", 14).attr("height", 10).attr("rx", 2.5).attr("fill", c.world);
    lg.append("text").attr("x", 19).attr("y", 0).attr("dy", "0.35em").attr("fill", c.ink2).attr("font-size", 12.2).text("Drawer open (solid)");
    lg.append("rect")
      .attr("x", 150)
      .attr("y", -6)
      .attr("width", 14)
      .attr("height", 10)
      .attr("rx", 2.5)
      .attr("fill", c.paper2)
      .attr("stroke", c.ink2)
      .attr("stroke-dasharray", "3 2");
    lg.append("text")
      .attr("x", 169)
      .attr("y", 0)
      .attr("dy", "0.35em")
      .attr("fill", c.ink2)
      .attr("font-size", 12.2)
      .text("Drawer closed (dashed: 9–10/10)");

    gridX(g, x, h, 5, (d) => d * 10 + "%");

    // Subtle horizontal separators between the 3 groups (5 broken / 1 mild / 3 spared)
    [4, 5].forEach((idx) => {
      const yy = y(rows[idx].k) + y.bandwidth() + (y.step() - y.bandwidth()) / 2;
      g.append("line")
        .attr("x1", -m.l + 10)
        .attr("x2", w + 84)
        .attr("y1", yy)
        .attr("y2", yy)
        .attr("stroke", c.line2)
        .attr("stroke-dasharray", "4 4")
        .attr("stroke-width", 1);
    });

    // Ghost recovery bar (World Reset baseline: 9/10 or 10/10)
    g.selectAll(".gw")
      .data(rows)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d) => y(d.k))
      .attr("height", y.bandwidth())
      .attr("width", (d) => x(d.world))
      .attr("rx", 4)
      .attr("fill", (d) => (d.grp === "ok" ? "none" : c.paper2))
      .attr("stroke", (d) => (d.grp === "ok" ? "none" : c.line2))
      .attr("stroke-dasharray", "4 3")
      .attr("stroke-width", 1.1);

    // Solid current bar (Drawer open, after Re-homing)
    const bars = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => colOf(d));
    bars
      .attr("d", (d) => barPath(0, y(d.k), 0, y.bandwidth(), 4))
      .transition()
      .delay((d, i) => T(100 + i * 65))
      .duration(T(680))
      .ease(EASE)
      .attrTween("d", (d) => (t) => {
        const bw = Math.max(x(d.home) * t, d.home === 0 ? 5 * t : 0);
        return barPath(0, y(d.k), bw, y.bandwidth(), 4);
      });

    // Skill labels on left
    g.selectAll(".lbl")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -10)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.star ? colOf(d) : c.ink))
      .attr("font-weight", (d) => (d.star ? 700 : 400))
      .attr("font-size", 13.5)
      .text((d) => d.k);

    // Score callouts directly inside/beside each bar
    const vt = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => (d.home >= 8 ? x(d.home) - 8 : Math.max(x(d.home) + 9, 14)))
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", (d) => (d.home >= 8 ? "end" : "start"))
      .attr("fill", (d) => (d.home >= 8 ? "#fff" : colOf(d)))
      .attr("font-weight", 700)
      .attr("font-size", 13)
      .text((d) => (d.grp === "ok" ? `${d.home}/10` : `${d.home}/10  → ${d.world}/10`));
    fadeIn(vt, (d, i) => T(520 + i * 65));

    // Right-side 3 clean group brackets
    const brs = [
      { a: 0, b: 4, txt: "5 Broken", sub: "0–4/10", col: c.world },
      { a: 5, b: 5, txt: "1 Mild", sub: "7/10", col: c.warn },
      { a: 6, b: 8, txt: "3 Spared", sub: "9–10/10", col: c.good },
    ];
    brs.forEach((br) => {
      const y1 = y(rows[br.a].k) + 2;
      const y2 = y(rows[br.b].k) + y.bandwidth() - 2;
      const ym = (y1 + y2) / 2;
      const bx = w + 12;
      if (br.a !== br.b) {
        g.append("path")
          .attr("d", `M${bx},${y1}H${bx + 7}V${y2}H${bx}`)
          .attr("fill", "none")
          .attr("stroke", br.col)
          .attr("stroke-width", 1.8);
      } else {
        g.append("line")
          .attr("x1", bx)
          .attr("x2", bx + 7)
          .attr("y1", ym)
          .attr("y2", ym)
          .attr("stroke", br.col)
          .attr("stroke-width", 1.8);
      }
      g.append("text")
        .attr("x", bx + 13)
        .attr("y", ym - 5)
        .attr("dy", "0.35em")
        .attr("fill", br.col)
        .attr("font-weight", 700)
        .attr("font-size", 14)
        .text(br.txt);
      g.append("text")
        .attr("x", bx + 13)
        .attr("y", ym + 12)
        .attr("dy", "0.35em")
        .attr("fill", c.muted)
        .attr("font-size", 11.5)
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
      (d) =>
        `<b>Open middle drawer → ${d.k}</b><br>Drawer open (re-homed): <b>${d.home}/10</b><br>Drawer closed (World Reset): <b>${d.world}/10</b> (+${
          d.world - d.home
        })`
    );
  };

  /* ---------- Interactive 10x10 heatmap (kept for reference) ---------- */
  charts.heat = function (el) {
    const box = el.querySelector(".heat-svg");
    const btns = el.querySelectorAll("[data-mode]");
    let mode = el.dataset.mode || "world-home";
    function draw() {
      const c = C(),
        W = 604,
        H = 510,
        s = 40,
        m = { l: 148, t: 102 };
      const svg = svgIn(box, W, H);
      const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
      const seq = d3.scaleLinear().domain([0, 1]).range([c.paper2, c.good]).interpolate(d3.interpolateLab);
      const div = d3.scaleLinear().domain([-0.3, 0, 1]).range([c.body, c.paper2, c.world]).interpolate(d3.interpolateLab).clamp(true);
      const val = (d) => (mode === "world-home" ? (d[6] - d[4]) / d[2] : d[mode === "home" ? 4 : 6] / d[2]);
      const fill = (d) => (mode === "world-home" ? div(val(d)) : seq(val(d)));
      if (mode === "world-home")
        [0, 3].forEach((r) =>
          g
            .append("rect")
            .attr("x", -m.l + 2)
            .attr("y", r * s - 1)
            .attr("width", m.l - 4 + 10 * s)
            .attr("height", s + 2)
            .attr("rx", 6)
            .attr("fill", "none")
            .attr("stroke", c.world)
            .attr("stroke-width", 1.4)
            .attr("stroke-dasharray", "4 3")
        );
      for (let i = 0; i < 10; i++) {
        g.append("text")
          .attr("x", -10)
          .attr("y", i * s + s / 2)
          .attr("dy", "0.35em")
          .attr("text-anchor", "end")
          .attr("font-size", 11.8)
          .attr("fill", mode === "world-home" && (i === 0 || i === 3) ? c.ink : c.ink2)
          .text(`${i} ${TASKS[i]}`);
        g.append("text")
          .attr("transform", `translate(${i * s + s / 2 + 4},-10) rotate(-52)`)
          .attr("fill", c.ink2)
          .attr("font-size", 11.8)
          .text(`${i} ${TASKS[i]}`);
      }
      g.append("text")
        .attr("x", -m.l + 4)
        .attr("y", -m.t + 18)
        .attr("fill", c.muted)
        .attr("font-size", 12)
        .text("Rows: Predecessor");
      g.append("text")
        .attr("x", -m.l + 4)
        .attr("y", -m.t + 35)
        .attr("fill", c.muted)
        .attr("font-size", 12)
        .text("Cols: Successor");
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 10; j++)
          if (!MAT.find((d) => d[0] === i && d[1] === j))
            g.append("rect")
              .attr("x", j * s + 2)
              .attr("y", i * s + 2)
              .attr("width", s - 4)
              .attr("height", s - 4)
              .attr("rx", 4)
              .attr("fill", "none")
              .attr("stroke", c.line)
              .attr("stroke-dasharray", "2 3");
      const cells = g
        .selectAll(".cell")
        .data(MAT)
        .enter()
        .append("rect")
        .attr("x", (d) => d[1] * s + 1)
        .attr("y", (d) => d[0] * s + 1)
        .attr("width", s - 2)
        .attr("height", s - 2)
        .attr("rx", 4)
        .attr("fill", fill)
        .style("opacity", 0);
      cells
        .transition()
        .delay((d) => T((d[0] + d[1]) * 24))
        .duration(T(340))
        .style("opacity", 1);
      const label = (d) => {
        if (mode !== "world-home") return d[mode === "home" ? 4 : 6];
        const v = d[6] - d[4];
        return v === 0 ? "" : d3.format("+")(v);
      };
      g.selectAll(".t")
        .data(MAT)
        .enter()
        .append("text")
        .attr("x", (d) => d[1] * s + s / 2)
        .attr("y", (d) => d[0] * s + s / 2)
        .attr("dy", "0.35em")
        .attr("text-anchor", "middle")
        .attr("font-size", 13.5)
        .attr("pointer-events", "none")
        .attr("fill", (d) => (d3.lab(fill(d)).l > 62 ? c.ink : "#ffffff"))
        .text(label);
      hover(
        cells,
        (d) =>
          `<b>${d[0]} ${TASKS[d[0]]}</b> → <b>${d[1]} ${TASKS[d[1]]}</b><br>Direct ${d[3]}/10 · Home ${d[4]}/10 · View ${d[5]}/10 · World ${
            d[6]
          }/10<br><span class="tip-m">${TASKS_EN[d[0]]} → ${TASKS_EN[d[1]]}</span>`
      );
    }
    btns.forEach(
      (b) =>
        (b.onclick = () => {
          mode = b.dataset.mode;
          btns.forEach((x) => x.setAttribute("aria-pressed", x === b));
          draw();
        })
    );
    btns.forEach((x) => x.setAttribute("aria-pressed", x.dataset.mode === mode));
    draw();
  };

  /* ---------- S25 (RQ1): Zero-shot geometric detection + 5-param generalization ---------- */
  charts.rq1_full = function (el) {
    const c = C(),
      W = 680,
      H = 430,
      m = { l: 218, r: 66, t: 62, b: 44 };
    const rows = [
      {
        k: "Collision Detection (Sim)",
        sub: "Direct 3D overlap · 0 training samples",
        v: 0.946,
        col: c.body,
        tip: "<b>0-Parameter 3D Overlap (Sim State)</b><br>AUROC 0.946 [0.919, 0.972] · zero failure training",
      },
      {
        k: "Collision Detection (RGB-D)",
        sub: "Single-view depth · 140/140 exact",
        v: 0.944,
        col: c.good,
        tip: "<b>0-Parameter 3D Overlap (Single-View RGB-D)</b><br>AUROC 0.944 [0.915, 0.970] · within 0.002 of sim truth, 426 ms median",
      },
      {
        k: "Unseen Predecessor Split",
        sub: "Leave-one-predecessor-out (640 states)",
        v: 0.864,
        base: 0.605,
        col: c.world,
        tip: "<b>5-Param Readiness · Unseen Predecessor</b><br>Ours 0.864 vs. Lookup baseline 0.605 (+0.259); removing 3D geometry drops to 0.499",
      },
      {
        k: "Single → Multi-Obstacle",
        sub: "Fit on 1 residue, test on multiple",
        v: 0.971,
        base: 0.79,
        col: c.world,
        tip: "<b>Single-Residue → Multi-Residue</b><br>Ours 0.971 vs. Lookup baseline 0.790 (+0.181)",
      },
      {
        k: "Zero-Drawer → Drawer",
        sub: "Fit on tabletop items only, test drawers",
        v: 0.912,
        base: 0.681,
        col: c.world,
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
      .padding(0.32);
    const bh = y.bandwidth();
    gridX(g, x, h, 5, d3.format(".1f"));
    // Chance line 0.50
    g.append("line")
      .attr("x1", x(0.5))
      .attr("x2", x(0.5))
      .attr("y1", -8)
      .attr("y2", h)
      .attr("stroke", c.fail)
      .attr("stroke-width", 1.2)
      .attr("stroke-dasharray", "3 3");
    g.append("text")
      .attr("x", x(0.5) + 4)
      .attr("y", -12)
      .attr("fill", c.fail)
      .attr("font-size", 12)
      .text("0.50 = Chance (No-Geometry ablation: 0.499)");
    // Divider between 0-param overlap and 5-param readiness
    const yDiv = (y(rows[1].k) + bh + y(rows[2].k)) / 2;
    g.append("line")
      .attr("x1", -m.l + 8)
      .attr("x2", w + 48)
      .attr("y1", yDiv)
      .attr("y2", yDiv)
      .attr("stroke", c.line2)
      .attr("stroke-dasharray", "4 4");
    // Legend
    const lg = svg.append("g").attr("transform", `translate(${m.l},14)`);
    [
      [c.body, "0-Param · Sim", 0],
      [c.good, "0-Param · RGB-D", 112],
      [c.world, "5-Param Readiness", 242],
    ].forEach(([col, t, lx]) => {
      lg.append("rect").attr("x", lx).attr("y", -6).attr("width", 14).attr("height", 11).attr("rx", 2.5).attr("fill", col);
      lg.append("text")
        .attr("x", lx + 18)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 12.2)
        .text(t);
    });
    lg.append("circle").attr("cx", 386).attr("cy", 0).attr("r", 5.5).attr("fill", c.neutral);
    lg.append("text").attr("x", 396).attr("y", 0).attr("dy", "0.35em").attr("fill", c.ink2).attr("font-size", 12.2).text("Lookup");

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
      .attr("fill", c.ink)
      .attr("font-size", 14)
      .attr("font-weight", 600)
      .text((d) => d.k);
    lab
      .append("text")
      .attr("y", 13)
      .attr("text-anchor", "end")
      .attr("fill", c.muted)
      .attr("font-size", 11)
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
    b.attr("d", hbarPath(0, 0, 0, bh, 4))
      .transition()
      .delay((d, i) => T(200 + i * 140))
      .duration(T(800))
      .ease(EASE)
      .attrTween("d", (d) => (t) => hbarPath(0, 0, x(0.45 + (d.v - 0.45) * t), bh, 4));

    const dots = rg.filter((d) => d.base != null).append("g");
    dots
      .append("circle")
      .attr("cx", (d) => x(d.base))
      .attr("cy", bh / 2)
      .attr("r", 6.5)
      .attr("fill", c.neutral)
      .attr("stroke", c.paper)
      .attr("stroke-width", 2);
    dots
      .append("text")
      .attr("x", (d) => x(d.base) - 11)
      .attr("y", bh / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", "#fff")
      .attr("font-size", 12.5)
      .text((d) => d.base.toFixed(2));
    fadeIn(dots, T(850));

    const vals = rg
      .append("text")
      .attr("x", (d) => x(d.v) + 8)
      .attr("y", bh / 2)
      .attr("dy", "0.35em")
      .attr("fill", c.ink)
      .attr("font-size", 17.5)
      .attr("font-weight", 600)
      .text((d) => d.v.toFixed(3));
    fadeIn(vals, (d, i) => T(540 + i * 90));
    g.append("text")
      .attr("x", w / 2)
      .attr("y", h + 36)
      .attr("text-anchor", "middle")
      .attr("fill", c.muted)
      .attr("font-size", 13)
      .text("AUROC (higher is better)");
    hover(rg, (d) => d.tip);
  };

  /* ---------- S26 (RQ2a): Envelope vs Frontier VLMs grouped bar ---------- */
  charts.rq2_vlm = function (el) {
    const c = C(),
      W = 560,
      H = 368,
      m = { l: 48, r: 58, t: 58, b: 56 };
    const groups = [
      {
        g: "Global Readiness\nWill skill succeed?",
        vals: [
          { k: "Skill Envelope", v: 0.902, col: c.good },
          { k: "Qwen4-Max", v: 0.793, col: c.view },
          { k: "Qwen3.8-27B", v: 0.724, col: c.neutral },
          { k: "GLM-5.3-Flash", v: 0.701, col: c.line2 },
        ],
      },
      {
        g: "Same-Scene Ranking\nWhich skill hits?",
        vals: [
          { k: "Skill Envelope", v: 0.834, col: c.good },
          { k: "Qwen4-Max", v: 0.666, col: c.view },
          { k: "Qwen3.8-27B", v: 0.606, col: c.neutral },
          { k: "GLM-5.3-Flash", v: 0.56, col: c.line2 },
        ],
      },
      {
        g: "Collision Alert\nContact prediction",
        vals: [
          { k: "Skill Envelope", v: 0.961, col: c.good },
          { k: "Qwen4-Max", v: 0.866, col: c.view },
          { k: "Qwen3.8-27B", v: 0.802, col: c.neutral },
          { k: "GLM-5.3-Flash", v: 0.814, col: c.line2 },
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
    g.append("text").attr("x", -38).attr("y", -10).attr("fill", c.muted).attr("font-size", 11.5).text("AUROC (higher is better)");
    g.append("line")
      .attr("x1", 0)
      .attr("x2", w)
      .attr("y1", y(0.5))
      .attr("y2", y(0.5))
      .attr("stroke", c.fail)
      .attr("stroke-dasharray", "3 3")
      .attr("stroke-width", 1.1);
    g.append("text")
      .attr("x", w + 5)
      .attr("y", y(0.5))
      .attr("dy", "0.35em")
      .attr("text-anchor", "start")
      .attr("fill", c.fail)
      .attr("font-size", 11.2)
      .text("0.50 rand");

    const leg = [
      ["Skill Envelope", c.good],
      ["Qwen4-Max", c.view],
      ["Qwen3.8-27B", c.neutral],
      ["GLM-5.3-Flash", c.line2],
    ];
    const lg = svg.append("g").attr("transform", `translate(${m.l},18)`);
    leg.forEach(([t, col], i) => {
      lg.append("rect")
        .attr("x", i * 124)
        .attr("y", -6)
        .attr("width", 13)
        .attr("height", 11)
        .attr("rx", 2.5)
        .attr("fill", col);
      lg.append("text")
        .attr("x", i * 124 + 17)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 12)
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
        .attr("fill", (d) => d.col)
        .attr("d", (d) => barPath(x1(d.k), h, x1.bandwidth(), 0, 4));
      b.transition()
        .delay((d, i) => T(200 + gi * 180 + i * 90))
        .duration(T(800))
        .ease(EASE)
        .attrTween("d", (d) => (t) => {
          const v = 0.4 + (d.v - 0.4) * t;
          return barPath(x1(d.k), y(v), x1.bandwidth(), h - y(v), 4);
        });
      const vt = gg
        .selectAll("text")
        .data(grp.vals)
        .enter()
        .append("text")
        .attr("x", (d) => x1(d.k) + x1.bandwidth() / 2)
        .attr("y", (d) => y(d.v) - 7)
        .attr("text-anchor", "middle")
        .attr("fill", (d) => (d.col === c.good ? c.good : c.ink2))
        .attr("font-size", 11.4)
        .attr("font-weight", (d) => (d.col === c.good ? 700 : 400))
        .text((d) => d.v.toFixed(2));
      fadeIn(vt, T(850 + gi * 180));
      hover(
        b,
        (d) =>
          `<b>${grp.g.replace("\n", " · ")} · ${d.k}</b><br>AUROC = ${d.v.toFixed(
            3
          )}<br><span class="tip-m">429 matched held-out handoffs (A2 image + text prompt; text-only GLM within-scene = 0.500)</span>`
      );
      grp.g.split("\n").forEach((line, li) => {
        g.append("text")
          .attr("x", x0(grp.g) + x0.bandwidth() / 2)
          .attr("y", h + 21 + li * 17)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? c.ink : c.muted)
          .attr("font-weight", li === 0 ? 600 : 400)
          .attr("font-size", li === 0 ? 12.6 : 11.4)
          .text(line);
      });
    });
  };

  /* ---------- S26 (RQ2a): 9-successor matrix after open middle drawer ---------- */
  charts.rq2_matrix = function (el) {
    const c = C(),
      W = 548,
      H = 368,
      m = { l: 112, r: 12, t: 36, b: 78 };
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

    // Dual-zone background tint (Blocked vs Clear)
    const xSplit = (x(rows[5].k) + bw + x(rows[6].k)) / 2;
    g.append("rect")
      .attr("x", 0)
      .attr("y", -26)
      .attr("width", xSplit - 3)
      .attr("height", 274)
      .attr("rx", 8)
      .attr("fill", "#C6613F")
      .attr("fill-opacity", 0.05);
    g.append("rect")
      .attr("x", xSplit + 3)
      .attr("y", -26)
      .attr("width", w - xSplit - 3)
      .attr("height", 274)
      .attr("rx", 8)
      .attr("fill", "#5F7D3A")
      .attr("fill-opacity", 0.07);
    g.append("line")
      .attr("x1", xSplit)
      .attr("x2", xSplit)
      .attr("y1", -26)
      .attr("y2", 248)
      .attr("stroke", c.line2)
      .attr("stroke-width", 1.4)
      .attr("stroke-dasharray", "4 3");

    // Zone headers
    g.append("text")
      .attr("x", xSplit / 2)
      .attr("y", -10)
      .attr("text-anchor", "middle")
      .attr("fill", c.world)
      .attr("font-size", 12.2)
      .attr("font-weight", 700)
      .text("Physically collides (10/10)");
    g.append("text")
      .attr("x", (xSplit + w) / 2)
      .attr("y", -10)
      .attr("text-anchor", "middle")
      .attr("fill", c.good)
      .attr("font-size", 12.2)
      .attr("font-weight", 700)
      .text("Clear (0–1/10)");

    // Track 1: Re-homed success (/10)
    const yS = d3.scaleLinear().domain([0, 10]).range([76, 12]);
    g.append("text")
      .attr("x", -10)
      .attr("y", 44)
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 12.6)
      .attr("font-weight", 600)
      .text("Re-homed");
    g.append("text").attr("x", -10).attr("y", 60).attr("text-anchor", "end").attr("fill", c.muted).attr("font-size", 11).text("success (/10)");
    const b1 = g
      .selectAll(".bs")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => (d.home <= 4 ? c.world : c.good))
      .attr("d", (d) => barPath(x(d.k), yS(Math.max(d.home, 0.4)), bw, 76 - yS(Math.max(d.home, 0.4)), 3));
    g.selectAll(".ts")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + bw / 2)
      .attr("y", (d) => yS(Math.max(d.home, 0.4)) - 4)
      .attr("text-anchor", "middle")
      .attr("fill", c.ink2)
      .attr("font-size", 11.8)
      .text((d) => d.home);

    // Track 2: 3D Overlap (cm³)
    const yO = d3.scaleSqrt().domain([0, 520]).range([160, 96]);
    g.append("text")
      .attr("x", -10)
      .attr("y", 124)
      .attr("text-anchor", "end")
      .attr("fill", c.good)
      .attr("font-size", 12.6)
      .attr("font-weight", 700)
      .text("3D Overlap");
    g.append("text").attr("x", -10).attr("y", 141).attr("text-anchor", "end").attr("fill", c.muted).attr("font-size", 11).text("cm³ (Ours ✓)");
    const b2 = g
      .selectAll(".bo")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => (d.safe ? c.good : c.world))
      .attr("d", (d) => barPath(x(d.k), yO(Math.max(d.ov, 4)), bw, 160 - yO(Math.max(d.ov, 4)), 3));
    g.selectAll(".to")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + bw / 2)
      .attr("y", (d) => yO(Math.max(d.ov, 4)) - 4)
      .attr("text-anchor", "middle")
      .attr("fill", (d) => (d.safe ? c.good : c.world))
      .attr("font-size", 11.2)
      .attr("font-weight", 600)
      .text((d) => (d.ov >= 10 ? Math.round(d.ov) : d.ov.toFixed(0)));

    // Crisp Ours callout pill in right headroom of Track 2
    const rxMid = (xSplit + 3 + w) / 2;
    g.append("rect")
      .attr("x", xSplit + 7)
      .attr("y", 98)
      .attr("width", w - xSplit - 12)
      .attr("height", 24)
      .attr("rx", 12)
      .attr("fill", "#EEF4E6")
      .attr("stroke", c.good)
      .attr("stroke-width", 1.2);
    g.append("text")
      .attr("x", rxMid)
      .attr("y", 114)
      .attr("text-anchor", "middle")
      .attr("fill", "#3E5623")
      .attr("font-size", 10.8)
      .attr("font-weight", 700)
      .text("✓ Clear (0–6 cm³)");

    // Track 3: Qwen4-Max flags (/7)
    g.append("text")
      .attr("x", -10)
      .attr("y", 210)
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 12.6)
      .attr("font-weight", 700)
      .text("Qwen4-Max");
    g.append("text").attr("x", -10).attr("y", 226).attr("text-anchor", "end").attr("fill", c.muted).attr("font-size", 11).text("flags blocked (/7)");

    g.append("text")
      .attr("x", xSplit / 2)
      .attr("y", 186)
      .attr("text-anchor", "middle")
      .attr("fill", "#7A728A")
      .attr("font-size", 10.8)
      .attr("font-weight", 600)
      .text("Flags all 6 (42/42 · sees drawer)");

    const fpX = x(rows[6].k) - 4;
    const fpW = x(rows[8].k) + bw + 4 - fpX;
    g.append("rect")
      .attr("x", fpX)
      .attr("y", 171)
      .attr("width", fpW)
      .attr("height", 64)
      .attr("rx", 9)
      .attr("fill", "#C43E2F")
      .attr("fill-opacity", 0.1)
      .attr("stroke", "#C43E2F")
      .attr("stroke-width", 1.6)
      .attr("stroke-dasharray", "4 2.5");
    g.append("text")
      .attr("x", fpX + fpW / 2)
      .attr("y", 186)
      .attr("text-anchor", "middle")
      .attr("fill", "#B82E20")
      .attr("font-size", 11)
      .attr("font-weight", 700)
      .text("✗ 20/21 FP (95%)");

    const b3 = g
      .selectAll(".bq")
      .data(rows)
      .enter()
      .append("rect")
      .attr("x", (d) => x(d.k) + 2)
      .attr("y", 197)
      .attr("width", bw - 4)
      .attr("height", 29)
      .attr("rx", 6)
      .attr("fill", (d) => (d.safe ? "#C43E2F" : "#A99EC0"))
      .attr("stroke", (d) => (d.safe ? "#8E2014" : "none"))
      .attr("stroke-width", (d) => (d.safe ? 1 : 0));
    g.selectAll(".tq")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + bw / 2)
      .attr("y", 216)
      .attr("text-anchor", "middle")
      .attr("fill", "#fff")
      .attr("font-size", (d) => (d.safe ? 12.5 : 13))
      .attr("font-weight", 700)
      .text((d) => (d.safe ? `${d.qwen}✗` : `${d.qwen}`));

    // X-axis rotated labels
    g.selectAll(".xl")
      .data(rows)
      .enter()
      .append("text")
      .attr("transform", (d) => `translate(${x(d.k) + bw / 2 + 3}, 254) rotate(-36)`)
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.safe ? "#3E5623" : c.ink2))
      .attr("font-weight", (d) => (d.safe ? 600 : 400))
      .attr("font-size", 11.4)
      .text((d) => d.k);

    const tipFn = (d) =>
      `<b>Open middle drawer → ${d.k}</b><br>Physics: ${d.hit}/10 hits · Re-homed: ${d.home}/10<br>3D Overlap (Ours): <b>${d.ov.toFixed(
        1
      )} cm³</b> (${d.safe ? "Clear ✓" : "Blocked ✓"})<br>Qwen4-Max flags: <b>${d.qwen}/7</b> (${
        d.safe ? '<span style="color:#C43E2F">False Positive ✗</span>' : "Flagged"
      })`;
    hover(b1, tipFn);
    hover(b2, tipFn);
    hover(b3, tipFn);
  };

  /* ---------- S27 (RQ2b): Post-recovery successor success ---------- */
  charts.rq2_recovery = function (el) {
    const c = C(),
      W = 700,
      H = 278,
      m = { l: 42, r: 10, t: 54, b: 46 };
    const groups = [
      {
        g: "Middle Drawer Blocking\n(90 fresh seams)",
        zone: "drawer",
        bars: [
          { k: "Re-homed only", v: 38.9, col: c.neutral, note: "35/90 · execute successor directly" },
          { k: "Reactive (after hit)", v: 84.4, col: c.body, note: "76/90 · stop on contact, close drawer, retry" },
          { k: "Ours (proactive code)", v: 95.6, col: c.good, note: "86/90 · +2.2 pts vs Oracle (95% CI [−2.2, +7.8], matches)" },
          { k: "Privileged World Reset (Oracle)", v: 93.3, col: c.world, note: "84/90 · simulator teleports drawer closed" },
        ],
      },
      {
        g: "Plate Blocking\n(20 · FREE push)",
        zone: "free",
        bars: [
          { k: "Re-homed only", v: 45.0, col: c.neutral, note: "9/20 · execute successor directly" },
          { k: "Placebo Wait (no clearing)", v: 40.0, col: c.fail, note: "8/20 · same wait + re-home without moving plate" },
          { k: "Ours (FREE safe push)", v: 80.0, col: c.good, note: "16/20 · +35.0 pts vs Re-homed (p = 0.039), 547 ms median" },
          { k: "Privileged World Reset (Oracle)", v: 90.0, col: c.world, note: "18/20 · simulator teleports plate away" },
        ],
      },
      {
        g: "All Tabletop Free Objects\n(71 · FREE clear)",
        zone: "free",
        bars: [
          { k: "Re-homed only", v: 80.3, col: c.neutral, note: "57/71 · plate + cream cheese + bowl pooled" },
          { k: "Placebo Wait (no clearing)", v: 78.9, col: c.fail, note: "56/71 · rules out time/re-home confounds" },
          { k: "Ours (FREE safe clear)", v: 94.4, col: c.good, note: "67/71 · +14.1 pts vs Re-homed (p = 0.0063)" },
          { k: "Privileged World Reset (Oracle)", v: 97.2, col: c.world, note: "69/71 · simulator teleports obstacles away" },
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

    // Clean 5-item legend
    const leg = [
      ["Re-homed only", c.neutral, 0],
      ["Reactive (after hit)", c.body, 108],
      ["Placebo Wait", c.fail, 236],
      ["Ours (proactive)", c.good, 336],
      ["Privileged World Reset (Oracle)", c.world, 452],
    ];
    const lg = svg.append("g").attr("transform", `translate(${m.l - 12},14)`);
    leg.forEach(([t, col, lx]) => {
      lg.append("rect").attr("x", lx).attr("y", -6).attr("width", 11).attr("height", 10).attr("rx", 2.5).attr("fill", col);
      lg.append("text")
        .attr("x", lx + 15)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 11)
        .text(t);
    });

    // Subtle zone backgrounds & divider
    const g0x = x0(groups[0].g),
      g1x = x0(groups[1].g),
      g2x = x0(groups[2].g),
      bw0 = x0.bandwidth();
    const xDiv = (g0x + bw0 + g1x) / 2;
    g.append("rect")
      .attr("x", g0x - 8)
      .attr("y", -22)
      .attr("width", bw0 + 16)
      .attr("height", h + 22)
      .attr("rx", 8)
      .attr("fill", c.body)
      .attr("fill-opacity", 0.045);
    g.append("rect")
      .attr("x", g1x - 8)
      .attr("y", -22)
      .attr("width", g2x + bw0 - g1x + 16)
      .attr("height", h + 22)
      .attr("rx", 8)
      .attr("fill", c.good)
      .attr("fill-opacity", 0.045);
    g.append("line")
      .attr("x1", xDiv)
      .attr("x2", xDiv)
      .attr("y1", -22)
      .attr("y2", h)
      .attr("stroke", c.line2)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "4 3");
    g.append("text")
      .attr("x", g0x + bw0 / 2)
      .attr("y", -8)
      .attr("text-anchor", "middle")
      .attr("fill", c.body)
      .attr("font-size", 11.2)
      .attr("font-weight", 700)
      .text("Drawer · Proactive vs. Reactive");
    g.append("text")
      .attr("x", (g1x + g2x + bw0) / 2)
      .attr("y", -8)
      .attr("text-anchor", "middle")
      .attr("fill", c.good)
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
        .attr("fill", (d) => d.col)
        .attr("d", (d) => barPath(x1(d.k), h, x1.bandwidth(), 0, 3.5));
      b.transition()
        .delay((d, i) => T(140 + gi * 100 + i * 50))
        .duration(T(680))
        .ease(EASE)
        .attrTween("d", (d) => (t) => {
          const v = Math.max(d.v * t, d.v > 0 ? 1.2 * t : 0);
          return barPath(x1(d.k), y(v), x1.bandwidth(), h - y(v), 3.5);
        });
      const vt = gg
        .selectAll("text")
        .data(grp.bars)
        .enter()
        .append("text")
        .attr("x", (d) => x1(d.k) + x1.bandwidth() / 2)
        .attr("y", (d) => y(d.v) - 5)
        .attr("text-anchor", "middle")
        .attr("fill", (d) => (d.col === c.good ? c.good : c.ink2))
        .attr("font-size", 11.2)
        .attr("font-weight", (d) => (d.col === c.good ? 700 : 500))
        .text((d) => d.v.toFixed(1) + "%");
      fadeIn(vt, T(650 + gi * 100));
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
          .attr("fill", li === 0 ? c.ink : c.muted)
          .attr("font-weight", li === 0 ? 600 : 400)
          .attr("font-size", li === 0 ? 12.2 : 11)
          .text(line);
      });
    });
  };

  /* ---------- S28 (RQ3): Multi-step chains & cross-LLM convergence ---------- */
  charts.rq3_chains = function (el) {
    const c = C(),
      W = 640,
      H = 370,
      m = { l: 214, r: 78, t: 34, b: 36 };
    const rows = [
      { k: "Random order (re-homed)", v: 29.7, col: c.world, tip: "Baseline B1: 29.7% across 128 drawer-bearing 3–4 step chains" },
      { k: "Tool-Free (GLM-5.3-Flash)", v: 82.0, col: c.neutral, tip: "GLM-5.3-Flash without 3D tools: 82.0% (105/128 · 27 chain-end redos)" },
      { k: "Tool-Free (Qwen4-Max)", v: 85.9, col: c.fail, tip: "Qwen4-Max without 3D tools: 85.9% (110/128 · 75.8% first-pass · 16 redos)" },
      { k: "+ 3D Tools (GLM-5.3-Flash)", v: 91.4, col: c.body, tip: "GLM-5.3-Flash + 3D tools: 82.0% → 91.4% (+9.4 pts, p = 0.029, 0 redos)" },
      {
        k: "+ 3D Tools (Qwen4-Max)",
        v: 91.4,
        col: c.body,
        tip: "Qwen4-Max + 3D tools: converges to exact 91.4% (−26.8% latency, −12.3% cost, 0 redos)",
      },
      {
        k: "Ours · Determ. Plan+Fix",
        v: 93.8,
        col: c.good,
        tip: "Deterministic constrained ordering + 3D recovery: 93.8% (120/128 · two-drawer 0/32 → 28/32)",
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

    // World Reset reference dashed line (90.6%)
    g.append("line")
      .attr("x1", x(90.6))
      .attr("x2", x(90.6))
      .attr("y1", -12)
      .attr("y2", h)
      .attr("stroke", c.world)
      .attr("stroke-width", 1.4)
      .attr("stroke-dasharray", "4 3");
    g.append("text")
      .attr("x", x(90.6))
      .attr("y", -16)
      .attr("text-anchor", "middle")
      .attr("fill", c.world)
      .attr("font-size", 12)
      .attr("font-weight", 600)
      .text("Privileged World Reset 90.6%");

    g.selectAll(".l")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -12)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.col === c.good || d.col === c.body ? c.ink : c.ink2))
      .attr("font-weight", (d) => (d.col === c.good || d.col === c.body ? 600 : 400))
      .attr("font-size", 13.8)
      .text((d) => d.k);

    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col);
    growH(
      b,
      x,
      y,
      (d) => d.v,
      (d, i) => T(120 + i * 95)
    );

    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.v) + 8)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("fill", c.ink)
      .attr("font-size", 15.5)
      .attr("font-weight", (d) => (d.v >= 91 ? 700 : 400))
      .attr("paint-order", "stroke")
      .attr("stroke", c.paper)
      .attr("stroke-width", 4)
      .text((d) => d.v.toFixed(1) + "%");
    fadeIn(v, (d, i) => T(580 + i * 95));
    hover(b, (d) => `<b>${d.k}</b>: ${d.v.toFixed(1)}%<br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- S29 (RQ4): Stacked latency breakdown (5.60x speedup) ---------- */
  charts.rq4_latency = function (el) {
    const c = C(),
      W = 680,
      H = 312,
      m = { l: 204, r: 146, t: 48, b: 44 };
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
      { k: "llm", label: "LLM wait", col: c.warn },
      { k: "vlm", label: "VLM wait", col: c.world },
      { k: "tool", label: "3D Depth (≤1s)", col: c.good },
      { k: "robot", label: "Robot exec", col: c.body },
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
    gridX(g, x, h, 5, (d) => d + " s");

    const legX = [0, 94, 190, 322];
    const lg = svg.append("g").attr("transform", `translate(${m.l - 12},16)`);
    segs.forEach((s, i) => {
      lg.append("rect").attr("x", legX[i]).attr("y", -6).attr("width", 13).attr("height", 11).attr("rx", 2.5).attr("fill", s.col);
      lg.append("text")
        .attr("x", legX[i] + 17)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 12)
        .text(s.label);
    });

    const lab = g
      .selectAll(".l")
      .data(rows)
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(-12,${y(d.k) + y.bandwidth() / 2})`);
    lab
      .append("text")
      .attr("y", -6)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.hi ? c.good : c.ink))
      .attr("font-weight", (d) => (d.hi ? 700 : 600))
      .attr("font-size", 13.8)
      .text((d) => d.k);
    lab
      .append("text")
      .attr("y", 11)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", c.muted)
      .attr("font-size", 11)
      .text((d) => d.sub);

    rows.forEach((r, ri) => {
      let cur = 0;
      const rg = g.append("g").attr("transform", `translate(0,${y(r.k)})`);
      segs.forEach((s) => {
        const val = r[s.k];
        if (val <= 0.01) return;
        const x0 = x(cur),
          ww = Math.max(x(cur + val) - x0, s.k === "tool" ? 4 : 1);
        const rect = rg.append("rect").attr("x", x0).attr("y", 0).attr("height", y.bandwidth()).attr("fill", s.col).attr("width", 0);
        rect
          .transition()
          .delay(T(160 + ri * 150))
          .duration(T(720))
          .ease(EASE)
          .attr("width", ww);
        hover(
          rect,
          () =>
            `<b>${r.k} · ${s.label}</b><br>Wall-clock: <b>${val.toFixed(1)} s</b> (${((val / r.total) * 100).toFixed(
              1
            )}%)<br><span class="tip-m">Matched all-succeeding chains (n = 88)</span>`
        );
        cur += val;
      });
      rg.append("rect")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", x(r.total))
        .attr("height", y.bandwidth())
        .attr("rx", 3)
        .attr("fill", "none")
        .attr("stroke", c.ink2)
        .attr("stroke-width", 0.7)
        .attr("pointer-events", "none");
      const txt = rg.append("g");
      txt
        .append("text")
        .attr("x", x(r.total) + 10)
        .attr("y", y.bandwidth() / 2 - 6)
        .attr("dy", "0.35em")
        .attr("fill", r.hi ? c.good : c.ink)
        .attr("font-size", 17)
        .attr("font-weight", 700)
        .text(`${Math.round(r.total)} s`);
      txt
        .append("text")
        .attr("x", x(r.total) + 10)
        .attr("y", y.bandwidth() / 2 + 12)
        .attr("dy", "0.35em")
        .attr("fill", r.hi ? c.good : c.muted)
        .attr("font-size", 11.6)
        .attr("font-weight", r.hi ? 600 : 400)
        .text(r.badge);
      fadeIn(txt, T(560 + ri * 150));
    });
    g.append("text")
      .attr("x", w / 2)
      .attr("y", h + 35)
      .attr("text-anchor", "middle")
      .attr("fill", c.muted)
      .attr("font-size", 12)
      .text("Mean wall-clock time per 3–4 step chain (s, matched succeeding n = 88)");
  };

  /* ---------- S30 (RQ5): BOSS-44 cross-benchmark & policy transfer ---------- */
  charts.rq5_boss = function (el) {
    const c = C(),
      W = 440,
      H = 310,
      m = { l: 44, r: 16, t: 40, b: 56 };
    const rows = [
      {
        k: "Tool-Free Agent\n(BC-ViT-T)",
        v: 25.7,
        frac: "9 / 35",
        col: c.neutral,
        tip: "BOSS-44 held-out suite (35 chains · BC-ViT-T): 25.7%, 51 repairs, 18 redos",
      },
      {
        k: "Ours\n(+ 3D Envelopes)",
        v: 60.0,
        frac: "21 / 35",
        col: c.good,
        tip: "BOSS-44 held-out suite (35 chains): 60.0% (+34.3 pts, p = 0.0075), zero regressions across all 4 scenes",
      },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, w])
      .padding(0.38);
    const y = d3.scaleLinear().domain([0, 92]).range([h, 0]);
    gridY(g, y, w, 5, (d) => d + "%");

    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("path")
      .attr("fill", (d) => d.col)
      .attr("d", (d) => barPath(x(d.k), h, x.bandwidth(), 0, 5));
    b.transition()
      .delay((d, i) => T(160 + i * 200))
      .duration(T(750))
      .ease(EASE)
      .attrTween("d", (d) => (t) => barPath(x(d.k), y(d.v * t), x.bandwidth(), h - y(d.v * t), 5));

    const v = g
      .selectAll(".v")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 24)
      .attr("text-anchor", "middle")
      .attr("fill", (d) => (d.col === c.good ? c.good : c.ink))
      .attr("font-size", 28)
      .attr("font-weight", 600)
      .text((d) => d.v.toFixed(1) + "%");
    const vf = g
      .selectAll(".vf")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 6)
      .attr("text-anchor", "middle")
      .attr("fill", c.muted)
      .attr("font-size", 13)
      .text((d) => `(${d.frac})`);
    fadeIn(v, (d, i) => T(620 + i * 200));
    fadeIn(vf, (d, i) => T(680 + i * 200));

    const x1 = x(rows[0].k) + x.bandwidth() / 2,
      x2 = x(rows[1].k) + x.bandwidth() / 2;
    const ann = g.append("g");
    ann
      .append("path")
      .attr("d", `M${x1},${y(25.7) - 52}V${y(86)}H${x2}V${y(60.0) - 52}`)
      .attr("fill", "none")
      .attr("stroke", c.world)
      .attr("stroke-width", 1.6)
      .attr("stroke-dasharray", "4 3");
    ann
      .append("text")
      .attr("x", (x1 + x2) / 2)
      .attr("y", y(86) - 9)
      .attr("text-anchor", "middle")
      .attr("fill", c.world)
      .attr("font-size", 15.5)
      .attr("font-weight", 700)
      .text("+34.3 pts  (p = 0.0075)");
    fadeIn(ann, T(960));

    rows.forEach((r) => {
      r.k.split("\n").forEach((line, li) => {
        g.append("text")
          .attr("x", x(r.k) + x.bandwidth() / 2)
          .attr("y", h + 22 + li * 17)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? c.ink : c.muted)
          .attr("font-size", li === 0 ? 14 : 12)
          .text(line);
      });
    });
    hover(b, (d) => `<b>${d.k.replace("\n", " ")}</b><br>Completion: ${d.v.toFixed(1)}% (${d.frac})<br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- Stage-2 Roadmap Gantt (kept for reference) ---------- */
  charts.gantt_s2 = function (el) {
    const c = C(),
      W = 1136,
      H = 236,
      m = { l: 310, r: 108, t: 28, b: 22 };
    const p = d3.timeParse("%Y-%m-%d");
    const rows = [
      { k: "Track 1 · BOSS CH3 Official Chains (RUN_065)", s: "2026-11-26", e: "2026-12-03", col: c.world, tag: "● Active" },
      { k: "Track 2 · OpenVLA-OFT Cross-Policy Matrix", s: "2026-12-04", e: "2026-12-16", col: c.body, tag: "Q2 · 2nd VLA" },
      { k: "Track 3 · BEHAVIOR-1K Clutter Phase Map", s: "2026-12-16", e: "2027-01-05", col: c.body, tag: "Q2 · 6–10 steps" },
      { k: "Track 4 · 3D-Verified Recovery Code Lib", s: "2027-01-05", e: "2027-01-25", col: c.view, tag: "Q3 · ASPIRE" },
      { k: "Track 5 · PiPER+Pika Real RGB-D Loop", s: "2026-12-05", e: "2027-02-15", col: c.good, tag: "Q1 · Hardware" },
      { k: "Phase II · Extension Charter Response", s: "2027-02-26", e: "2027-04-16", col: c.neutral, tag: "7-wk buffer" },
    ];
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const x = d3
      .scaleTime()
      .domain([p("2026-11-24"), p("2027-04-20")])
      .range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((d) => d.k))
      .range([0, h])
      .padding(0.28);
    const ax = g.append("g").call(d3.axisTop(x).ticks(d3.timeMonth.every(1)).tickFormat(d3.timeFormat("%Y/%m")).tickSize(-h).tickPadding(6));
    ax.selectAll("line").attr("stroke", c.line);
    ax.select(".domain").remove();
    ax.selectAll("text").attr("fill", c.muted).attr("font-size", 12.5);

    [
      ["2026-12-04", "Stage-1 Deadline", c.world, "start", 4],
      ["2027-02-26", "Decision & Charter", c.ink, "start", 4],
      ["2027-04-16", "Stage-2 Final", c.good, "end", -5],
    ].forEach(([d, t, col, anc, dx]) => {
      g.append("line")
        .attr("x1", x(p(d)))
        .attr("x2", x(p(d)))
        .attr("y1", 0)
        .attr("y2", h)
        .attr("stroke", col)
        .attr("stroke-width", 1.3)
        .attr("stroke-dasharray", "3 3");
      g.append("text")
        .attr("x", x(p(d)) + dx)
        .attr("y", h + 10)
        .attr("text-anchor", anc)
        .attr("fill", col)
        .attr("font-size", 11.5)
        .attr("font-weight", 600)
        .text(t);
    });

    g.selectAll(".l")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -12)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 13.4)
      .text((d) => d.k);

    const b = g
      .selectAll(".b")
      .data(rows)
      .enter()
      .append("rect")
      .attr("x", (d) => x(p(d.s)))
      .attr("y", (d) => y(d.k))
      .attr("height", y.bandwidth())
      .attr("rx", 4)
      .attr("fill", (d) => d.col)
      .attr("width", 0);
    b.transition()
      .delay((d, i) => T(180 + i * 80))
      .duration(T(680))
      .ease(EASE)
      .attr("width", (d) => Math.max(8, x(p(d.e)) - x(p(d.s))));

    const tg = g
      .selectAll(".tg")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", (d) => (d.col === c.good ? x(p(d.e)) - 10 : x(p(d.e)) + 8))
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", (d) => (d.col === c.good ? "end" : "start"))
      .attr("fill", (d) => (d.col === c.good ? "#ffffff" : d.col === c.neutral ? c.muted : d.col))
      .attr("font-size", 12)
      .attr("font-weight", 600)
      .text((d) => d.tag);
    fadeIn(tg, T(650));

    hover(b, (d) => `<b>${d.k}</b><br>${d.s} → ${d.e}<br><span class="tip-m">${d.tag} (Stage-2 Roadmap v2.0)</span>`);
  };

  function stepCount(slide) {
    if (location.search.includes("nofrag")) return 99;
    return slide ? slide.querySelectorAll(".fragment.visible[data-step]").length : 0;
  }

  window.DeckCharts = {
    render(slide) {
      if (!slide || typeof d3 === "undefined") return;
      slide.querySelectorAll("[data-chart]").forEach((el) => {
        try {
          el._chart = charts[el.dataset.chart](el);
          if (el._chart && el._chart.step) el._chart.step(stepCount(slide));
        } catch (e) {
          console.error(el.dataset.chart, e);
        }
      });
    },
    renderAll() {
      if (typeof d3 === "undefined") return;
      document.querySelectorAll("[data-chart]").forEach((el) => {
        try {
          el._chart = charts[el.dataset.chart](el);
          if (el._chart && el._chart.step) el._chart.step(stepCount(el.closest("section")));
        } catch (e) {
          console.error(el.dataset.chart, e);
        }
      });
    },
    step(slide) {
      if (!slide) return;
      slide.querySelectorAll("[data-chart]").forEach((el) => {
        if (el._chart && el._chart.step) el._chart.step(stepCount(slide));
      });
    },
  };
})();
