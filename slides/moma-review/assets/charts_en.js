/* Interactive D3.js charts for "Mobile Manipulation (2023–2026)" Technical Survey — English Edition.
   Warm paper-and-ink academic aesthetic with 4-track semantic colors:
     Modular (#2E5BA8) · E2E (#C6552B) · Hybrid (#7A4FA3) · Agentic (#2E7D57) */
(function () {
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({
    mod: css("--c-mod"),
    e2e: css("--c-e2e"),
    hyb: css("--c-hyb"),
    agt: css("--c-agt"),
    warn: css("--st-warn"),
    crit: css("--st-crit"),
    fail: css("--c-fail"),
    neutral: css("--c-neutral"),
    ink: css("--ink"),
    ink2: css("--ink-2"),
    muted: css("--muted"),
    line: css("--line"),
    line2: css("--line-2"),
    card: css("--card"),
    paper: css("--paper"),
    paper2: css("--paper-2"),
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
    if (x + w > innerWidth - 10) x = ev.clientX - w - 14;
    if (y + h > innerHeight - 10) y = ev.clientY - h - 14;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }

  function hover(sel, fn) {
    sel
      .style("cursor", "pointer")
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

  const charts = {};

  /* ---------- S05: MobileManiBench Base-Fix Drop ---------- */
  charts.mmaniDrop = function (el) {
    const c = C();
    const W = 490,
      H = 122,
      m = { t: 8, r: 62, b: 8, l: 156 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const data = [
      { k: "Whole-Body Mobile RL", v: 82.8, col: c.agt },
      { k: "Fixed Base (Ablated)", v: 25.4, col: c.crit },
    ];
    const x = d3.scaleLinear().domain([0, 100]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(data.map((d) => d.k))
      .range([0, h])
      .padding(0.3);

    g.selectAll("text.lbl")
      .data(data)
      .join("text")
      .attr("x", -10)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("font-size", 12.8)
      .attr("font-weight", 600)
      .attr("fill", c.ink)
      .text((d) => d.k);

    g.selectAll("rect.bg")
      .data(data)
      .join("rect")
      .attr("x", 0)
      .attr("y", (d) => y(d.k))
      .attr("width", w)
      .attr("height", y.bandwidth())
      .attr("rx", 6)
      .attr("fill", "rgba(31,30,27,0.06)");

    const bars = g
      .selectAll("path.b")
      .data(data)
      .join("path")
      .attr("fill", (d) => d.col)
      .attr("d", (d) => hbarPath(0, y(d.k), 0, y.bandwidth(), 6));

    bars
      .transition()
      .delay((_, i) => T(i * 180))
      .duration(T(820))
      .ease(EASE)
      .attrTween("d", (d) => (t) => hbarPath(0, y(d.k), x(d.v) * t, y.bandwidth(), 6));

    g.selectAll("text.v")
      .data(data)
      .join("text")
      .attr("x", (d) => x(d.v) + 8)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("font-size", 15)
      .attr("font-weight", 700)
      .attr("fill", (d) => d.col)
      .style("opacity", 0)
      .text((d) => d.v.toFixed(1) + "%")
      .transition()
      .delay((_, i) => T(420 + i * 180))
      .duration(T(360))
      .style("opacity", 1);
  };

  /* ---------- S06: Generalization 2D Quadrant ---------- */
  charts.genQuad = function (el) {
    const c = C();
    const W = 680,
      H = 420,
      m = { t: 28, r: 28, b: 48, l: 48 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const x = d3.scaleLinear().domain([0, 100]).range([0, w]);
    const y = d3.scaleLinear().domain([0, 100]).range([h, 0]);

    // Subtle grid
    [25, 50, 75].forEach((v) => {
      g.append("line").attr("x1", x(v)).attr("x2", x(v)).attr("y1", 0).attr("y2", h).attr("stroke", c.line).attr("stroke-dasharray", "3 5");
      g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(v)).attr("y2", y(v)).attr("stroke", c.line).attr("stroke-dasharray", "3 5");
    });

    // Axes
    g.append("line").attr("x1", 0).attr("x2", w).attr("y1", h).attr("y2", h).attr("stroke", c.ink).attr("stroke-width", 2);
    g.append("line").attr("x1", 0).attr("x2", 0).attr("y1", 0).attr("y2", h).attr("stroke", c.ink).attr("stroke-width", 2);

    g.append("text")
      .attr("x", w / 2)
      .attr("y", h + 34)
      .attr("text-anchor", "middle")
      .attr("font-size", 13.5)
      .attr("font-weight", 600)
      .attr("fill", c.ink2)
      .text("Scene Novelty: Training Scenes  →  Unseen Homes  →");

    g.append("text")
      .attr("x", 10)
      .attr("y", -10)
      .attr("font-size", 13)
      .attr("font-weight", 600)
      .attr("fill", c.ink2)
      .text("↑ Horizon: Single-Step  →  Long-Horizon");

    // 4-track inline legend at top-right
    const qLeg = [
      ["Modular", c.mod, w - 284],
      ["E2E", c.e2e, w - 208],
      ["Hybrid", c.hyb, w - 152],
      ["Agentic", c.agt, w - 82],
    ];
    qLeg.forEach(([lbl, col, lx]) => {
      g.append("circle").attr("cx", lx).attr("cy", -14).attr("r", 4.5).attr("fill", col);
      g.append("text")
        .attr("x", lx + 8)
        .attr("y", -10)
        .attr("font-size", 11.5)
        .attr("font-weight", 600)
        .attr("fill", c.ink2)
        .text(lbl);
    });

    // Subtle arrows pointing toward top-right target zone
    svg
      .append("defs")
      .append("marker")
      .attr("id", "q-arr")
      .attr("viewBox", "0 0 10 10")
      .attr("refX", 8)
      .attr("refY", 5)
      .attr("markerWidth", 5)
      .attr("markerHeight", 5)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,1 L9,5 L0,9 Z")
      .attr("fill", c.agt);

    g.append("path")
      .attr("d", `M ${x(76)} ${y(48)} Q ${x(78)} ${y(58)} ${x(79)} ${y(67)}`)
      .attr("fill", "none")
      .attr("stroke", c.agt)
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "4 4")
      .attr("opacity", 0.55)
      .attr("marker-end", "url(#q-arr)");
    g.append("path")
      .attr("d", `M ${x(44)} ${y(82)} Q ${x(50)} ${y(83)} ${x(56.5)} ${y(83)}`)
      .attr("fill", "none")
      .attr("stroke", c.agt)
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "4 4")
      .attr("opacity", 0.55)
      .attr("marker-end", "url(#q-arr)");

    // Target zone top-right
    const tz = g.append("g");
    tz.append("rect")
      .attr("x", x(59))
      .attr("y", y(97))
      .attr("width", x(99) - x(59))
      .attr("height", y(69) - y(97))
      .attr("rx", 12)
      .attr("fill", "#E7F4EE")
      .attr("stroke", c.agt)
      .attr("stroke-width", 1.8)
      .attr("stroke-dasharray", "5 4");
    tz.append("text")
      .attr("x", x(79))
      .attr("y", y(89.5))
      .attr("text-anchor", "middle")
      .attr("font-size", 13)
      .attr("font-weight", 700)
      .attr("fill", c.agt)
      .text("Real-World Deployment Target:");
    tz.append("text")
      .attr("x", x(79))
      .attr("y", y(81.2))
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .attr("font-weight", 600)
      .attr("fill", c.ink)
      .text("Unseen Homes × Long-Horizon");
    tz.append("text")
      .attr("x", x(79))
      .attr("y", y(74.2))
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .attr("font-weight", 600)
      .attr("fill", c.ink)
      .text("× Open-Vocabulary Objects");

    const pts = [
      { id: "Mobile ALOHA", x: 14, y: 36, t: "e2e", desc: "Familiar lab · Bimanual long-horizon chores (50 demos/task)" },
      { id: "BRS", x: 19, y: 61, t: "e2e", desc: "Familiar scenes · 21-DoF whole-body multi-step chores (party cleanup)" },
      { id: "MessyMem", x: 27, y: 81, t: "agt", desc: "3h+ continuous · 25 sequential tasks · Persistent 3D scene-graph memory" },
      { id: "HoMeR", x: 38, y: 12, t: "hyb", desc: "Real-home last-mile short-horizon manipulation · Keypose + WBC" },
      { id: "HomeRobot", x: 51, y: 23, t: "mod", desc: "Unseen-scene OVMM pick-and-place · 4-stage modular state machine" },
      { id: "OK-Robot", x: 67, y: 12, t: "mod", desc: "10 unseen real homes · Zero-shot open-knowledge Pick-and-Drop" },
      { id: "π0.5", x: 75, y: 44, t: "e2e", desc: "3 unseen real homes · 10–15 min cleanup (trained across 100+ homes)" },
    ];

    const colOf = (t) => c[t] || c.ink;
    const nodes = g
      .selectAll("g.pt")
      .data(pts)
      .join("g")
      .attr("class", "pt")
      .attr("transform", (d) => `translate(${x(d.x)},${y(d.y)})`);

    nodes
      .append("circle")
      .attr("r", 12)
      .attr("fill", (d) => colOf(d.t))
      .attr("opacity", 0.16)
      .attr("class", (d) => (d.id === "π0.5" ? "pulse-ring" : ""));

    nodes
      .append("circle")
      .attr("r", 0)
      .attr("fill", (d) => colOf(d.t))
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .transition()
      .delay((_, i) => T(100 + i * 70))
      .duration(T(520))
      .ease(d3.easeBackOut)
      .attr("r", 8.5);

    nodes
      .append("text")
      .attr("x", 13)
      .attr("y", 4.5)
      .attr("font-size", 14.2)
      .attr("font-weight", 700)
      .attr("fill", (d) => colOf(d.t))
      .style("opacity", 0)
      .text((d) => d.id)
      .transition()
      .delay((_, i) => T(180 + i * 70))
      .duration(T(400))
      .style("opacity", 1);

    hover(nodes, (d) => `<strong>${d.id}</strong><div class="tip-m">${d.desc}</div>`);

    // Hook filter buttons
    const ctl = document.querySelector('[data-filter-ctl="quad"]');
    if (ctl && !ctl.dataset.bound) {
      ctl.dataset.bound = "1";
      ctl.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          ctl.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
          const f = b.dataset.f;
          el.querySelectorAll("g.pt").forEach((node) => {
            const d = d3.select(node).datum();
            d3.select(node)
              .transition()
              .duration(260)
              .style("opacity", f === "all" || d.t === f ? 1 : 0.16);
          });
        });
      });
    }
  };

  /* ---------- S09: 4-Swimlane Timeline (2023–2026) ---------- */
  charts.timeline = function (el) {
    const c = C();
    const W = 1120,
      H = 398,
      m = { t: 36, r: 18, b: 36, l: 96 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const x = d3.scaleLinear().domain([2023.0, 2026.9]).range([0, w]);
    const lanes = [
      { id: "mod", label: "Modular", col: c.mod, bg: "#EAF0FA" },
      { id: "e2e", label: "E2E", col: c.e2e, bg: "#F8EAE3" },
      { id: "hyb", label: "Hybrid", col: c.hyb, bg: "#F2ECF9" },
      { id: "agt", label: "Agentic", col: c.agt, bg: "#E7F4EE" },
    ];
    const laneH = h / lanes.length;

    // 3 era bands
    const eras = [
      { x0: 2023.0, x1: 2024.5, title: "Modular Assembly · 2023–24", fill: "rgba(46,91,168,0.055)" },
      { x0: 2024.5, x1: 2025.5, title: "Data & VLA Scaling · 2024–25", fill: "rgba(198,85,43,0.06)" },
      { x0: 2025.5, x1: 2026.9, title: "Hybrid & Long-Horizon · 2025H2–26", fill: "rgba(122,79,163,0.065)" },
    ];
    eras.forEach((er) => {
      g.append("rect")
        .attr("x", x(er.x0))
        .attr("y", -26)
        .attr("width", x(er.x1) - x(er.x0))
        .attr("height", h + 26)
        .attr("fill", er.fill);
      g.append("text")
        .attr("x", x(er.x0) + 10)
        .attr("y", -9)
        .attr("font-size", 12.8)
        .attr("font-weight", 700)
        .attr("fill", c.ink2)
        .text(er.title);
    });

    // Lane dividers & labels
    lanes.forEach((ln, i) => {
      const y0 = i * laneH;
      if (i > 0)
        g.append("line")
          .attr("x1", -m.l + 8)
          .attr("x2", w)
          .attr("y1", y0)
          .attr("y2", y0)
          .attr("stroke", c.line);
      g.append("text")
        .attr("x", -14)
        .attr("y", y0 + laneH / 2 + 5)
        .attr("text-anchor", "end")
        .attr("font-size", 15.5)
        .attr("font-weight", 700)
        .attr("fill", ln.col)
        .text(ln.label);
    });

    // X axis
    g.append("line").attr("x1", 0).attr("x2", w).attr("y1", h).attr("y2", h).attr("stroke", c.ink).attr("stroke-width", 1.8);
    [2023, 2024, 2025, 2026].forEach((yr) => {
      g.append("text")
        .attr("x", x(yr + 0.05))
        .attr("y", h + 23)
        .attr("font-size", 13.5)
        .attr("font-weight", 700)
        .attr("fill", c.ink2)
        .text(yr);
    });

    // Papers data: [label, lane, yearPos, rowOffset (0..2), isCore, info]
    const papers = [
      ["HomeRobot", "mod", 2023.45, 0, true, "CoRL 2023 · 2306.11565 · Formalized OVMM & exposed perception bottleneck"],
      ["OK-Robot", "mod", 2024.08, 0, true, "RSS 2024 · 2401.12202 · Zero-shot assembly of open-knowledge models"],
      ["OVMM Challenge", "mod", 2023.95, 1, false, "NeurIPS 2023 · 2407.06939 · UniTeam error detection + rollback (13×)"],

      ["Mobile ALOHA", "e2e", 2024.02, 0, true, "CoRL 2024 · 2401.02117 · Whole-body teleop + static ALOHA co-training"],
      ["BRS", "e2e", 2025.2, 0, true, "CoRL 2025 · 2503.05652 · JoyLo + autoregressive whole-body decoding (WB-VIMA)"],
      ["π0.5", "e2e", 2025.32, 1, true, "CoRL 2025 · 2504.16054 · 97.6% heterogeneous co-training for unseen homes"],
      ["EMMA", "e2e", 2025.7, 0, false, "RA-L · 2509.04443 · Aria glasses human demos replacing mobile teleop"],
      ["π*0.6", "e2e", 2025.92, 1, false, "2511.14759 · Recap experience-driven RL (static bimanual)"],
      ["MEM", "e2e", 2026.2, 0, true, "2603.03596 · Multi-scale video (short) + language (long) memory"],
      ["π0.7", "e2e", 2026.35, 1, false, "2604.15483 · Multimodal context prompts & world-model subgoals"],
      ["HoMMI", "e2e", 2026.18, 2, false, "2603.03243 · UMI + head-mounted iPhone active gaze"],

      ["MoManipVLA", "hyb", 2025.22, 0, false, "CVPR 2025 · 2503.13446 · Fixed-arm VLA + bi-level base-pose optimization"],
      ["HoMeR", "hyb", 2025.48, 1, true, "2506.01185 · Keypose/Dense hybrid modes + mink IK WBC"],
      ["AC-DiT", "hyb", 2025.56, 2, false, "2507.01961 · Hybrid action-conditioned diffusion transformer"],
      ["SERF", "hyb", 2026.15, 0, false, "2606.12956 · π0.5 + online 3D point-cloud feature map"],
      ["WHOLE-MoMa", "hyb", 2026.22, 1, true, "2604.12509 · WBC data engine + IQL; drops controller at deployment (③→④)"],
      ["ABot-M0.5", "hyb", 2026.68, 0, false, "2607.00678 · World Action Model exploration on RoboCasa365"],
      ["MobileWAM", "hyb", 2026.68, 1, false, "2608.04657 · Outperforms π0.5 on real robot (~938 ms inference)"],
      ["CheckVLA", "hyb", 2026.6, 2, true, "2607.26789 · V-JEPA 2-AC world-model execution verification & replanning"],

      ["COME-robot", "agt", 2024.3, 0, false, "2404.10220 · Gen-1 zero-shot foundation-model closed-loop exploration"],
      ["BUMBLE", "agt", 2024.78, 1, true, "ICRA 2025 · 2410.06237 · GPT-4o + SoM building-wide cross-floor (47.1%)"],
      ["Hi Robot", "agt", 2025.12, 0, false, "2502.19417 · High-level language interaction & online correction"],
      ["OWMM-Agent", "agt", 2025.44, 1, true, "2506.04217 · Fine-tuned specialist VLM via synthetic sim data"],
      ["Gemini Robotics 1.5", "agt", 2025.8, 0, false, "2510.03342 · Generalist embodied planning & tool invocation"],
      ["REAL", "agt", 2026.55, 0, true, "ECCV 2026 · 2607.13653 · Qwen3-VL RL + MCP tools + π0.5 skills"],
      ["MessyMem", "agt", 2026.68, 1, false, "CoRL 2026 · 2609.15976 · Persistent 3D scene graph across 3h+ tasks"],
      ["AIDA-OWMM", "agt", 2026.66, 2, true, "CoRL 2026 · 2610.15572 · Active-perception teacher distillation (71.8%)"],
    ];

    const laneIdx = { mod: 0, e2e: 1, hyb: 2, agt: 3 };
    const laneCol = { mod: c.mod, e2e: c.e2e, hyb: c.hyb, agt: c.agt };

    const pills = g
      .selectAll("g.tl-pill")
      .data(papers)
      .join("g")
      .attr("class", "tl-pill")
      .attr("transform", (d) => {
        const li = laneIdx[d[1]];
        const py = li * laneH + 14 + d[3] * 24;
        return `translate(${x(d[2])},${py})`;
      });

    pills.each(function (d, i) {
      const sel = d3.select(this);
      const col = laneCol[d[1]];
      const isCore = d[4];
      const textW = Math.max(66, d[0].length * 7.6 + 22);
      sel
        .append("rect")
        .attr("x", -textW / 2)
        .attr("y", -11)
        .attr("width", textW)
        .attr("height", 22)
        .attr("rx", 11)
        .attr("fill", isCore ? col : "#FFFFFF")
        .attr("stroke", col)
        .attr("stroke-width", isCore ? 0 : 1.5);
      sel
        .append("text")
        .attr("text-anchor", "middle")
        .attr("dy", "0.35em")
        .attr("font-size", 11.8)
        .attr("font-weight", isCore ? 700 : 600)
        .attr("fill", isCore ? "#FFFFFF" : col)
        .text(d[0]);

      sel
        .style("opacity", 0)
        .transition()
        .delay(T(i * 22))
        .duration(T(360))
        .style("opacity", 1);
    });

    hover(pills, (d) => `<strong>${d[0]}</strong> ${d[4] ? '<span style="color:#2E7D57">· Deep Dive</span>' : ""}<div class="tip-m">${d[5]}</div>`);

    const ctl = document.querySelector('[data-filter-ctl="tl"]');
    if (ctl && !ctl.dataset.bound) {
      ctl.dataset.bound = "1";
      ctl.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          ctl.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
          const f = b.dataset.f;
          el.querySelectorAll("g.tl-pill").forEach((node) => {
            const d = d3.select(node).datum();
            let show = true;
            if (f === "core") show = d[4];
            else if (f !== "all") show = d[1] === f;
            d3.select(node)
              .transition()
              .duration(250)
              .style("opacity", show ? 1 : 0.14);
          });
        });
      });
    }
  };

  /* ---------- S11: HomeRobot OVMM Funnel Bar Chart ---------- */
  charts.homeRobot = function (el) {
    const c = C();
    const W = 500,
      H = 225,
      m = { t: 22, r: 16, b: 36, l: 42 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const stages = ["FindObj", "Pick", "FindRec", "Full Task"];
    const gtData = [66.6, 61.1, 50.9, 14.8];

    const x = d3.scaleBand().domain(stages).range([0, w]).padding(0.32);
    const y = d3.scaleLinear().domain([0, 78]).range([h, 0]);

    // Gridlines
    [0, 20, 40, 60].forEach((v) => {
      g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(v)).attr("y2", y(v)).attr("stroke", c.line);
      g.append("text")
        .attr("x", -8)
        .attr("y", y(v) + 4)
        .attr("text-anchor", "end")
        .attr("font-size", 11.5)
        .attr("fill", c.muted)
        .text(v + "%");
    });

    g.selectAll("text.xl")
      .data(stages)
      .join("text")
      .attr("x", (d) => x(d) + x.bandwidth() / 2)
      .attr("y", h + 22)
      .attr("text-anchor", "middle")
      .attr("font-size", 13)
      .attr("font-weight", 600)
      .attr("fill", c.ink)
      .text((d) => d);

    const barsG = g.append("g");
    const valsG = g.append("g");
    const noteG = g.append("g");

    function renderMode(mode) {
      const arr = stages.map((s, i) => ({
        s,
        v: mode === "gt" ? gtData[i] : i === 3 ? 0.4 : gtData[i],
        dim: mode === "detic" && i < 3,
        isFull: i === 3,
      }));

      const b = barsG.selectAll("path").data(arr, (d) => d.s);
      b.join(
        (enter) =>
          enter
            .append("path")
            .attr("d", (d) => barPath(x(d.s), h, x.bandwidth(), 0, 6))
            .call((e) =>
              e
                .transition()
                .delay((_, i) => T(i * 90))
                .duration(T(700))
                .ease(EASE)
                .attrTween("d", (d) => (t) => {
                  const bh = (h - y(d.v)) * t;
                  return barPath(x(d.s), h - bh, x.bandwidth(), bh, 6);
                })
            ),
        (update) =>
          update
            .transition()
            .duration(T(520))
            .ease(EASE)
            .attr("d", (d) => barPath(x(d.s), y(d.v), x.bandwidth(), Math.max(4, h - y(d.v)), 6))
      )
        .attr("fill", (d) => (d.isFull ? (mode === "detic" ? c.crit : c.e2e) : c.mod))
        .attr("opacity", (d) => (d.dim ? 0.14 : 1));

      const lbls = valsG.selectAll("text").data(arr, (d) => d.s);
      lbls
        .join("text")
        .attr("x", (d) => x(d.s) + x.bandwidth() / 2)
        .attr("text-anchor", "middle")
        .attr("font-size", (d) => (d.isFull ? 14.5 : 13.2))
        .attr("font-weight", 700)
        .attr("fill", (d) => (d.isFull ? (mode === "detic" ? c.crit : c.e2e) : c.mod))
        .transition()
        .duration(T(480))
        .attr("y", (d) => y(d.v) - 8)
        .style("opacity", (d) => (d.dim ? 0 : 1))
        .text((d) => (mode === "detic" && d.isFull ? "0.4% (Detic)" : d.v.toFixed(1) + "%"));

      noteG.selectAll("*").remove();
      if (mode === "detic") {
        // Ghost outline of GT 14.8% full-task bar for direct cliff comparison (no invented intermediate values)
        const fx = x("Full Task");
        noteG
          .append("rect")
          .attr("x", fx)
          .attr("y", y(14.8))
          .attr("width", x.bandwidth())
          .attr("height", h - y(14.8))
          .attr("rx", 5)
          .attr("fill", "none")
          .attr("stroke", c.e2e)
          .attr("stroke-width", 1.6)
          .attr("stroke-dasharray", "4 3");
        noteG
          .append("text")
          .attr("x", fx + x.bandwidth() / 2)
          .attr("y", y(14.8) - 8)
          .attr("text-anchor", "middle")
          .attr("font-size", 11.8)
          .attr("font-weight", 600)
          .attr("fill", c.e2e)
          .text("GT 14.8%");
        noteG
          .append("rect")
          .attr("x", 10)
          .attr("y", y(60))
          .attr("width", 316)
          .attr("height", 46)
          .attr("rx", 9)
          .attr("fill", "#FBEAE7")
          .attr("stroke", c.crit)
          .attr("stroke-width", 1.2);
        noteG
          .append("text")
          .attr("x", 168)
          .attr("y", y(60) + 18)
          .attr("text-anchor", "middle")
          .attr("font-size", 11.8)
          .attr("font-weight", 700)
          .attr("fill", c.crit)
          .text("Perception Swap Only: Detic vs. GT Masks");
        noteG
          .append("text")
          .attr("x", 168)
          .attr("y", y(60) + 36)
          .attr("text-anchor", "middle")
          .attr("font-size", 11.2)
          .attr("fill", c.ink2)
          .text("Full-task success: 14.8% → 0.4% (−97% relative)");
      }
    }

    el._renderMode = renderMode;
    const ctl = document.querySelector("[data-hr-ctl]");
    const activeBtn = ctl && ctl.querySelector('button[aria-pressed="true"]');
    renderMode((activeBtn && activeBtn.dataset.mode) || "gt");
    if (ctl && !ctl.dataset.bound) {
      ctl.dataset.bound = "1";
      ctl.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          ctl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
          if (el._renderMode) el._renderMode(btn.dataset.mode);
        });
      });
    }
  };

  /* ---------- S12: OK-Robot Stacked Failure Breakdown ---------- */
  charts.okRobot = function (el) {
    const c = C();
    const W = 510,
      H = 195,
      m = { t: 28, r: 16, b: 14, l: 84 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const rows = [
      {
        k: "Untidy",
        segs: [
          { n: "Success", v: 58, col: c.agt },
          { n: "Nav / Memory", v: 15, col: c.mod },
          { n: "Manipulation", v: 25, col: c.e2e },
          { n: "Drop / Other", v: 2, col: c.neutral },
        ],
      },
      {
        k: "Light Tidy",
        segs: [
          { n: "Success", v: 71, col: c.agt },
          { n: "Nav / Memory", v: 12, col: c.mod },
          { n: "Manipulation", v: 16, col: c.e2e },
          { n: "Drop / Other", v: 1, col: c.neutral },
        ],
      },
      {
        k: "Clean",
        segs: [
          { n: "Success", v: 82, col: c.agt },
          { n: "Nav / Memory", v: 4, col: c.mod },
          { n: "Manipulation", v: 13, col: c.e2e },
          { n: "Drop / Other", v: 1, col: c.neutral },
        ],
      },
    ];

    // Legend with calibrated English x offsets
    const leg = [
      ["Success", c.agt, 0],
      ["Nav / Memory", c.mod, 72],
      ["Manipulation", c.e2e, 178],
      ["Drop/Other (1–2%)", c.neutral, 282],
    ];
    leg.forEach(([txt, col, lx]) => {
      g.append("rect").attr("x", lx).attr("y", -22).attr("width", 11).attr("height", 11).attr("rx", 3).attr("fill", col);
      g.append("text")
        .attr("x", lx + 15)
        .attr("y", -12.5)
        .attr("font-size", 11.2)
        .attr("fill", c.ink2)
        .text(txt);
    });

    const x = d3.scaleLinear().domain([0, 100]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(rows.map((r) => r.k))
      .range([0, h])
      .padding(0.28);

    rows.forEach((row, ri) => {
      g.append("text")
        .attr("x", -10)
        .attr("y", y(row.k) + y.bandwidth() / 2 + 4.5)
        .attr("text-anchor", "end")
        .attr("font-size", 13)
        .attr("font-weight", 700)
        .attr("fill", c.ink)
        .text(row.k);

      let acc = 0;
      row.segs.forEach((seg, si) => {
        const sx = x(acc);
        const sw = Math.max(0, x(seg.v) - 1.5);
        const rect = g
          .append("rect")
          .datum({ row: row.k, ...seg })
          .attr("x", sx)
          .attr("y", y(row.k))
          .attr("width", 0)
          .attr("height", y.bandwidth())
          .attr("rx", 4)
          .attr("fill", seg.col);
        rect
          .transition()
          .delay(T(ri * 120 + si * 70))
          .duration(T(620))
          .ease(EASE)
          .attr("width", sw);

        if (seg.v >= 10) {
          g.append("text")
            .attr("x", sx + sw / 2)
            .attr("y", y(row.k) + y.bandwidth() / 2 + 4.5)
            .attr("text-anchor", "middle")
            .attr("font-size", 12.5)
            .attr("font-weight", 700)
            .attr("fill", "#fff")
            .style("pointer-events", "none")
            .style("opacity", 0)
            .text(seg.v + "%")
            .transition()
            .delay(T(420 + ri * 120))
            .duration(T(300))
            .style("opacity", 1);
        }
        hover(rect, (d) => `<strong>${d.row} · ${d.n}</strong><div class="tip-m">Share: ${d.v}%</div>`);
        acc += seg.v;
      });
    });
  };

  /* ---------- S15: Mobile ALOHA Grouped Bar Chart ---------- */
  charts.mobileAloha = function (el) {
    const c = C();
    const W = 620,
      H = 338,
      m = { t: 32, r: 16, b: 48, l: 42 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const data = [
      { k: "Wipe Wine", lines: ["Wipe", "Wine"], co: 95, mo: 50 },
      { k: "Cook Shrimp", lines: ["Cook", "Shrimp"], co: 40, mo: 20 },
      { k: "Rinse Pan", lines: ["Rinse", "Pan"], co: 80, mo: 0 },
      { k: "Use Cabinet", lines: ["Use", "Cabinet"], co: 85, mo: 85 },
      { k: "Call Elevator", lines: ["Call", "Elevator"], co: 95, mo: 0 },
      { k: "Push Chairs", lines: ["Push", "Chairs"], co: 80, mo: 0 },
      { k: "High Five", lines: ["High", "Five"], co: 85, mo: 85 },
    ];

    // Legend
    [
      ["Co-trained (+ Static ALOHA)", c.e2e, 0],
      ["Mobile-Only", c.neutral, 224],
    ].forEach(([txt, col, lx]) => {
      g.append("rect").attr("x", lx).attr("y", -24).attr("width", 12).attr("height", 12).attr("rx", 3).attr("fill", col);
      g.append("text")
        .attr("x", lx + 17)
        .attr("y", -14)
        .attr("font-size", 12.2)
        .attr("font-weight", 600)
        .attr("fill", c.ink2)
        .text(txt);
    });

    const x0 = d3
      .scaleBand()
      .domain(data.map((d) => d.k))
      .range([0, w])
      .padding(0.24);
    const x1 = d3.scaleBand().domain(["co", "mo"]).range([0, x0.bandwidth()]).padding(0.12);
    const y = d3.scaleLinear().domain([0, 105]).range([h, 0]);

    [0, 25, 50, 75, 100].forEach((v) => {
      g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(v)).attr("y2", y(v)).attr("stroke", c.line);
      g.append("text")
        .attr("x", -8)
        .attr("y", y(v) + 4)
        .attr("text-anchor", "end")
        .attr("font-size", 11.5)
        .attr("fill", c.muted)
        .text(v);
    });

    const grp = g
      .selectAll("g.task")
      .data(data)
      .join("g")
      .attr("transform", (d) => `translate(${x0(d.k)},0)`);

    grp
      .append("text")
      .attr("x", x0.bandwidth() / 2)
      .attr("y", h + 17)
      .attr("text-anchor", "middle")
      .attr("font-size", 12.2)
      .attr("font-weight", 600)
      .attr("fill", c.ink)
      .each(function (d) {
        const t = d3.select(this);
        t.append("tspan")
          .attr("x", x0.bandwidth() / 2)
          .attr("dy", 0)
          .text(d.lines[0]);
        t.append("tspan")
          .attr("x", x0.bandwidth() / 2)
          .attr("dy", 14.5)
          .text(d.lines[1]);
      });

    ["co", "mo"].forEach((key) => {
      const col = key === "co" ? c.e2e : c.neutral;
      const b = grp
        .append("path")
        .attr("fill", col)
        .attr("d", barPath(x1(key), h, x1.bandwidth(), 0, 5));
      b.transition()
        .delay((_, i) => T(i * 65 + (key === "mo" ? 80 : 0)))
        .duration(T(720))
        .ease(EASE)
        .attrTween("d", (d) => (t) => {
          const val = d[key];
          const bh = Math.max(val === 0 ? 2 : 0, (h - y(val)) * t);
          return barPath(x1(key), h - bh, x1.bandwidth(), bh, 5);
        });

      grp
        .append("text")
        .attr("x", x1(key) + x1.bandwidth() / 2)
        .attr("y", (d) => y(d[key]) - 6)
        .attr("text-anchor", "middle")
        .attr("font-size", 11.5)
        .attr("font-weight", 700)
        .attr("fill", key === "co" ? c.e2e : c.muted)
        .style("opacity", 0)
        .text((d) => d[key])
        .transition()
        .delay((_, i) => T(480 + i * 65))
        .duration(T(280))
        .style("opacity", 1);
    });

    hover(
      grp,
      (d) => `<strong>${d.k}</strong><div class="tip-m">Co-trained: <b>${d.co}%</b> vs. Mobile-only: <b>${d.mo}%</b> (+${d.co - d.mo} pts)</div>`
    );
  };

  /* ---------- S17: π0.5 97.6% vs 2.4% Exact Paper Proportion ---------- */
  charts.pi05Mix = function (el) {
    const c = C();
    const W = 560,
      H = 82;
    const svg = svgIn(el, W, H);
    const barY = 6,
      barH = 28;
    const x = d3.scaleLinear().domain([0, 100]).range([0, W]);

    // Strictly faithful 2-segment split: 2.4% MM vs 97.6% Non-MM (exact paper figures; no invented sub-percentages)
    const mmW = Math.max(15, x(2.4));
    const nonX = mmW + 4;
    const nonW = W - nonX;

    const r1 = svg
      .append("rect")
      .datum({
        k: "MM: Mobile Manipulation (2.4%)",
        desc: "~400 h across ~100 homes — only 2.4% of Stage-1 pretraining examples",
      })
      .attr("x", 0)
      .attr("y", barY)
      .attr("width", 0)
      .attr("height", barH)
      .attr("rx", 5)
      .attr("fill", c.e2e);
    r1.transition().duration(T(500)).ease(EASE).attr("width", mmW);
    hover(r1, (d) => `<strong>${d.k}</strong><div class="tip-m">${d.desc}</div>`);

    const r2 = svg
      .append("rect")
      .datum({
        k: "Non-MM Heterogeneous Data (97.6%)",
        desc: "Composed of ME (multi-env static), CE (cross-embodiment / OXE), HL (high-level subtasks), and WD (web data) — exact breakdown undisclosed in paper",
      })
      .attr("x", nonX)
      .attr("y", barY)
      .attr("width", 0)
      .attr("height", barH)
      .attr("rx", 5)
      .attr("fill", "#DDE4EE")
      .attr("stroke", c.mod)
      .attr("stroke-width", 1.2);
    r2.transition().delay(T(140)).duration(T(750)).ease(EASE).attr("width", nonW);
    hover(r2, (d) => `<strong>${d.k}</strong><div class="tip-m">${d.desc}</div>`);

    svg
      .append("text")
      .attr("x", nonX + nonW / 2)
      .attr("y", barY + 18.5)
      .attr("text-anchor", "middle")
      .attr("font-size", 12.2)
      .attr("font-weight", 700)
      .attr("fill", c.mod)
      .style("pointer-events", "none")
      .text("97.6%  Non-MM Heterogeneous Data (ME · CE · HL · WD)");

    // Bottom 5 source pills (no invented sub-percentages)
    const pills = [
      { t: "MM 2.4% Mobile", col: c.e2e, x: 0 },
      { t: "ME Static", col: c.mod, x: 120 },
      { t: "CE Cross-Emb.", col: c.hyb, x: 204 },
      { t: "HL Subtasks", col: c.agt, x: 318 },
      { t: "WD Web Data", col: c.warn, x: 422 },
    ];
    pills.forEach((p) => {
      svg
        .append("circle")
        .attr("cx", p.x + 5)
        .attr("cy", 58)
        .attr("r", 4.2)
        .attr("fill", p.col);
      svg
        .append("text")
        .attr("x", p.x + 13)
        .attr("y", 62)
        .attr("font-size", 11.2)
        .attr("font-weight", 600)
        .attr("fill", c.ink2)
        .text(p.t);
    });
  };

  /* ---------- S18: VLA Myth Interactive Interpolation Manifold ---------- */
  charts.vlaMyth = function (el) {
    const c = C();
    const W = 450,
      H = 192;
    const svg = svgIn(el, W, H);

    // Training distribution ellipse
    svg
      .append("ellipse")
      .attr("cx", 170)
      .attr("cy", 104)
      .attr("rx", 140)
      .attr("ry", 56)
      .attr("fill", "rgba(198,85,43,0.11)")
      .attr("stroke", c.e2e)
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "6 5");

    svg
      .append("text")
      .attr("x", 225)
      .attr("y", 182)
      .attr("text-anchor", "middle")
      .attr("font-size", 11.4)
      .attr("fill", c.muted)
      .text("Training manifold (solid = in-dist. · hollow = long-horizon OOD)");

    const inPts = [
      [112, 96],
      [172, 120],
      [218, 88],
    ];
    const oodPts = [
      [356, 72],
      [392, 132],
    ];

    const pathG = svg.append("g");

    inPts.forEach(([px, py]) => {
      svg.append("circle").attr("cx", px).attr("cy", py).attr("r", 7.5).attr("fill", c.e2e);
    });
    oodPts.forEach(([px, py]) => {
      svg.append("circle").attr("cx", px).attr("cy", py).attr("r", 7.5).attr("fill", "#fff").attr("stroke", c.ink2).attr("stroke-width", 2.4);
    });

    function drawMode(m) {
      pathG.selectAll("*").remove();
      if (m === "in") {
        const d = "M 112 96 Q 145 112 172 120 Q 198 104 218 88";
        pathG.append("path").attr("d", d).attr("fill", "none").attr("stroke", c.agt).attr("stroke-width", 3).attr("class", "flow");
        pathG
          .append("text")
          .attr("x", 205)
          .attr("y", 26)
          .attr("text-anchor", "middle")
          .attr("font-size", 13)
          .attr("font-weight", 700)
          .attr("fill", c.agt)
          .text("✓ In-Distribution: Robust closed-loop interpolation");
      } else {
        const d = "M 172 120 C 245 112, 295 90, 356 72";
        pathG.append("path").attr("d", d).attr("fill", "none").attr("stroke", c.crit).attr("stroke-width", 3).attr("class", "flow");
        pathG
          .append("circle")
          .attr("cx", 356)
          .attr("cy", 72)
          .attr("r", 14)
          .attr("fill", "none")
          .attr("stroke", c.crit)
          .attr("stroke-width", 2)
          .attr("class", "pulse-ring");
        pathG
          .append("text")
          .attr("x", 282)
          .attr("y", 26)
          .attr("text-anchor", "middle")
          .attr("font-size", 13)
          .attr("font-weight", 700)
          .attr("fill", c.crit)
          .text("✗ Compounding errors → OOD drift off manifold");
      }
    }

    el._drawMode = drawMode;
    const ctl = document.querySelector("[data-myth-ctl]");
    const activeBtn = ctl && ctl.querySelector('button[aria-pressed="true"]');
    drawMode((activeBtn && activeBtn.dataset.m) || "in");
    if (ctl && !ctl.dataset.bound) {
      ctl.dataset.bound = "1";
      ctl.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          ctl.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
          if (el._drawMode) el._drawMode(b.dataset.m);
        });
      });
    }
  };

  /* ---------- S23: HoMeR Bar Chart with Ablation Toggle ---------- */
  charts.homer = function (el) {
    const c = C();
    const W = 560,
      H = 165,
      m = { t: 8, r: 58, b: 8, l: 178 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const x = d3.scaleLinear().domain([0, 90]).range([0, w]);

    const pairData = [
      { k: "HoMeR (Hybrid + WBC)", v: 79.2, col: c.hyb },
      { k: "Same Policy (Decoupled)", v: 50.0, col: c.neutral },
    ];
    const allData = [
      { k: "HoMeR (Hybrid + WBC)", v: 79.2, col: c.hyb },
      { k: "Hybrid Modes (No WBC)", v: 50.0, col: c.mod },
      { k: "DP + WBC (No Hybrid)", v: 37.5, col: c.warn },
      { k: "Vanilla Diffusion Policy", v: 31.7, col: c.neutral },
    ];

    function render(mode) {
      g.selectAll("*").remove();
      const data = mode === "pair" ? pairData : allData;
      const y = d3
        .scaleBand()
        .domain(data.map((d) => d.k))
        .range([0, h])
        .padding(mode === "pair" ? 0.34 : 0.24);

      g.selectAll("text.l")
        .data(data)
        .join("text")
        .attr("x", -10)
        .attr("y", (d) => y(d.k) + y.bandwidth() / 2 + 4.5)
        .attr("text-anchor", "end")
        .attr("font-size", 12.6)
        .attr("font-weight", (d, i) => (i === 0 ? 700 : 500))
        .attr("fill", (d, i) => (i === 0 ? c.hyb : c.ink2))
        .text((d) => d.k);

      const bars = g
        .selectAll("path.b")
        .data(data)
        .join("path")
        .attr("fill", (d) => d.col)
        .attr("d", (d) => hbarPath(0, y(d.k), 0, y.bandwidth(), 5));

      bars
        .transition()
        .delay((_, i) => T(i * 90))
        .duration(T(700))
        .ease(EASE)
        .attrTween("d", (d) => (t) => hbarPath(0, y(d.k), x(d.v) * t, y.bandwidth(), 5));

      g.selectAll("text.v")
        .data(data)
        .join("text")
        .attr("x", (d) => x(d.v) + 8)
        .attr("y", (d) => y(d.k) + y.bandwidth() / 2 + 4.5)
        .attr("font-size", 14)
        .attr("font-weight", 700)
        .attr("fill", (d) => d.col)
        .style("opacity", 0)
        .text((d) => d.v.toFixed(1) + "%")
        .transition()
        .delay((_, i) => T(380 + i * 90))
        .duration(T(300))
        .style("opacity", 1);
    }

    el._renderMode = render;
    const ctl = document.querySelector("[data-homer-ctl]");
    const activeBtn = ctl && ctl.querySelector('button[aria-pressed="true"]');
    render((activeBtn && activeBtn.dataset.mode) || "pair");
    if (ctl && !ctl.dataset.bound) {
      ctl.dataset.bound = "1";
      ctl.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          ctl.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
          if (el._renderMode) el._renderMode(b.dataset.mode);
        });
      });
    }
  };

  /* ---------- S24: WHOLE-MoMa Grouped Bar Chart ---------- */
  charts.wholeMoma = function (el) {
    const c = C();
    const W = 540,
      H = 148,
      m = { t: 22, r: 12, b: 26, l: 38 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const groups = [
      { k: "Cupboard (zero-shot)", ctrl: 16, bc: 32, wm: 68 },
      { k: "Drawer (zero-shot)", ctrl: 52, bc: 60, wm: 80 },
    ];
    const keys = [
      { id: "ctrl", lbl: "WBC Teacher", col: c.neutral, lx: 0 },
      { id: "bc", lbl: "Imitation (BC)", col: c.mod, lx: 138 },
      { id: "wm", lbl: "WHOLE-MoMa (IQL)", col: c.hyb, lx: 278 },
    ];

    keys.forEach((k) => {
      g.append("rect").attr("x", k.lx).attr("y", -20).attr("width", 11).attr("height", 11).attr("rx", 3).attr("fill", k.col);
      g.append("text")
        .attr("x", k.lx + 15)
        .attr("y", -10.5)
        .attr("font-size", 11.8)
        .attr("font-weight", 600)
        .attr("fill", c.ink2)
        .text(k.lbl);
    });

    const x0 = d3
      .scaleBand()
      .domain(groups.map((d) => d.k))
      .range([0, w])
      .padding(0.28);
    const x1 = d3
      .scaleBand()
      .domain(keys.map((k) => k.id))
      .range([0, x0.bandwidth()])
      .padding(0.14);
    const y = d3.scaleLinear().domain([0, 95]).range([h, 0]);

    [0, 40, 80].forEach((v) => {
      g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(v)).attr("y2", y(v)).attr("stroke", c.line);
      g.append("text")
        .attr("x", -6)
        .attr("y", y(v) + 4)
        .attr("text-anchor", "end")
        .attr("font-size", 11)
        .attr("fill", c.muted)
        .text(v + "%");
    });

    const grp = g
      .selectAll("g.g")
      .data(groups)
      .join("g")
      .attr("transform", (d) => `translate(${x0(d.k)},0)`);
    grp
      .append("text")
      .attr("x", x0.bandwidth() / 2)
      .attr("y", h + 20)
      .attr("text-anchor", "middle")
      .attr("font-size", 13)
      .attr("font-weight", 700)
      .attr("fill", c.ink)
      .text((d) => d.k);

    keys.forEach((k, ki) => {
      grp
        .append("path")
        .attr("fill", k.col)
        .attr("d", barPath(x1(k.id), h, x1.bandwidth(), 0, 5))
        .transition()
        .delay(T(ki * 110))
        .duration(T(720))
        .ease(EASE)
        .attrTween("d", (d) => (t) => {
          const bh = (h - y(d[k.id])) * t;
          return barPath(x1(k.id), h - bh, x1.bandwidth(), bh, 5);
        });

      grp
        .append("text")
        .attr("x", x1(k.id) + x1.bandwidth() / 2)
        .attr("y", (d) => y(d[k.id]) - 5)
        .attr("text-anchor", "middle")
        .attr("font-size", 12.5)
        .attr("font-weight", 700)
        .attr("fill", k.col === c.neutral ? c.ink2 : k.col)
        .style("opacity", 0)
        .text((d) => d[k.id] + "%")
        .transition()
        .delay(T(450 + ki * 110))
        .duration(T(260))
        .style("opacity", 1);
    });
  };

  /* ---------- S28: BUMBLE Horizontal Bar Chart ---------- */
  charts.bumble = function (el) {
    const c = C();
    const W = 450,
      H = 148,
      m = { t: 6, r: 58, b: 6, l: 126 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const data = [
      { k: "BUMBLE", v: 47.1, col: c.agt },
      { k: "COME-robot", v: 35.7, col: c.mod },
      { k: "Inner Monologue", v: 6.7, col: c.neutral },
    ];
    const x = d3.scaleLinear().domain([0, 58]).range([0, w]);
    const y = d3
      .scaleBand()
      .domain(data.map((d) => d.k))
      .range([0, h])
      .padding(0.28);

    g.selectAll("text.l")
      .data(data)
      .join("text")
      .attr("x", -10)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2 + 4.5)
      .attr("text-anchor", "end")
      .attr("font-size", 13.5)
      .attr("font-weight", (d, i) => (i === 0 ? 700 : 600))
      .attr("fill", (d, i) => (i === 0 ? c.agt : c.ink2))
      .text((d) => d.k);

    g.selectAll("path.b")
      .data(data)
      .join("path")
      .attr("fill", (d) => d.col)
      .attr("d", (d) => hbarPath(0, y(d.k), 0, y.bandwidth(), 5))
      .transition()
      .delay((_, i) => T(i * 120))
      .duration(T(720))
      .ease(EASE)
      .attrTween("d", (d) => (t) => hbarPath(0, y(d.k), x(d.v) * t, y.bandwidth(), 5));

    g.selectAll("text.v")
      .data(data)
      .join("text")
      .attr("x", (d) => x(d.v) + 8)
      .attr("y", (d) => y(d.k) + y.bandwidth() / 2 + 4.5)
      .attr("font-size", 14.5)
      .attr("font-weight", 700)
      .attr("fill", (d) => (d.col === c.neutral ? c.ink2 : d.col))
      .style("opacity", 0)
      .text((d) => d.v.toFixed(1) + "%")
      .transition()
      .delay((_, i) => T(420 + i * 120))
      .duration(T(280))
      .style("opacity", 1);
  };

  /* ---------- S29: AIDA Teacher Ablation Step Chart ---------- */
  charts.aida = function (el) {
    const c = C();
    const W = 590,
      H = 225,
      m = { t: 24, r: 18, b: 36, l: 42 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const data = [
      { k: "Relabeled Traj.", v: 38.8, col: c.neutral, note: "Post-hoc trajectory relabeling (OWMM-style)" },
      { k: "Distance-Greedy", v: 46.3, col: c.mod, note: "Shortest-path greedy teacher demonstrations" },
      { k: "Visibility-Aware", v: 65.5, col: "#4E9A74", note: "Teacher actively keeps target in FoV (+19.2 pts)" },
      { k: "Target Recovery", v: 69.6, col: c.agt, note: "Active head-pan re-acquisition on loss (final teacher)" },
    ];

    const x = d3
      .scaleBand()
      .domain(data.map((d) => d.k))
      .range([0, w])
      .padding(0.32);
    const y = d3.scaleLinear().domain([0, 82]).range([h, 0]);

    [0, 25, 50, 75].forEach((v) => {
      g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(v)).attr("y2", y(v)).attr("stroke", c.line);
      g.append("text")
        .attr("x", -8)
        .attr("y", y(v) + 4)
        .attr("text-anchor", "end")
        .attr("font-size", 11.5)
        .attr("fill", c.muted)
        .text(v + "%");
    });

    const bars = g
      .selectAll("path.b")
      .data(data)
      .join("path")
      .attr("fill", (d) => d.col)
      .attr("d", (d) => barPath(x(d.k), h, x.bandwidth(), 0, 6));

    bars
      .transition()
      .delay((_, i) => T(i * 120))
      .duration(T(720))
      .ease(EASE)
      .attrTween("d", (d) => (t) => {
        const bh = (h - y(d.v)) * t;
        return barPath(x(d.k), h - bh, x.bandwidth(), bh, 6);
      });

    // Trend polyline connecting bar tops
    const line = d3
      .line()
      .x((d) => x(d.k) + x.bandwidth() / 2)
      .y((d) => y(d.v) - 18);
    g.append("path")
      .datum(data)
      .attr("d", line)
      .attr("fill", "none")
      .attr("stroke", c.agt)
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "4 4")
      .style("opacity", 0)
      .transition()
      .delay(T(600))
      .duration(T(400))
      .style("opacity", 0.75);

    g.selectAll("text.xl")
      .data(data)
      .join("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", h + 22)
      .attr("text-anchor", "middle")
      .attr("font-size", 12.2)
      .attr("font-weight", 600)
      .attr("fill", c.ink)
      .text((d) => d.k);

    g.selectAll("text.v")
      .data(data)
      .join("text")
      .attr("x", (d) => x(d.k) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.v) - 6)
      .attr("text-anchor", "middle")
      .attr("font-size", 14.5)
      .attr("font-weight", 700)
      .attr("fill", (d, i) => (i >= 2 ? c.agt : c.ink2))
      .style("opacity", 0)
      .text((d) => d.v.toFixed(1) + "%")
      .transition()
      .delay((_, i) => T(450 + i * 120))
      .duration(T(260))
      .style("opacity", 1);

    hover(bars, (d) => `<strong>${d.k}: ${d.v}%</strong><div class="tip-m">${d.note}</div>`);
  };

  /* ---------- S30: REAL-Bench 4-Task Grouped Chart ---------- */
  charts.realBench = function (el) {
    const c = C();
    const W = 560,
      H = 290,
      m = { t: 30, r: 12, b: 36, l: 38 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b;
    const svg = svgIn(el, W, H);
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

    const dims = [
      { k: "FDP", real: 58.3, gem: 81.9, g5: 68.1, g4: 30.6 },
      { k: "FODP", real: 33.9, gem: 39.3, g5: 30.4, g4: 28.6 },
      { k: "FDO", real: 41.7, gem: 50.0, g5: 47.9, g4: 27.1 },
      { k: "SUL (Interact.)", real: 56.9, gem: 53.8, g5: 52.3, g4: 40.0 },
    ];
    const models = [
      { id: "real", lbl: "REAL (8B RL)", col: c.agt },
      { id: "gem", lbl: "gemini-3-pro", col: c.mod },
      { id: "g5", lbl: "gpt-5", col: c.hyb },
      { id: "g4", lbl: "gpt-4o", col: c.neutral },
    ];

    models.forEach((md, i) => {
      g.append("rect")
        .attr("x", i * 128)
        .attr("y", -22)
        .attr("width", 11)
        .attr("height", 11)
        .attr("rx", 3)
        .attr("fill", md.col);
      g.append("text")
        .attr("x", i * 128 + 15)
        .attr("y", -12.5)
        .attr("font-size", 11.8)
        .attr("font-weight", 600)
        .attr("fill", c.ink2)
        .text(md.lbl);
    });

    const x0 = d3
      .scaleBand()
      .domain(dims.map((d) => d.k))
      .range([0, w])
      .padding(0.22);
    const x1 = d3
      .scaleBand()
      .domain(models.map((m) => m.id))
      .range([0, x0.bandwidth()])
      .padding(0.1);
    const y = d3.scaleLinear().domain([0, 92]).range([h, 0]);

    [0, 20, 40, 60, 80].forEach((v) => {
      g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(v)).attr("y2", y(v)).attr("stroke", c.line);
      g.append("text")
        .attr("x", -6)
        .attr("y", y(v) + 4)
        .attr("text-anchor", "end")
        .attr("font-size", 11)
        .attr("fill", c.muted)
        .text(v);
    });

    // Subtle highlight box behind SUL
    g.append("rect")
      .attr("x", x0("SUL (Interact.)") - 6)
      .attr("y", 0)
      .attr("width", x0.bandwidth() + 12)
      .attr("height", h)
      .attr("rx", 8)
      .attr("fill", "rgba(46,125,87,0.08)");

    const grp = g
      .selectAll("g.d")
      .data(dims)
      .join("g")
      .attr("transform", (d) => `translate(${x0(d.k)},0)`);
    grp
      .append("text")
      .attr("x", x0.bandwidth() / 2)
      .attr("y", h + 22)
      .attr("text-anchor", "middle")
      .attr("font-size", 12.6)
      .attr("font-weight", 700)
      .attr("fill", (d) => (d.k.startsWith("SUL") ? c.agt : c.ink))
      .text((d) => d.k);

    models.forEach((md, mi) => {
      const b = grp
        .append("path")
        .attr("fill", md.col)
        .attr("d", barPath(x1(md.id), h, x1.bandwidth(), 0, 4));
      b.transition()
        .delay(T(mi * 80))
        .duration(T(700))
        .ease(EASE)
        .attrTween("d", (d) => (t) => {
          const bh = (h - y(d[md.id])) * t;
          return barPath(x1(md.id), h - bh, x1.bandwidth(), bh, 4);
        });
      hover(b, (d) => `<strong>${d.k} · ${md.lbl}</strong><div class="tip-m">Success rate: <b>${d[md.id]}%</b></div>`);

      // Direct numeric labels on REAL and each dimension's winner
      grp
        .append("text")
        .attr("x", x1(md.id) + x1.bandwidth() / 2)
        .attr("y", (d) => y(d[md.id]) - 5)
        .attr("text-anchor", "middle")
        .attr("font-size", 10.5)
        .attr("font-weight", 700)
        .attr("fill", md.col)
        .style("opacity", 0)
        .text((d) => {
          const best = Math.max(d.real, d.gem, d.g5, d.g4);
          if (d[md.id] === best) return d[md.id].toFixed(1) + "★";
          if (md.id === "real") return d[md.id].toFixed(1);
          return "";
        })
        .transition()
        .delay(T(500 + mi * 80))
        .duration(T(260))
        .style("opacity", 1);
    });
  };

  function renderSlide(slide) {
    if (!slide) return;
    slide.querySelectorAll(".chart[data-chart]").forEach((el) => {
      const name = el.dataset.chart;
      if (charts[name]) charts[name](el);
    });
  }

  function renderAll() {
    document.querySelectorAll(".chart[data-chart]").forEach((el) => {
      const name = el.dataset.chart;
      if (charts[name]) charts[name](el);
    });
  }

  window.MoMaCharts = { render: renderSlide, renderAll };
})();
