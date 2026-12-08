/* Interactive D3.js charts for "VLAs Execute, Code Recovers" RSS 2027 Stage-1 + Stage-2 Group Meeting Deck.
   Paper-and-ink academic aesthetic (Source Serif 4 + Noto Serif SC), semantic color discipline:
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
    "开中层抽屉",
    "碗放灶上",
    "酒瓶放柜顶",
    "开顶层抽屉放碗",
    "碗放柜顶",
    "推盘子到灶前",
    "奶酪放进碗",
    "打开灶",
    "碗放盘子上",
    "酒瓶放酒架",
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
        v >= 1e8
          ? (v / 1e8).toFixed(1).replace(/\.0$/, "") + " 亿"
          : v >= 1e4
            ? (v / 1e4).toFixed(v >= 1e5 ? 0 : 1).replace(/\.0$/, "") + " 万"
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
        .range([0, W - 10]);
      const rows = [
        { k: "端到端要录的长程组合（种）", v: tasks, col: c.world },
        { k: "技能组合只需录的原子技能（个）", v: N, col: c.good },
      ];
      rows.forEach((r, i) => {
        const yy = 20 + i * 44;
        svg
          .append("text")
          .attr("x", 0)
          .attr("y", yy - 6)
          .attr("fill", c.ink2)
          .attr("font-size", 14)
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
            .tickFormat((d) => ({ 1: "1", 1e3: "千", 1e6: "百万", 1e9: "十亿", 1e12: "万亿" })[d])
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

  /* ---------- S04: end-to-end seen vs unseen combos (RoboCombine) ---------- */
  charts.e2e = function (el) {
    const c = C(),
      W = 450,
      H = 240,
      m = { l: 42, r: 10, t: 36, b: 38 };
    const rows = [
      { k: "训练见过的组合", v: 40.0, col: c.neutral },
      { k: "换一种新组合", v: 7.7, col: c.world },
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
      .attr("font-size", 15)
      .text((d) => d.k);
    hover(b, (d) => `<b>${d.k}</b>：${d.v}%<br><span class="tip-m">端到端长程演示模型（RoboCombine, arXiv 2610.15425）</span>`);
  };

  /* ---------- S06: the gap 98.0% -> 14.2% -> 82.8% ---------- */
  charts.gap = function (el) {
    const c = C(),
      W = 490,
      H = 355,
      m = { l: 10, r: 10, t: 56, b: 54 };
    const rows = [
      { k: "单独执行", v: 98.0, col: c.good, tip: "同场景原子基准：98.0%（LIBERO-Goal, π0.5）" },
      { k: "直接串联", v: 14.2, col: c.fail, tip: "前序结束后直接切换指令：14.2%（640 交接状态）" },
      { k: "标准回位后", v: 82.8, col: c.body, tip: "手臂先回到起始位姿（Re-homing）：82.8%，仍留 15.2 点缺口" },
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
      .attr("font-size", 16)
      .text((d) => d.k);
    // Highlight the remaining 15.2-point gap above Re-homing
    const xR = x("标准回位后") + x.bandwidth() / 2;
    const ann = g.append("g");
    ann
      .append("line")
      .attr("x1", x("单独执行") + x.bandwidth())
      .attr("x2", x("标准回位后") + x.bandwidth())
      .attr("y1", y(98.0))
      .attr("y2", y(98.0))
      .attr("stroke", c.world)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "4 4");
    ann
      .append("text")
      .attr("x", xR)
      .attr("y", y(98.0) - 10)
      .attr("text-anchor", "middle")
      .attr("fill", c.world)
      .attr("font-size", 15.5)
      .attr("font-weight", 600)
      .text("仍差 15.2 点：本文靶点");
    fadeIn(ann, T(980));
    hover(b, (d) => `<b>${d.k}</b>：${d.v.toFixed(1)}%<br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- S06: compounding decay over chain length ---------- */
  charts.compound = function (el) {
    const c = C(),
      W = 580,
      H = 320,
      m = { l: 46, r: 164, t: 14, b: 38 };
    const ser = [
      { k: "理想：每步都像单独做", s: 0.98, col: c.muted, dash: "5 5" },
      { k: "回位 + 物理世界复原", s: 0.928, col: c.good },
      { k: "只做标准回位", s: 0.828, col: c.body },
      { k: "直接串联切指令", s: 0.142, col: c.fail },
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
          .tickFormat((d) => d + " 步")
          .tickSize(0)
          .tickPadding(12)
      );
    ax.select(".domain").attr("stroke", c.line2);
    ax.selectAll("text").attr("fill", c.muted).attr("font-size", 13);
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
        (d) => `<b>${d.s.k}</b><br>${d.L} 步理论整链：${pct(d.v, 1)}<br><span class="tip-m">单接缝成功率 ${pct(d.s.s, 1)}（独立接缝连乘示意）</span>`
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
      .attr("font-size", 14)
      .text((d) => `${d.s.k} ${pct(d.v, 0)}`);
    lab
      .filter((d) => d.s.s === 0.828)
      .attr("fill", c.ink)
      .attr("font-weight", 600);
    fadeIn(lab, T(1400));
  };

  /* ---------- S09: V2 causal disentanglement stepped bars ---------- */
  charts.v2 = function (el) {
    const c = C(),
      W = 680,
      H = 395,
      m = { l: 46, r: 12, t: 108, b: 44 };
    const rows = [
      { k: "单独做", v: 98.0, col: c.good, at: 0 },
      { k: "直接串联", v: 14.2, col: c.fail, at: 0 },
      { k: "Body 回位", v: 82.8, col: c.body, at: 1 },
      { k: "View 抹画面", v: 84.5, col: c.view, at: 2 },
      { k: "World 复原", v: 92.8, col: c.world, at: 3 },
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
      .attr("font-size", 15)
      .text((d) => d.k);
    hover(
      bars,
      (d) => `<b>${d.k}</b>：${d.v.toFixed(1)}%<br><span class="tip-m">LIBERO-Goal · 公开 π0.5 · 64 有序对 × 10 同快照交接（640 态）</span>`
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
        .attr("font-size", 14)
        .text(txt);
      return gg;
    };
    const brs = [
      br("直接串联", "Body 回位", "身体 +68.6", c.body, 0, 1),
      br("Body 回位", "View 抹画面", "画面 +1.7 (n.s.)", c.view, 1, 2),
      br("Body 回位", "World 复原", "物理世界 +10.0", c.world, 2, 3),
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

  /* ---------- S10: contact rates (hide vs remove) ---------- */
  charts.contact = function (el) {
    const c = C(),
      W = 520,
      H = 205,
      m = { l: 152, r: 62, t: 6, b: 30 };
    const rows = [
      { k: "回位（残留还在）", v: 17.8, col: c.body },
      { k: "View 仅抹画面", v: 17.0, col: c.view },
      { k: "World 物理复原", v: 2.0, col: c.world },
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
      .attr("font-size", 16)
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
        `<b>${d.k}</b><br>执行中撞到前序残留物的比例：${d.v}%<br><span class="tip-m">640 交接状态；在“开中层抽屉→推盘子”上，回位与抹画面均是 10/10 撞上</span>`
    );
  };

  /* ---------- S10: success with vs without touching residue ---------- */
  charts.e0contact = function (el) {
    const c = C(),
      W = 520,
      H = 205,
      m = { l: 152, r: 62, t: 20, b: 30 };
    const rows = [
      { k: "未碰到残留物", n: 526, v: 93.7, col: c.good },
      { k: "撞到了残留物", n: 114, v: 32.5, col: c.world },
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
      .attr("font-size", 12.5)
      .text("单独做 98.0%");
    g.selectAll(".l")
      .data(rows)
      .enter()
      .append("text")
      .attr("x", -12)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2 - 4)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 16)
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
      .attr("font-size", 12.5)
      .text((d) => `${d.n} 个状态`);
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
    hover(b, (d) => `<b>回位后${d.k}</b><br>成功率 ${d.v}%（${d.n} / 640 态）<br><span class="tip-m">E0 逐状态事后拆分</span>`);
  };

  /* ---------- S16: Intuitive sorted 9-skill impact chart (replaces dense 10x10 heatmap) ---------- */
  charts.drawer_split = function (el) {
    const c = C(),
      W = 600,
      H = 438,
      m = { l: 132, r: 96, t: 38, b: 36 };
    const rows = [
      { k: "推盘子到灶前", home: 0, world: 10, grp: "bad", star: true },
      { k: "开顶层抽屉放碗", home: 0, world: 10, grp: "bad" },
      { k: "碗放柜顶", home: 1, world: 9, grp: "bad" },
      { k: "碗放盘子上", home: 3, world: 10, grp: "bad" },
      { k: "奶酪放进碗", home: 4, world: 10, grp: "bad" },
      { k: "酒瓶放柜顶", home: 7, world: 10, grp: "mid" },
      { k: "碗放灶上", home: 9, world: 10, grp: "ok" },
      { k: "酒瓶放酒架", home: 9, world: 10, grp: "ok" },
      { k: "打开灶", home: 10, world: 10, grp: "ok", star: true },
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
    lg.append("text").attr("x", 19).attr("y", 0).attr("dy", "0.35em").attr("fill", c.ink2).attr("font-size", 12.5).text("抽屉开着（实心条）");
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
      .attr("font-size", 12.5)
      .text("关上抽屉后（虚线恢复至 9–10/10）");

    gridX(g, x, h, 5, (d) => d * 10 + "%");

    // Subtle horizontal separators between the 3 groups (5 bad / 1 mid / 3 ok)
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
      .attr("font-size", 14.5)
      .text((d) => d.k);

    // Score callouts directly inside/beside each bar ("0/10 → 10/10" or "10/10")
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
      .attr("font-size", 13.5)
      .text((d) => (d.grp === "ok" ? `${d.home}/10` : `${d.home}/10  → ${d.world}/10`));
    fadeIn(vt, (d, i) => T(520 + i * 65));

    // Right-side 3 clean group brackets ("坏 5 个", "轻伤 1 个", "放过 3 个")
    const brs = [
      { a: 0, b: 4, txt: "坏 5 个", sub: "0–4/10", col: c.world },
      { a: 5, b: 5, txt: "轻伤 1 个", sub: "7/10", col: c.warn },
      { a: 6, b: 8, txt: "放过 3 个", sub: "9–10/10", col: c.good },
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
        .attr("font-size", 14.5)
        .text(br.txt);
      g.append("text")
        .attr("x", bx + 13)
        .attr("y", ym + 12)
        .attr("dy", "0.35em")
        .attr("fill", c.muted)
        .attr("font-size", 11.5)
        .text(br.sub);
    });

    // Hover detail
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
      (d) => `<b>开中层抽屉 → ${d.k}</b><br>抽屉开着（回位后）：<b>${d.home}/10</b><br>物理关上抽屉后：<b>${d.world}/10</b>（+${d.world - d.home}）`
    );
  };

  /* ---------- S11: interactive 10x10 heatmap (kept for reference) ---------- */
  charts.heat = function (el) {
    const box = el.querySelector(".heat-svg");
    const btns = el.querySelectorAll("[data-mode]");
    let mode = el.dataset.mode || "world-home";
    function draw() {
      const c = C(),
        W = 580,
        H = 500,
        s = 40,
        m = { l: 124, t: 92 };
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
          .attr("font-size", 12.5)
          .attr("fill", mode === "world-home" && (i === 0 || i === 3) ? c.ink : c.ink2)
          .text(`${i} ${TASKS[i]}`);
        g.append("text")
          .attr("transform", `translate(${i * s + s / 2 + 4},-10) rotate(-52)`)
          .attr("fill", c.ink2)
          .attr("font-size", 12.5)
          .text(`${i} ${TASKS[i]}`);
      }
      g.append("text")
        .attr("x", -m.l + 4)
        .attr("y", -m.t + 18)
        .attr("fill", c.muted)
        .attr("font-size", 12.5)
        .text("行：前序技能");
      g.append("text")
        .attr("x", -m.l + 4)
        .attr("y", -m.t + 35)
        .attr("fill", c.muted)
        .attr("font-size", 12.5)
        .text("列：后继技能");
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
          `<b>${d[0]} ${TASKS[d[0]]}</b> → <b>${d[1]} ${TASKS[d[1]]}</b><br>直接切 ${d[3]}/10 · 回位 ${d[4]}/10 · 抹画面 ${d[5]}/10 · 物理复原 ${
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

  /* ---------- S24 (RQ1): Zero-shot geometric detection + 5-param generalization ---------- */
  charts.rq1_full = function (el) {
    const c = C(),
      W = 680,
      H = 430,
      m = { l: 218, r: 66, t: 62, b: 44 };
    const rows = [
      {
        k: "碰撞预测（仿真状态）",
        sub: "直接算 3D 交叠 · 零训练样本",
        v: 0.946,
        col: c.body,
        tip: "<b>直接 3D 交叠检测（仿真状态）</b><br>AUROC 0.946 [0.919, 0.972]；无需任何失败样本训练",
      },
      {
        k: "碰撞预测（单帧深度）",
        sub: "单视角 RGB-D · 140/140 零误差",
        v: 0.944,
        col: c.good,
        tip: "<b>直接 3D 交叠检测（单视角 RGB-D 差分）</b><br>AUROC 0.944 [0.915, 0.970]；仅差仿真真值 0.002，耗时 426 ms",
      },
      {
        k: "泛化：未见前序任务",
        sub: "换全新前序任务测试（640 态）",
        v: 0.864,
        base: 0.605,
        col: c.world,
        tip: "<b>5 参数 Readiness · 留一前序（独立新状态）</b><br>我们 0.864 vs 查表基线 0.605（+0.259）；去掉 3D 几何交叠跌至 0.499",
      },
      {
        k: "泛化：单障碍 → 多障碍",
        sub: "只看 1 个残留学，测多个同时挡路",
        v: 0.971,
        base: 0.79,
        col: c.world,
        tip: "<b>单物体残留拟合 → 多物体同时残留测试</b><br>我们 0.971 vs 查表基线 0.790（+0.181）",
      },
      {
        k: "泛化：零抽屉 → 测抽屉",
        sub: "只用桌面小物体学，从未见过抽屉",
        v: 0.912,
        base: 0.681,
        col: c.world,
        tip: "<b>跨类别零抽屉泛化</b><br>训练集中完全不含任何抽屉，在开抽屉测试集上仍达 0.912 vs 查表基线 0.681（+0.231）",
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
      .attr("font-size", 12.5)
      .text("0.50 = 随机瞎猜（去 3D 几何跌至 0.499）");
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
      [c.body, "0 参数 · 仿真", 0],
      [c.good, "0 参数 · RGB-D", 102],
      [c.world, "5 参数 Readiness", 222],
    ].forEach(([col, t, lx]) => {
      lg.append("rect").attr("x", lx).attr("y", -6).attr("width", 14).attr("height", 11).attr("rx", 2.5).attr("fill", col);
      lg.append("text")
        .attr("x", lx + 19)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 13)
        .text(t);
    });
    lg.append("circle").attr("cx", 370).attr("cy", 0).attr("r", 5.5).attr("fill", c.neutral);
    lg.append("text").attr("x", 380).attr("y", 0).attr("dy", "0.35em").attr("fill", c.ink2).attr("font-size", 13).text("查表基线");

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
      .attr("font-size", 15)
      .text((d) => d.k);
    lab
      .append("text")
      .attr("y", 14)
      .attr("text-anchor", "end")
      .attr("fill", c.muted)
      .attr("font-size", 11.5)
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
      .text("AUROC（越靠近 1.0 越准）");
    hover(rg, (d) => d.tip);
  };

  /* ---------- S25 (RQ2a): Envelope vs Frontier VLMs grouped bar ---------- */
  charts.rq2_vlm = function (el) {
    const c = C(),
      W = 560,
      H = 368,
      m = { l: 48, r: 54, t: 58, b: 56 };
    // All 3 VLMs evaluated under the same A2 (image + text) visual prompt from frozen rq5_eval.json
    const groups = [
      {
        g: "整体混测\n预测能否成功",
        vals: [
          { k: "Skill Envelope", v: 0.902, col: c.good },
          { k: "Qwen4-Max (图)", v: 0.793, col: c.view },
          { k: "Qwen3.8-27B (图)", v: 0.724, col: c.neutral },
          { k: "GLM-5.3-Flash (图)", v: 0.701, col: c.line2 },
        ],
      },
      {
        g: "同一现场（硬考）\n同图分清谁能成",
        vals: [
          { k: "Skill Envelope", v: 0.834, col: c.good },
          { k: "Qwen4-Max (图)", v: 0.666, col: c.view },
          { k: "Qwen3.8-27B (图)", v: 0.606, col: c.neutral },
          { k: "GLM-5.3-Flash (图)", v: 0.56, col: c.line2 },
        ],
      },
      {
        g: "物理碰撞预警\n预测会不会撞上",
        vals: [
          { k: "Skill Envelope", v: 0.961, col: c.good },
          { k: "Qwen4-Max (图)", v: 0.866, col: c.view },
          { k: "Qwen3.8-27B (图)", v: 0.802, col: c.neutral },
          { k: "GLM-5.3-Flash (图)", v: 0.814, col: c.line2 },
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
    g.append("text").attr("x", -38).attr("y", -10).attr("fill", c.muted).attr("font-size", 11.5).text("AUROC（越近 1.0 越准）");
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
      .attr("font-size", 11.5)
      .text("0.50 随机");

    const leg = [
      ["Skill Envelope", c.good],
      ["Qwen4-Max", c.view],
      ["Qwen3.8-27B", c.neutral],
      ["GLM-5.3-Flash", c.line2],
    ];
    const lg = svg.append("g").attr("transform", `translate(${m.l},18)`);
    leg.forEach(([t, col], i) => {
      lg.append("rect")
        .attr("x", i * 126)
        .attr("y", -6)
        .attr("width", 13)
        .attr("height", 11)
        .attr("rx", 2.5)
        .attr("fill", col);
      lg.append("text")
        .attr("x", i * 126 + 18)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 12.5)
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
        .attr("font-size", 11.6)
        .attr("font-weight", (d) => (d.col === c.good ? 700 : 400))
        .text((d) => d.v.toFixed(2));
      fadeIn(vt, T(850 + gi * 180));
      hover(
        b,
        (d) =>
          `<b>${grp.g.replace("\n", " · ")} · ${d.k}</b><br>AUROC = ${d.v.toFixed(
            3
          )}<br><span class="tip-m">统一看现场高清图（A2 提示）；另测纯文本 GLM 同现场仅 0.500</span>`
      );
      grp.g.split("\n").forEach((line, li) => {
        g.append("text")
          .attr("x", x0(grp.g) + x0.bandwidth() / 2)
          .attr("y", h + 21 + li * 17)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? c.ink : c.muted)
          .attr("font-weight", li === 0 ? 600 : 400)
          .attr("font-size", li === 0 ? 13.5 : 12)
          .text(line);
      });
    });
  };

  /* ---------- S18 (RQ2a): 9-successor matrix after open middle drawer ---------- */
  charts.rq2_matrix = function (el) {
    const c = C(),
      W = 548,
      H = 368,
      m = { l: 112, r: 12, t: 36, b: 78 };
    // Exact data from evidence.json ordered as in Paper Fig 2b
    const rows = [
      { k: "碗放顶层抽屉", home: 0, ov: 74.5, hit: 10, qwen: 7, safe: false },
      { k: "推盘子到灶前", home: 0, ov: 417.5, hit: 10, qwen: 7, safe: false },
      { k: "碗放柜顶", home: 1, ov: 167.1, hit: 10, qwen: 7, safe: false },
      { k: "碗放盘子上", home: 3, ov: 499.0, hit: 10, qwen: 7, safe: false },
      { k: "奶酪放进碗", home: 4, ov: 199.0, hit: 10, qwen: 7, safe: false },
      { k: "碗放灶上", home: 9, ov: 121.6, hit: 10, qwen: 7, safe: false },
      { k: "酒瓶放柜顶", home: 7, ov: 5.7, hit: 0, qwen: 7, safe: true },
      { k: "酒瓶放酒架", home: 9, ov: 5.1, hit: 1, qwen: 7, safe: true },
      { k: "打开灶", home: 10, ov: 0.0, hit: 0, qwen: 6, safe: true },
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

    // Dual-zone background tint (Blocked vs Safe)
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
      .attr("font-size", 13)
      .attr("font-weight", 700)
      .text("真实物理必撞（10/10 碰抽屉）");
    g.append("text")
      .attr("x", (xSplit + w) / 2)
      .attr("y", -10)
      .attr("text-anchor", "middle")
      .attr("fill", c.good)
      .attr("font-size", 13)
      .attr("font-weight", 700)
      .text("真实安全区（0–1/10）");

    // Track 1: Re-homed success (/10) y=8..76
    const yS = d3.scaleLinear().domain([0, 10]).range([76, 12]);
    g.append("text")
      .attr("x", -10)
      .attr("y", 44)
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 13)
      .attr("font-weight", 600)
      .text("回位成功率");
    g.append("text").attr("x", -10).attr("y", 60).attr("text-anchor", "end").attr("fill", c.muted).attr("font-size", 11.2).text("（满分 10）");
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

    // Track 2: 3D Overlap (cm³) y=94..160
    const yO = d3.scaleSqrt().domain([0, 520]).range([160, 96]);
    g.append("text")
      .attr("x", -10)
      .attr("y", 124)
      .attr("text-anchor", "end")
      .attr("fill", c.good)
      .attr("font-size", 13)
      .attr("font-weight", 700)
      .text("我们 · 3D 交叠");
    g.append("text").attr("x", -10).attr("y", 141).attr("text-anchor", "end").attr("fill", c.muted).attr("font-size", 11.2).text("cm³（精准分清 ✓）");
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
      .attr("x", xSplit + 8)
      .attr("y", 98)
      .attr("width", w - xSplit - 14)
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
      .attr("font-size", 11.5)
      .attr("font-weight", 700)
      .text("✓ 判安全 (0–6 cm³)");

    // Track 3: Qwen4-Max flags (/7) y=198..228, with explicit callout labels at y=184
    g.append("text")
      .attr("x", -10)
      .attr("y", 210)
      .attr("text-anchor", "end")
      .attr("fill", c.ink)
      .attr("font-size", 13)
      .attr("font-weight", 700)
      .text("Qwen4-Max");
    g.append("text").attr("x", -10).attr("y", 226).attr("text-anchor", "end").attr("fill", c.muted).attr("font-size", 11.2).text("判挡路（/7 次）");

    // Left muted note vs Right glaring false-positive alert box
    g.append("text")
      .attr("x", xSplit / 2)
      .attr("y", 186)
      .attr("text-anchor", "middle")
      .attr("fill", "#7A728A")
      .attr("font-size", 11.2)
      .attr("font-weight", 600)
      .text("左 6 个全报警（42/42 · 靠见抽屉就报）");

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
      .attr("font-size", 11.5)
      .attr("font-weight", 700)
      .text("✗ 误报 20/21 (95% FP)");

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
      .attr("transform", (d) => `translate(${x(d.k) + bw / 2 + 3}, 256) rotate(-36)`)
      .attr("text-anchor", "end")
      .attr("fill", (d) => (d.safe ? "#3E5623" : c.ink2))
      .attr("font-weight", (d) => (d.safe ? 600 : 400))
      .attr("font-size", 12)
      .text((d) => d.k);

    const tipFn = (d) =>
      `<b>开中层抽屉 → ${d.k}</b><br>真实物理：碰撞 ${d.hit}/10 · 回位成功率 ${d.home}/10<br>我们 3D 交叠：<b>${d.ov.toFixed(1)} cm³</b>（${
        d.safe ? "安全放行 ✓" : "高交叠挡路 ✓"
      }）<br>Qwen4-Max 报警：<b>${d.qwen}/7</b>（${d.safe ? '<span style="color:#C43E2F">假阳性误报 ✗</span>' : "全报命中"}）`;
    hover(b1, tipFn);
    hover(b2, tipFn);
    hover(b3, tipFn);
  };

  /* ---------- S26 (RQ2b): Post-recovery successor success (3 clean 4-bar groups: Drawer + 2 FREE) ---------- */
  charts.rq2_recovery = function (el) {
    const c = C(),
      W = 700,
      H = 278,
      m = { l: 42, r: 10, t: 54, b: 46 };
    const groups = [
      {
        g: "中层抽屉挡路\n(90 次新测试)",
        zone: "drawer",
        bars: [
          { k: "只回位", v: 38.9, col: c.neutral, note: "35/90 · 直接跑后继" },
          { k: "等撞了再修 (事后)", v: 84.4, col: c.body, note: "76/90 · 撞到才停下关抽屉重跑" },
          { k: "我们 (事前清障)", v: 95.6, col: c.good, note: "86/90 · 与特权复位差 +2.2 pts (CI [-2.2, +7.8], 统计追平)" },
          { k: "特权世界复位 (Oracle)", v: 93.3, col: c.world, note: "84/90 · 仿真器直接瞬移复位抽屉" },
        ],
      },
      {
        g: "盘子挡路场景\n(20 态 · FREE)",
        zone: "free",
        bars: [
          { k: "只回位", v: 45.0, col: c.neutral, note: "9/20 · 直接跑后继" },
          { k: "安慰剂空等", v: 40.0, col: c.fail, note: "8/20 · 不碰盘子，仅同等待+关节回位（排除时间/回位混淆）" },
          { k: "我们 (FREE 推开)", v: 80.0, col: c.good, note: "16/20 · +35.0 pts vs 只回位 (p=0.039)，547 ms 规划" },
          { k: "特权世界复位 (Oracle)", v: 90.0, col: c.world, note: "18/20 · 仿真器直接瞬移复位盘子" },
        ],
      },
      {
        g: "全部桌面自由物体\n(71 态 · FREE)",
        zone: "free",
        bars: [
          { k: "只回位", v: 80.3, col: c.neutral, note: "57/71 · 盘子+奶酪+碗汇总" },
          { k: "安慰剂空等", v: 78.9, col: c.fail, note: "56/71 · 不碰物体仅空等+回位（证伪“靠多等蹭分”）" },
          { k: "我们 (FREE 移开)", v: 94.4, col: c.good, note: "67/71 · +14.1 pts vs 只回位 (p=0.0063)" },
          { k: "特权世界复位 (Oracle)", v: 97.2, col: c.world, note: "69/71 · 仿真器直接瞬移复位物体" },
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

    // Clean 5-item legend (no overloaded colors)
    const leg = [
      ["只回位", c.neutral, 0],
      ["等撞了再修", c.body, 74],
      ["安慰剂空等", c.fail, 172],
      ["我们 (事前清障)", c.good, 270],
      ["特权世界复位 (Oracle)", c.world, 396],
    ];
    const lg = svg.append("g").attr("transform", `translate(${m.l},14)`);
    leg.forEach(([t, col, lx]) => {
      lg.append("rect").attr("x", lx).attr("y", -6).attr("width", 12).attr("height", 10).attr("rx", 2.5).attr("fill", col);
      lg.append("text")
        .attr("x", lx + 16)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 11.8)
        .text(t);
    });

    // Subtle zone backgrounds & divider between Articulated Drawer (group 0) and Free Objects (groups 1–2)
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
      .attr("font-size", 11.8)
      .attr("font-weight", 700)
      .text("铰接抽屉 · 事前 vs. 事后");
    g.append("text")
      .attr("x", (g1x + g2x + bw0) / 2)
      .attr("y", -8)
      .attr("text-anchor", "middle")
      .attr("fill", c.good)
      .attr("font-size", 11.8)
      .attr("font-weight", 700)
      .text("自由物体 FREE · 清障 vs. 安慰剂空等");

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
          `<b>${grp.g.replace("\n", " · ")}</b><br>${d.k}：<b>${d.v.toFixed(1)}%</b>${d.note ? '<br><span class="tip-m">' + d.note + "</span>" : ""}`
      );
      grp.g.split("\n").forEach((line, li) => {
        g.append("text")
          .attr("x", x0(grp.g) + bw0 / 2)
          .attr("y", h + 18 + li * 15)
          .attr("text-anchor", "middle")
          .attr("fill", li === 0 ? c.ink : c.muted)
          .attr("font-weight", li === 0 ? 600 : 400)
          .attr("font-size", li === 0 ? 13 : 11.5)
          .text(line);
      });
    });
  };

  /* ---------- S27 (RQ3): Multi-step chains & cross-LLM convergence ---------- */
  charts.rq3_chains = function (el) {
    const c = C(),
      W = 640,
      H = 370,
      m = { l: 204, r: 92, t: 34, b: 36 };
    const rows = [
      { k: "随机顺序（仅回位）", v: 29.7, col: c.world, tag: "无规划无修复", tip: "基线 B1：29.7%（128 条含抽屉 3–4 步链）" },
      { k: "纯 LLM Agent (GLM)", v: 82.0, col: c.neutral, tag: "105/128", tip: "GLM-5.3-Flash 无 3D 工具：82.0%，链尾返工重做 27 次" },
      { k: "纯 LLM Agent (Qwen4)", v: 85.9, col: c.fail, tag: "110/128", tip: "Qwen4-Max 无 3D 工具：85.9%（首轮不含重做仅 75.8%）" },
      { k: "+ 3D 工具 (GLM)", v: 91.4, col: c.body, tag: "117/128 · +9.4 pts", tip: "GLM 接入 3D 工具：82.0% → 91.4%（p=0.029），重做 0 次" },
      {
        k: "+ 3D 工具 (Qwen4)",
        v: 91.4,
        col: c.body,
        tag: "117/128 · 精确同上限",
        tip: "Qwen4 接入同样 3D 工具：精准收敛至 91.4%，耗时 −26.8%，费用 −12.3%",
      },
      {
        k: "我们 · 确定性排程+清障",
        v: 93.8,
        col: c.good,
        tag: "120/128 · 追平上界",
        tip: "确定性约束排程 + 3D 几何清障：93.8%（双抽屉冲突组 0/32 → 28/32）",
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
      .attr("font-size", 13)
      .text("每步真值复原 90.6%");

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
      .attr("font-size", 15)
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
      .attr("font-size", 16)
      .attr("font-weight", (d) => (d.v >= 91 ? 700 : 400))
      .attr("paint-order", "stroke")
      .attr("stroke", c.paper)
      .attr("stroke-width", 4)
      .text((d) => d.v.toFixed(1) + "%");
    fadeIn(v, (d, i) => T(580 + i * 95));
    hover(b, (d) => `<b>${d.k}</b>：${d.v.toFixed(1)}%<br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- S28 (RQ4): Stacked latency breakdown (5.60x speedup) ---------- */
  charts.rq4_latency = function (el) {
    const c = C(),
      W = 680,
      H = 312,
      m = { l: 210, r: 142, t: 48, b: 44 };
    const rows = [
      {
        k: "纯 Agent（靠 VLM 看图）",
        sub: "无 3D 工具 · 每缝 3 图 VLM 盲猜",
        total: 949.9,
        llm: 482.9,
        vlm: 395.3,
        tool: 0.0,
        robot: 71.7,
        badge: "基准 · 15.8 分钟",
      },
      {
        k: "+ 3D RGB-D 体检（每步问）",
        sub: "0.35s 几何报告取代 VLM 看图",
        total: 406.0,
        llm: 354.2,
        vlm: 5.5,
        tool: 1.0,
        robot: 45.3,
        badge: "2.34× · VLM 395→5.5s",
      },
      {
        k: "+ 3D RGB-D + Gating",
        sub: "仅 12.2% 撞车接缝唤醒 LLM",
        total: 169.5,
        llm: 125.1,
        vlm: 0.0,
        tool: 0.9,
        robot: 43.5,
        badge: "5.60× · 88/88 全更快",
        hi: true,
      },
    ];
    const segs = [
      { k: "llm", label: "LLM 思考等待", col: c.warn },
      { k: "vlm", label: "VLM 看图等待", col: c.world },
      { k: "tool", label: "3D 深度计算 (≤1s)", col: c.good },
      { k: "robot", label: "机械臂动作", col: c.body },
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

    const legX = [0, 112, 224, 368];
    const lg = svg.append("g").attr("transform", `translate(${m.l - 12},16)`);
    segs.forEach((s, i) => {
      lg.append("rect").attr("x", legX[i]).attr("y", -6).attr("width", 13).attr("height", 11).attr("rx", 2.5).attr("fill", s.col);
      lg.append("text")
        .attr("x", legX[i] + 18)
        .attr("y", 0)
        .attr("dy", "0.35em")
        .attr("fill", c.ink2)
        .attr("font-size", 12.2)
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
      .attr("font-size", 14)
      .text((d) => d.k);
    lab
      .append("text")
      .attr("y", 11)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", c.muted)
      .attr("font-size", 11.2)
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
            `<b>${r.k} · ${s.label}</b><br>耗时：<b>${val.toFixed(1)} 秒</b>（占整链 ${((val / r.total) * 100).toFixed(
              1
            )}%）<br><span class="tip-m">同任务三组全成功配对集（n=88）</span>`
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
        .attr("font-size", 12)
        .attr("font-weight", r.hi ? 600 : 400)
        .text(r.badge);
      fadeIn(txt, T(560 + ri * 150));
    });
    g.append("text")
      .attr("x", w / 2)
      .attr("y", h + 35)
      .attr("text-anchor", "middle")
      .attr("fill", c.muted)
      .attr("font-size", 12.5)
      .text("单条 3–4 步长链冷等价总耗时（秒，三组同成功配对集 n=88）");
  };

  /* ---------- BOSS-44 cross-benchmark & policy transfer (compact for video pairing) ---------- */
  charts.rq5_boss = function (el) {
    const c = C(),
      W = 440,
      H = 310,
      m = { l: 44, r: 16, t: 40, b: 56 };
    const rows = [
      {
        k: "纯 Agent 基线\n(Tool-Free)",
        v: 25.7,
        frac: "9 / 35",
        col: c.neutral,
        tip: "BOSS-44 新场景测试集（35 条链 · BC-ViT-T）：纯 Agent 仅 25.7%，中途补救 51 次，重做 18 次",
      },
      {
        k: "Ours\n(Skill Envelope)",
        v: 60.0,
        frac: "21 / 35",
        col: c.good,
        tip: "BOSS-44 新场景测试集（35 条链）：60.0%（+34.3 pts, p=0.0075），4 个场景零掉点",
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
          .attr("font-size", li === 0 ? 14.5 : 12.5)
          .text(line);
      });
    });
    hover(b, (d) => `<b>${d.k.replace("\n", " ")}</b><br>完成率：${d.v.toFixed(1)}%（${d.frac}）<br><span class="tip-m">${d.tip}</span>`);
  };

  /* ---------- S24: New Stage-2 Roadmap Gantt (2026-11-26 -> 2027-04-16) ---------- */
  charts.gantt_s2 = function (el) {
    const c = C(),
      W = 1136,
      H = 236,
      m = { l: 295, r: 96, t: 28, b: 22 };
    const p = d3.timeParse("%Y-%m-%d");
    const rows = [
      { k: "Track 1 · BOSS CH3 官方长链 (RUN_065)", s: "2026-11-26", e: "2026-12-03", col: c.world, tag: "● 已点火" },
      { k: "Track 2 · OpenVLA-OFT 跨策略矩阵", s: "2026-12-04", e: "2026-12-16", col: c.body, tag: "Q2 · 第二 VLA" },
      { k: "Track 3 · BEHAVIOR-1K 杂乱饱和相图", s: "2026-12-16", e: "2027-01-05", col: c.body, tag: "Q2 · 6–10 步" },
      { k: "Track 4 · 3D 几何校验代码合成库", s: "2027-01-05", e: "2027-01-25", col: c.view, tag: "Q3 · ASPIRE" },
      { k: "Track 5 · PiPER+Pika 真机 RGB-D 闭环", s: "2026-12-05", e: "2027-02-15", col: c.good, tag: "Q1 · 压轴主线" },
      { k: "Phase II · 官方 Extension Charter 响应", s: "2027-02-26", e: "2027-04-16", col: c.neutral, tag: "7 周预留池" },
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
      ["2026-12-04", "Stage-1 截稿", c.world, "start", 4],
      ["2027-02-26", "放榜 & Charter", c.ink, "start", 4],
      ["2027-04-16", "Stage-2 终稿", c.good, "end", -5],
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
      .attr("font-size", 13.8)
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
      .attr("font-size", 12.5)
      .attr("font-weight", 600)
      .text((d) => d.tag);
    fadeIn(tg, T(650));

    hover(b, (d) => `<b>${d.k}</b><br>${d.s} → ${d.e}<br><span class="tip-m">${d.tag}（对齐 STAGE2_ROADMAP.md v2.0）</span>`);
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
