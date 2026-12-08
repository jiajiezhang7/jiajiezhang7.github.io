/* Interactive 3D Probabilistic Voxel Field Turntable for P20 (Zero external dependencies, 100% offline 60fps).
   Renders a sculpted conceptual 3D Skill Envelope E_k(x) in [0, 1] using exterior-face isosurface culling
   so three nested probability voxel shells (airy ice-cyan halo -> mint-emerald mid -> solid deep ocean-teal core)
   stay crystal clear at every 360-degree angle, with a protruding stone-grey obstacle V_e whose overlapping
   voxels ignite coral-red with a live 3D-tracked peak m_e callout. */
(function () {
  const STOPS_X = [0.05, 0.35, 0.7, 1.0];
  const STOPS_RGB = [
    [166, 234, 242], // 0.05: ice cyan
    [74, 202, 152], // 0.35: fresh mint-emerald
    [30, 146, 130], // 0.70: jade-teal
    [22, 86, 128], // 1.00: deep ocean-teal
  ];

  function interpColor(p) {
    const v = Math.max(0.05, Math.min(1.0, p));
    for (let i = 0; i < STOPS_X.length - 1; i++) {
      const a = STOPS_X[i],
        b = STOPS_X[i + 1];
      if (v <= b || i === STOPS_X.length - 2) {
        const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
        const ca = STOPS_RGB[i],
          cb = STOPS_RGB[i + 1];
        return [Math.round(ca[0] + (cb[0] - ca[0]) * t), Math.round(ca[1] + (cb[1] - ca[1]) * t), Math.round(ca[2] + (cb[2] - ca[2]) * t)];
      }
    }
    return STOPS_RGB[3];
  }

  // Smooth cubic Bezier 3D habitual sweep centerline (arcs from elevated back-left across tabletop to front-right)
  function sweepCenter(s) {
    const u = 1 - s;
    const p0 = [-5.4, -2.0, 5.1];
    const p1 = [-2.0, -1.5, 2.0];
    const p2 = [1.3, -0.7, 1.7];
    const p3 = [5.2, -0.3, 3.3];
    const b0 = u * u * u,
      b1 = 3 * u * u * s,
      b2 = 3 * u * s * s,
      b3 = s * s * s;
    return [
      b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0],
      b0 * p0[1] + b1 * p1[1] + b2 * p2[1] + b3 * p3[1],
      b0 * p0[2] + b1 * p1[2] + b2 * p2[2] + b3 * p3[2],
    ];
  }

  // 6 cube faces: outward normal, 4 local corner offsets around voxel center, directional lighting shade
  const FACES = [
    {
      n: [0, 0, 1],
      c: [
        [-0.5, -0.5, 0.5],
        [0.5, -0.5, 0.5],
        [0.5, 0.5, 0.5],
        [-0.5, 0.5, 0.5],
      ],
      shade: 1.03,
    }, // +z top
    {
      n: [0, 0, -1],
      c: [
        [-0.5, -0.5, -0.5],
        [-0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5],
        [0.5, -0.5, -0.5],
      ],
      shade: 0.6,
    }, // -z bottom
    {
      n: [1, 0, 0],
      c: [
        [0.5, -0.5, -0.5],
        [0.5, 0.5, -0.5],
        [0.5, 0.5, 0.5],
        [0.5, -0.5, 0.5],
      ],
      shade: 0.85,
    }, // +x
    {
      n: [-1, 0, 0],
      c: [
        [-0.5, -0.5, -0.5],
        [-0.5, -0.5, 0.5],
        [-0.5, 0.5, 0.5],
        [-0.5, 0.5, -0.5],
      ],
      shade: 0.72,
    }, // -x
    {
      n: [0, 1, 0],
      c: [
        [-0.5, 0.5, -0.5],
        [-0.5, 0.5, 0.5],
        [0.5, 0.5, 0.5],
        [0.5, 0.5, -0.5],
      ],
      shade: 0.92,
    }, // +y
    {
      n: [0, -1, 0],
      c: [
        [-0.5, -0.5, -0.5],
        [0.5, -0.5, -0.5],
        [0.5, -0.5, 0.5],
        [-0.5, -0.5, 0.5],
      ],
      shade: 0.76,
    }, // -y
  ];

  function buildScene() {
    const samples = [];
    for (let i = 0; i <= 56; i++) {
      const s = i / 56;
      const c = sweepCenter(s);
      // Tight, sculpted probability spread so 3 nested shells stay well inside grid with curved organic form
      const sigma = 0.82 + 0.24 * Math.sin(Math.PI * s);
      samples.push({ c, sigma });
    }

    const envMap = new Map();
    const keyOf = (x, y, z) => `${x},${y},${z}`;
    const bandOf = (p) => (p >= 0.68 ? 3 : p >= 0.3 ? 2 : p >= 0.06 ? 1 : 0);

    // 1. Evaluate smooth probability field E_k(x) on integer 3D grid (tabletop at z = 0.5)
    for (let x = -8; x <= 8; x++) {
      for (let y = -5; y <= 5; y++) {
        for (let z = 1; z <= 8; z++) {
          let bestP = 0;
          for (let i = 0; i < samples.length; i++) {
            const { c, sigma } = samples[i];
            const dx = x - c[0],
              dy = y - c[1],
              dz = z - c[2];
            const p = Math.exp(-(dx * dx + dy * dy + dz * dz) / (2 * sigma * sigma));
            if (p > bestP) bestP = p;
          }
          if (bestP >= 0.06) envMap.set(keyOf(x, y, z), bestP);
        }
      }
    }

    // 2. Protruding obstacle V_e (e.g. open drawer protruding from y = 4 straight into the sweep core at y = -1)
    const obsMap = new Map(); // key -> { x, y, z, p, kind: 'hit' | 'obs' }
    let peakVoxel = null;
    let peakVal = -1;
    for (let x = 0; x <= 2; x++) {
      for (let y = -1; y <= 4; y++) {
        for (let z = 1; z <= 2; z++) {
          const k = keyOf(x, y, z);
          const p = envMap.get(k) || 0;
          const isHit = p >= 0.06;
          const entry = { x, y, z, p, kind: isHit ? "hit" : "obs" };
          obsMap.set(k, entry);
          if (isHit && p > peakVal) {
            peakVal = p;
            peakVoxel = entry;
          }
        }
      }
    }

    // 3. Emit ONLY exterior faces of each band / solid object -> zero muddy internal walls!
    const faces = [];
    const shadowCells = [];

    function pushFace(x, y, z, fIdx, rgb, alpha, edge, lw, priority) {
      const f = FACES[fIdx];
      const n = f.n;
      const verts = f.c.map(([ox, oy, oz]) => [x + ox, y + oy, z + oz]);
      const r = Math.min(255, Math.round(rgb[0] * f.shade));
      const g = Math.min(255, Math.round(rgb[1] * f.shade));
      const b = Math.min(255, Math.round(rgb[2] * f.shade));
      faces.push({
        cx: x + n[0] * 0.5,
        cy: y + n[1] * 0.5,
        cz: z + n[2] * 0.5,
        n,
        verts,
        fill: `rgba(${r},${g},${b},${alpha})`,
        edge,
        lw,
        priority,
      });
    }

    // Obstacle exterior faces (solid stone-grey outside, vivid coral-red where V_e intersects E_k)
    for (const [k, o] of obsMap.entries()) {
      if (o.z === 1) shadowCells.push({ x: o.x, y: o.y, kind: "obs" });
      const isHit = o.kind === "hit";
      const rgb = isHit ? [228, 48, 44] : [162, 154, 142];
      const alpha = isHit ? 0.98 : 0.94;
      const edge = isHit ? "rgba(132,18,18,0.80)" : "rgba(92,85,76,0.65)";
      const lw = isHit ? 0.95 : 0.75;
      for (let fIdx = 0; fIdx < 6; fIdx++) {
        const n = FACES[fIdx].n;
        const nk = keyOf(o.x + n[0], o.y + n[1], o.z + n[2]);
        const nb = obsMap.get(nk);
        // Cull shared faces only within the same obstacle sub-kind so red/grey boundary stays crisp
        if (nb && nb.kind === o.kind) continue;
        pushFace(o.x, o.y, o.z, fIdx, rgb, alpha, edge, lw, isHit ? 5 : 4);
      }
    }

    // Envelope nested isosurface faces:
    // Band 3 (core >= 0.68): solid deep ocean-teal
    // Band 2 (mid 0.30..0.68): crisp semi-translucent mint-emerald glass shell
    // Band 1 (outer 0.06..0.30): airy translucent ice-cyan glass halo
    const shadowCoreSeen = new Set();
    for (const [k, p] of envMap.entries()) {
      if (obsMap.has(k)) continue;
      const [x, y, z] = k.split(",").map(Number);
      const b = bandOf(p);
      if (b === 3 && !shadowCoreSeen.has(`${x},${y}`)) {
        shadowCoreSeen.add(`${x},${y}`);
        shadowCells.push({ x, y, kind: "core" });
      }
      const rgb = b === 3 ? [22, 86, 128] : b === 2 ? interpColor(Math.max(0.45, p)) : [156, 232, 240];
      const alpha = b === 3 ? 0.96 : b === 2 ? 0.28 : 0.14;
      const edge = b === 3 ? "rgba(10,42,68,0.55)" : b === 2 ? "rgba(28,142,118,0.34)" : "rgba(84,186,204,0.28)";
      const lw = b === 3 ? 0.72 : b === 2 ? 0.55 : 0.48;

      for (let fIdx = 0; fIdx < 6; fIdx++) {
        const n = FACES[fIdx].n;
        const nk = keyOf(x + n[0], y + n[1], z + n[2]);
        if (obsMap.has(nk)) continue; // obstacle owns its own boundary face (prevents z-fighting)
        const np = envMap.get(nk) || 0;
        if (bandOf(np) >= b) continue; // cull internal face within same or inner shell!
        pushFace(x, y, z, fIdx, rgb, alpha, edge, lw, b);
      }
    }

    return { faces, shadowCells, peakVoxel, peakVal };
  }

  function mount(canvas) {
    if (!canvas || canvas._v3d) return;
    const ctx = canvas.getContext("2d");
    const scene = buildScene();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let yaw = 2.22; // opening 3/4 hero view: curved 3-shell corridor + protruding grey/red obstacle upfront
    let pitch = 0.48; // ~27.5 deg elevation
    let autoSpin = !reduce;
    let userPaused = false;
    let dragging = false;
    let lastX = 0,
      lastY = 0;
    let resumeTimer = 0;
    let rafId = 0;
    let lastTs = 0;
    let active = false;

    const pauseBtn = document.getElementById("p20-v3d-toggle");
    function syncPauseBtn() {
      if (!pauseBtn) return;
      pauseBtn.textContent = userPaused ? "▶ 旋转" : "⏸ 暂停";
      pauseBtn.setAttribute("aria-pressed", String(userPaused));
    }
    if (pauseBtn) {
      pauseBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        userPaused = !userPaused;
        autoSpin = !userPaused;
        syncPauseBtn();
        draw(performance.now());
      });
      syncPauseBtn();
    }

    // Pointer drag orbit
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      autoSpin = false;
      clearTimeout(resumeTimer);
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 0.0105;
      pitch = Math.max(0.18, Math.min(1.26, pitch + dy * 0.0085));
      draw(performance.now());
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "grab";
      if (!userPaused && !reduce) {
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => {
          autoSpin = true;
        }, 1800);
      }
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 360));
      const h = Math.max(180, Math.round(rect.height || 228));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    }

    function makeProjector(w, h) {
      const dist = 23.5;
      const focal = Math.min(w, h) * 1.62;
      const cx = w * 0.5;
      const cyScr = h * 0.56;
      const tgt = [0.0, 0.25, 2.45];
      const eye = [tgt[0] + dist * Math.cos(pitch) * Math.sin(yaw), tgt[1] - dist * Math.cos(pitch) * Math.cos(yaw), tgt[2] + dist * Math.sin(pitch)];
      let fx = tgt[0] - eye[0],
        fy = tgt[1] - eye[1],
        fz = tgt[2] - eye[2];
      const fl = Math.hypot(fx, fy, fz);
      fx /= fl;
      fy /= fl;
      fz /= fl;
      // right = normalize(f x worldUp(0,0,1))
      let rx = fy,
        ry = -fx;
      const rl = Math.hypot(rx, ry) || 1;
      rx /= rl;
      ry /= rl;
      // camUp = right x f
      const ux = ry * fz;
      const uy = -rx * fz;
      const uz = rx * fy - ry * fx;

      function proj(wx, wy, wz) {
        const dx = wx - eye[0],
          dy = wy - eye[1],
          dz = wz - eye[2];
        const zc = dx * fx + dy * fy + dz * fz;
        const xc = dx * rx + dy * ry;
        const yc = dx * ux + dy * uy + dz * uz;
        const s = focal / Math.max(2.0, zc);
        return [cx + xc * s, cyScr - yc * s, zc];
      }

      return { proj, eye };
    }

    function draw(now) {
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);

      // Warm paper radial backdrop matching slide palette
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, 18, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, "#FDFCF9");
      bg.addColorStop(1, "#F2EEE4");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const { proj, eye } = makeProjector(w, h);

      // 1. Rotating 3D tabletop reference grid (z = 0.48)
      const zFloor = 0.48;
      const gxLo = -8.2,
        gxHi = 8.2,
        gyLo = -5.2,
        gyHi = 5.2;
      const fc = [proj(gxLo, gyLo, zFloor), proj(gxHi, gyLo, zFloor), proj(gxHi, gyHi, zFloor), proj(gxLo, gyHi, zFloor)];
      ctx.beginPath();
      ctx.moveTo(fc[0][0], fc[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(fc[i][0], fc[i][1]);
      ctx.closePath();
      ctx.fillStyle = "rgba(232, 226, 214, 0.58)";
      ctx.fill();
      ctx.strokeStyle = "rgba(182, 174, 158, 0.85)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.strokeStyle = "rgba(196, 189, 174, 0.52)";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let gx = -8; gx <= 8; gx += 2) {
        const a = proj(gx, gyLo, zFloor),
          b = proj(gx, gyHi, zFloor);
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
      }
      for (let gy = -4; gy <= 4; gy += 2) {
        const a = proj(gxLo, gy, zFloor),
          b = proj(gxHi, gy, zFloor);
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
      }
      ctx.stroke();

      // Subtle floor projection shadow under core & obstacle (anchors 3D elevation)
      for (let i = 0; i < scene.shadowCells.length; i++) {
        const sc = scene.shadowCells[i];
        const s0 = proj(sc.x - 0.5, sc.y - 0.5, zFloor);
        const s1 = proj(sc.x + 0.5, sc.y - 0.5, zFloor);
        const s2 = proj(sc.x + 0.5, sc.y + 0.5, zFloor);
        const s3 = proj(sc.x - 0.5, sc.y + 0.5, zFloor);
        ctx.beginPath();
        ctx.moveTo(s0[0], s0[1]);
        ctx.lineTo(s1[0], s1[1]);
        ctx.lineTo(s2[0], s2[1]);
        ctx.lineTo(s3[0], s3[1]);
        ctx.closePath();
        ctx.fillStyle = sc.kind === "obs" ? "rgba(90, 82, 72, 0.14)" : "rgba(22, 86, 128, 0.10)";
        ctx.fill();
      }

      // 2. Back-face cull & painter-sort exterior faces by Euclidean squared distance to camera
      const visible = [];
      for (let i = 0; i < scene.faces.length; i++) {
        const f = scene.faces[i];
        const vx = eye[0] - f.cx;
        const vy = eye[1] - f.cy;
        const vz = eye[2] - f.cz;
        if (f.n[0] * vx + f.n[1] * vy + f.n[2] * vz <= 0) continue;
        visible.push({ f, d2: vx * vx + vy * vy + vz * vz });
      }
      visible.sort((a, b) => b.d2 - a.d2 || a.f.priority - b.f.priority);

      for (let i = 0; i < visible.length; i++) {
        const f = visible[i].f;
        const p0 = proj(f.verts[0][0], f.verts[0][1], f.verts[0][2]);
        const p1 = proj(f.verts[1][0], f.verts[1][1], f.verts[1][2]);
        const p2 = proj(f.verts[2][0], f.verts[2][1], f.verts[2][2]);
        const p3 = proj(f.verts[3][0], f.verts[3][1], f.verts[3][2]);
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.lineTo(p3[0], p3[1]);
        ctx.closePath();
        ctx.fillStyle = f.fill;
        ctx.fill();
        ctx.strokeStyle = f.edge;
        ctx.lineWidth = f.lw;
        ctx.stroke();
      }

      // 3. Peak m_e pulsing beacon + live 3D-tracked floating tag
      if (scene.peakVoxel) {
        const pv = scene.peakVoxel;
        const p2 = proj(pv.x, pv.y, pv.z + 0.58);
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.0045);
        ctx.beginPath();
        ctx.arc(p2[0], p2[1], 4.5 + pulse * 4.5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 212, 59, ${0.88 - pulse * 0.55})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p2[0], p2[1], 3.1, 0, Math.PI * 2);
        ctx.fillStyle = "#FFD43B";
        ctx.fill();
        ctx.strokeStyle = "#8F1616";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const lbl = `峰值 mₑ ≈ ${scene.peakVal.toFixed(2)}`;
        ctx.font = '600 10.8px "Source Serif 4", "Noto Serif SC", serif';
        const tw = ctx.measureText(lbl).width;
        const bx = Math.max(8, Math.min(w - tw - 22, p2[0] + 12));
        const by = Math.max(36, Math.min(h - 42, p2[1] - 28));
        ctx.beginPath();
        ctx.moveTo(p2[0] + 3, p2[1] - 2);
        ctx.lineTo(bx + 6, by + 11);
        ctx.strokeStyle = "rgba(184,46,32,0.80)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.strokeStyle = "rgba(198,97,63,0.88)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw + 13, 18.5, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#B82E20";
        ctx.fillText(lbl, bx + 6.5, by + 13);
      }
    }

    function loop(ts) {
      if (!active) {
        rafId = 0;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      if (autoSpin && !dragging && !userPaused) {
        yaw += dt * 0.34; // smooth ~18.5s per full revolution
      }
      draw(ts);
      rafId = requestAnimationFrame(loop);
    }

    const ctrl = {
      start() {
        if (active) return;
        active = true;
        lastTs = 0;
        draw(performance.now());
        if (!rafId) rafId = requestAnimationFrame(loop);
      },
      stop() {
        active = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      redraw() {
        draw(performance.now());
      },
      debugInfo() {
        return {
          faceCount: scene.faces.length,
          peakVal: scene.peakVal,
          peakVoxel: scene.peakVoxel,
        };
      },
    };
    canvas._v3d = ctrl;
    window.P20Voxel3D = ctrl;
  }

  window.initP20Voxel3D = function () {
    const c = document.getElementById("p20-voxel-canvas");
    if (c) mount(c);
  };
})();
