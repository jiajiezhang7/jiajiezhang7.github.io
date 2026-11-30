/* ==========================================================================
   Shared Editorial Interactivity Engine for /projects/* Pages
   ========================================================================== */
(function () {
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Top Scroll Progress Bar */
  const progressBar = document.getElementById("scroll-progress");
  function onScroll() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
    if (progressBar) progressBar.style.width = pct.toFixed(2) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 2. Active Section Highlighting in Left TOC */
  const tocLinks = Array.from(document.querySelectorAll(".toc-list a[href^='#']"));
  const sections = tocLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const secIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          tocLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
        });
      },
      { rootMargin: "-22% 0px -65% 0px", threshold: 0.01 }
    );
    sections.forEach((s) => secIO.observe(s));
  }

  /* 3. Generic Interactive Living Figures (HTML Photo Underlay + Vector SVG) */
  document.querySelectorAll("[data-anim-ctl]").forEach((ctl) => {
    const key = ctl.dataset.animCtl;
    const stage = document.querySelector(`[data-anim-fig="${key}"]`);
    const note = document.getElementById(`note-${key}`);
    if (!stage) return;

    function applyStep(btn) {
      const step = String(btn.dataset.step || "0");
      stage.querySelectorAll("[data-grp]").forEach((el) => {
        const groups = (el.getAttribute("data-grp") || "").split(/\s+/);
        const active = step === "0" || groups.includes(step);
        el.classList.toggle("a-dim", !active);
      });
      if (note && btn.dataset.note) {
        note.innerHTML = btn.dataset.note;
      }
      ctl.querySelectorAll("button").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });
    }

    ctl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => applyStep(btn));
    });
  });

  /* 4. Generic Scenario / Inspector Tab Switcher */
  document.querySelectorAll("[data-tabs-ctl]").forEach((ctl) => {
    const group = ctl.dataset.tabsCtl;
    const panels = Array.from(document.querySelectorAll(`[data-tab-panel="${group}"]`));
    ctl.querySelectorAll("button[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        ctl.querySelectorAll("button[data-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        panels.forEach((p) => {
          p.hidden = p.dataset.tabId !== target;
        });
      });
    });
  });

  /* 5. Before / After Map Comparison Slider (SLAM) */
  document.querySelectorAll("[data-compare-slider]").forEach((wrap) => {
    const viewport = wrap.querySelector(".compare-viewport");
    const range = wrap.querySelector(".compare-range");
    const presets = wrap.querySelectorAll("[data-compare-preset]");
    if (!viewport || !range) return;

    function setSplit(val) {
      const pct = Math.min(100, Math.max(0, Number(val)));
      viewport.style.setProperty("--split", pct + "%");
      range.value = String(pct);
      presets.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.comparePreset) === Math.round(pct))));
    }

    range.addEventListener("input", () => setSplit(range.value));
    presets.forEach((b) => b.addEventListener("click", () => setSplit(b.dataset.comparePreset)));
    setSplit(range.value || 50);
  });

  /* 6. Interactive RL Safety-Gradient Distance Explorer (Project 4) */
  const rlSlider = document.getElementById("rl-dist-slider");
  if (rlSlider) {
    const distOut = document.getElementById("rl-dist-val");
    const rewOut = document.getElementById("rl-rew-val");
    const zoneOut = document.getElementById("rl-zone-badge");
    const descOut = document.getElementById("rl-zone-desc");
    const agentDot = document.getElementById("rl-agent-dot");
    const distLine = document.getElementById("rl-dist-line");
    const distLabel = document.getElementById("rl-dist-svg-label");

    function updateRL() {
      const d = Number(rlSlider.value);
      if (distOut) distOut.textContent = d.toFixed(2) + " m";

      let reward = "0.0";
      let zone = "Neutral Zone (d ≥ 2.0 m)";
      let cls = "info";
      let desc = "Far from walls: safety shaping stays neutral (0.0) so goal-progress exploration dominates without over-conservatism.";
      let col = "#245B9E";

      if (d < 0.5) {
        reward = "−0.2";
        zone = "Penalty Zone (d < 0.5 m)";
        cls = "bad";
        desc = "Inside 0.5 m collision buffer: dense negative penalty discourages wall-hugging and doorway clipping before contact occurs.";
        col = "#C04E2A";
      } else if (d < 2.0) {
        reward = "+0.1";
        zone = "Safety Buffer (0.5 ≤ d < 2.0 m)";
        cls = "ok";
        desc = "Optimal clearance band: positive shaping encourages human-like obstacle margin while progressing toward the target.";
        col = "#436E36";
      }

      if (rewOut) rewOut.textContent = reward;
      if (zoneOut) {
        zoneOut.textContent = zone;
        zoneOut.className = "status-badge " + cls;
      }
      if (descOut) descOut.textContent = desc;

      // Map d in [0.1, 3.0] to SVG x in [92, 470] (wall at x = 76)
      const x = 76 + (d / 3.0) * 394;
      if (agentDot) {
        agentDot.setAttribute("cx", x.toFixed(1));
        agentDot.setAttribute("fill", col);
      }
      if (distLine) {
        distLine.setAttribute("x2", (x - 10).toFixed(1));
        distLine.setAttribute("stroke", col);
      }
      if (distLabel) {
        distLabel.setAttribute("x", ((76 + x) / 2).toFixed(1));
        distLabel.setAttribute("fill", col);
        distLabel.textContent = `d = ${d.toFixed(2)} m`;
      }
    }

    rlSlider.addEventListener("input", updateRL);
    updateRL();
  }

  /* 7. Interactive HRI 360-Degree Gaze Radar & State Machine (Project 6) */
  const hriStage = document.getElementById("hri-radar-stage");
  if (hriStage) {
    const pointer = document.getElementById("hri-servo-arm");
    const angleTxt = document.getElementById("hri-angle-readout");
    const topicTxt = document.getElementById("hri-topic-readout");
    const stateDesc = document.getElementById("hri-state-desc");
    const stateNodes = Array.from(hriStage.querySelectorAll("[data-hri-state]"));
    const userBtns = Array.from(hriStage.querySelectorAll("[data-hri-angle]"));

    function setAngle(btn) {
      const deg = Number(btn.dataset.hriAngle || 0);
      const userLabel = btn.dataset.hriLabel || "User";
      const intent = btn.dataset.hriIntent || "Positive · Assist";
      const targetState = btn.dataset.hriPhase || "decision";

      userBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (pointer) pointer.setAttribute("transform", `rotate(${deg} 150 150)`);
      if (angleTxt) angleTxt.textContent = `${deg}°`;
      if (topicTxt) topicTxt.textContent = `/face_angle → ${deg.toFixed(1)}° · ${userLabel}`;
      if (stateDesc) stateDesc.innerHTML = `<b>${userLabel} (${deg}°):</b> Servo locks gaze → proactive prompt → ASR/LLM intent (<b>${intent}</b>).`;

      stateNodes.forEach((node) => {
        const active = node.dataset.hriState === targetState || node.dataset.hriState === "always";
        node.classList.toggle("is-lit", active);
      });
    }

    userBtns.forEach((btn) => btn.addEventListener("click", () => setAngle(btn)));
    if (userBtns[0]) setAngle(userBtns[0]);
  }

  /* 8. Smart Viewport Video Playback & Reduced-Motion Respect */
  const smartVideos = Array.from(document.querySelectorAll("video[data-smart-play]"));
  if (prefersReduced) {
    smartVideos.forEach((v) => {
      v.removeAttribute("autoplay");
      v.pause();
      v.controls = true;
    });
  } else if ("IntersectionObserver" in window && smartVideos.length) {
    const vidIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const v = e.target;
          const rate = Number(v.dataset.rate || "1");
          if (e.isIntersecting) {
            v.muted = true;
            v.playbackRate = rate;
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { threshold: 0.25 }
    );
    smartVideos.forEach((v) => {
      v.muted = true;
      vidIO.observe(v);
    });
  }

  /* 9. One-Click BibTeX Copy */
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      const orig = btn.textContent;
      navigator.clipboard
        .writeText(target.textContent.trim())
        .then(() => {
          btn.textContent = "Copied ✓";
          setTimeout(() => {
            btn.textContent = orig;
          }, 1800);
        })
        .catch(() => {
          btn.textContent = "Select & Copy";
        });
    });
  });

  /* 10. Initialize D3 Charts if Loaded */
  if (window.ProjectCharts) window.ProjectCharts.init();
})();
