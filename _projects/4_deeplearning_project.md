---
layout: project-editorial
title: "Towards Safer Navigation"
title_sub: "Reward Shaping with Prior Topographic Knowledge in PointGoal RL"
description: "PPO navigation with continuous safety-gradient reward shaping from prior topographic maps."
img: assets/img/rl_nav.jpg
importance: 5
category: research
domain_tag: "Reinforcement Learning · Safety"
year_label: "2024"
related_publications: false
enable_d3: true
lab_line: "MARS Lab · ShanghaiTech"
footer_label: "Towards Safer RL Navigation"
authors:
  - name: "Jiajie Zhang"
    url: "/"
    sup: "1"
  - name: "Linkai Zu"
    sup: "1"
  - name: "Jintian Hu"
    sup: "1"
  - name: "Tianyang Zhao"
    sup: "1"
  - name: "Sören Schwertfeger"
    sup: "1,*"
affiliations:
  - name: "MARS Lab, ShanghaiTech University"
    sup: "1"
meta_note: "*Advisor · CS280 Deep Learning Research Project · Benchmarks: Habitat-Sim (Gibson & Matterport3D)"
cta_links:
  - label: "Full Report PDF"
    url: "/files/DeepLearing_Project_Report.pdf"
    icon: "pdf"
    style: "primary"
  - label: "Defense Slides"
    url: "/files/CS280_DL_Project_Defence.pdf"
    icon: "slides"
  - label: "GitHub Code"
    url: "https://github.com/jiajiezhang7/habitat-lab-ppo-comment"
    icon: "github"
    style: "ghost"
toc_items:
  - id: "overview"
    label: "Overview & Architecture"
  - id: "formulation"
    label: "Reward Shaping & Explorer"
  - id: "results"
    label: "RGB-D vs. RGB-Only Results"
  - id: "qualitative"
    label: "Trajectories"
  - id: "limitations"
    label: "Limitations"
  - id: "resources"
    label: "Report & Code"
_styles: |
  .p4-env-map { offset-path: path("M 985 216 V 150"); }
  .p4-map-rs { offset-path: path("M 886 98 H 856 V 66 H 824"); }
  .p4-map-re { offset-path: path("M 886 98 H 856 V 130 H 824"); }
  .p4-rs-rp { offset-path: path("M 580 66 H 548 V 98 H 516"); }
  .p4-re-rp { offset-path: path("M 580 130 H 548 V 98 H 516"); }
  .p4-rp-ppo { offset-path: path("M 416 142 V 192 H 628 V 246"); }
  .p4-rgb-lstm { offset-path: path("M 274 268 H 296 V 326 H 316"); }
  .p4-dep-lstm { offset-path: path("M 274 326 H 316"); }
  .p4-gps-lstm { offset-path: path("M 274 384 H 296 V 326 H 316"); }
  .p4-lstm-act { offset-path: path("M 498 326 H 518 V 278 H 540"); }
  .p4-lstm-crt { offset-path: path("M 498 326 H 518 V 370 H 540"); }
  .p4-act-env { offset-path: path("M 716 278 H 866"); }
  .p4-env-obs { offset-path: path("M 985 422 V 454 H 152 V 412"); }
---

<!-- ==================== 1. HEADER, AUTHENTIC ASYMMETRIC ARCHITECTURE & ABSTRACT ==================== -->
<section class="section paper-header-band" id="overview">
  <div class="wrap-wide">
    {% include project_meta.liquid %}

    <!-- AUTHENTIC TRAIN-ONLY TOPOGRAPHIC REWARD vs MAP-FREE PPO POLICY ARCHITECTURE (SYNTHESIZING dl_method.png + dl_ppo_framework.png) -->
    <div class="anim-stage" id="stage-dl" data-anim-fig="dl">
      <div class="anim-canvas">
        <svg
          class="anim-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1120 474"
          role="img"
          aria-label="Asymmetric training vs map-free test architecture: Training-only Top-Down Map distance transform feeding Safety and Exploration rewards to PPO updates, while the test-time sensor policy observes only RGB, Depth, and GPS+Compass through ResNet-18, MLP, and a 2-layer 512-unit LSTM"
        >
          <defs>
            <marker id="ar-p4-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#245B9E" />
            </marker>
            <marker id="ar-p4-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#436E36" />
            </marker>
            <marker id="ar-p4-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#A36510" />
            </marker>
            <marker id="ar-p4-view" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#70589C" />
            </marker>
          </defs>

          <!-- ===== TOP LEFT: EMPIRICAL TRANSFER SUMMARY CARD ===== -->
          <g class="a-grp" data-grp="4">
            <rect x="14" y="14" width="262" height="162" rx="12" fill="#FFFFFF" stroke="#436E36" stroke-width="1.8" />
            <path d="M 15 26 A 11 11 0 0 1 26 15 H 264 A 11 11 0 0 1 275 26 V 44 H 15 Z" fill="#EDF4EA" />
            <text x="28" y="34" style="font-size: 11.8px; font-weight: 700; fill: #2f5224">Unseen MP3D Test (Map OFF)</text>

            <rect x="26" y="54" width="238" height="48" rx="8" fill="#EDF4EA" stroke="#B7D4AE" stroke-width="1.1" />
            <text x="145" y="73" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11.5px; font-weight: 700; fill: #2f5224">
              RGB-D: +13.4% to +14.4%
            </text>
            <text x="145" y="91" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">
              Gibson 3.61→4.13 · MP3D 3.95→4.48
            </text>

            <rect x="26" y="112" width="238" height="50" rx="8" fill="#F1EDF8" stroke="#D2C5EB" stroke-width="1.1" />
            <text x="145" y="131" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11.2px; font-weight: 700; fill: #5a4284">
              RGB-Only: +0.05 to +0.06
            </text>
            <text x="145" y="149" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">
              Depth needed to bind clearance
            </text>
          </g>

          <!-- ===== TOP RIGHT: PRIVILEGED TRAINING-ONLY SHAPING BOX ===== -->
          <g class="a-grp" data-grp="1">
            <rect
              x="296"
              y="14"
              width="810"
              height="162"
              rx="14"
              fill="#FCF8EE"
              stroke="#A36510"
              stroke-width="1.9"
              stroke-dasharray="7 4"
              class="a-gate-glow"
            />
            <rect x="314" y="4" width="380" height="21" rx="10.5" fill="#A36510" />
            <text x="504" y="18" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #ffffff">
              TRAINING-ONLY PRIVILEGED REWARD · DETACHED AT TEST TIME
            </text>

            <!-- Top-Down Map & O(1) Distance Transform -->
            <rect x="886" y="46" width="204" height="104" rx="10" fill="#FFFFFF" stroke="#A36510" stroke-width="1.8" />
            <text x="988" y="74" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #8a5208">Top-Down Blank Map</text>
            <text x="988" y="96" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; fill: #1f4b8e">
              Distance Transform D(u,v)
            </text>
            <text x="988" y="117" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #4b4d47">
              Precomputed · O(1) query
            </text>
            <text x="988" y="135" text-anchor="middle" style="font-size: 9.6px; fill: #70726a">Never enters policy input</text>

            <!-- Map -> R_s and R_e -->
            <path d="M 886 98 H 856 V 66 H 828" fill="none" stroke="#A36510" stroke-width="2" class="flow-fast" marker-end="url(#ar-p4-warn)" />
            <circle r="3.2" fill="#A36510" class="a-bead p4-map-rs" style="--dur: 1.5s; --del: 0s" />
            <path d="M 886 98 H 856 V 130 H 828" fill="none" stroke="#A36510" stroke-width="2" class="flow-fast" marker-end="url(#ar-p4-warn)" />
            <circle r="3.2" fill="#A36510" class="a-bead p4-map-re" style="--dur: 1.5s; --del: -0.5s" />

            <!-- Safety Reward R_s -->
            <rect x="580" y="40" width="244" height="52" rx="9" fill="#FFFFFF" stroke="#436E36" stroke-width="1.6" />
            <text x="702" y="61" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #2f5224">
              Safety Reward R<tspan dy="2" font-size="8.5">s</tspan><tspan dy="-2">(d)</tspan>
            </text>
            <text x="702" y="80" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #4b4d47">
              −0.2 (&lt;0.5m) · +0.1 (0.5–2m) · 0.0
            </text>

            <!-- Exploration Reward R_e -->
            <rect x="580" y="104" width="244" height="52" rx="9" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.6" />
            <text x="702" y="125" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #1f4b8e">
              Exploration Reward R<tspan dy="2" font-size="8.5">e</tspan>
            </text>
            <text x="702" y="144" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #4b4d47">
              λ₁Δd_goal + λ₂𝟙(V) − λ₃𝟙(H)
            </text>

            <!-- R_s, R_e -> Reward Predictor -->
            <path d="M 580 66 H 548 V 98 H 520" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p4-good)" />
            <circle r="3.2" fill="#436E36" class="a-bead p4-rs-rp" style="--dur: 1.5s; --del: -0.2s" />
            <path d="M 580 130 H 548 V 98 H 520" fill="none" stroke="#245B9E" stroke-width="2" class="flow-fast" marker-end="url(#ar-p4-blue)" />
            <circle r="3.2" fill="#245B9E" class="a-bead p4-re-rp" style="--dur: 1.5s; --del: -0.7s" />

            <!-- Reward Predictor -->
            <rect x="316" y="54" width="200" height="88" rx="10" fill="#FBF3E2" stroke="#A36510" stroke-width="1.9" />
            <text x="416" y="84" text-anchor="middle" style="font-size: 12.2px; font-weight: 700; fill: #8a5208">Reward Predictor</text>
            <text x="416" y="106" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #222320">
              r = r_base + αR_e + βR_s
            </text>
            <text x="416" y="126" text-anchor="middle" style="font-size: 9.6px; fill: #70726a">Scalar PPO return signal</text>
          </g>

          <!-- ===== PRIVILEGED REWARD DROP INTO PPO UPDATE (TRAIN ONLY) ===== -->
          <g class="a-grp" data-grp="1 3">
            <path
              d="M 416 142 V 192 H 628 V 242"
              fill="none"
              stroke="#A36510"
              stroke-width="2.1"
              stroke-dasharray="6 4"
              marker-end="url(#ar-p4-warn)"
            />
            <circle r="3.5" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p4-rp-ppo" style="--dur: 2.2s; --del: 0s" />
            <rect x="434" y="182" width="176" height="20" rx="6" fill="#FFFFFF" />
            <text x="522" y="195" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; font-weight: 700; fill: #8a5208">
              r_t → PPO Update (Train Only)
            </text>
          </g>

          <!-- ===== ENVIRONMENT POSE UP TO DISTANCE TRANSFORM (TRAIN ONLY) ===== -->
          <g class="a-grp" data-grp="1">
            <path
              d="M 985 216 V 154"
              fill="none"
              stroke="#A36510"
              stroke-width="2"
              stroke-dasharray="5 3"
              marker-end="url(#ar-p4-warn)"
            />
            <circle r="3.3" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p4-env-map" style="--dur: 1.5s; --del: -0.3s" />
            <text x="996" y="196" style="font-family: var(--font-mono); font-size: 9.6px; font-weight: 700; fill: #8a5208">Pose (u_t, v_t)</text>
          </g>

          <!-- ===== BOTTOM LEFT: MAP-FREE PPO SENSOR POLICY (TRAIN & TEST) ===== -->
          <rect x="14" y="216" width="722" height="206" rx="14" fill="#F5F8FC" stroke="#245B9E" stroke-width="1.9" />
          <rect x="30" y="206" width="330" height="21" rx="10.5" fill="#1F4B8E" />
          <text x="195" y="220" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #ffffff">
            MAP-FREE SENSOR POLICY (PPO) · ACTIVE AT TRAIN &amp; TEST
          </text>

          <!-- 3 Exact Sensor Modalities & Encoders (from dl_ppo_framework.png) -->
          <g class="a-grp" data-grp="2">
            <!-- RGB -->
            <rect x="30" y="244" width="244" height="48" rx="8" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.6" />
            <text x="42" y="264" style="font-size: 11.4px; font-weight: 700; fill: #1f4b8e">RGB (256×256×3)</text>
            <text x="42" y="281" style="font-family: var(--font-mono); font-size: 9.8px; fill: #4b4d47">→ ResNet-18 Encoder</text>

            <!-- Depth (Highlighted: Essential for Safety) -->
            <rect x="30" y="302" width="244" height="48" rx="8" fill="#EDF4EA" stroke="#436E36" stroke-width="1.9" />
            <text x="42" y="322" style="font-size: 11.4px; font-weight: 700; fill: #2f5224">Depth (256×256×1)</text>
            <text x="42" y="339" style="font-family: var(--font-mono); font-size: 9.8px; fill: #436e36">→ ResNet · Key for Clearance</text>

            <!-- GPS + Compass -->
            <rect x="30" y="360" width="244" height="48" rx="8" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.6" />
            <text x="42" y="380" style="font-size: 11.4px; font-weight: 700; fill: #1f4b8e">GPS + Compass (2D)</text>
            <text x="42" y="397" style="font-family: var(--font-mono); font-size: 9.8px; fill: #4b4d47">→ MLP (2 → 32 → 512)</text>

            <!-- Encoders -> LSTM -->
            <path d="M 274 268 H 296 V 326 H 312" fill="none" stroke="#245B9E" stroke-width="1.9" class="flow-fast" marker-end="url(#ar-p4-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p4-rgb-lstm" style="--dur: 1.6s; --del: 0s" />
            <path d="M 274 326 H 312" fill="none" stroke="#436E36" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p4-good)" />
            <circle r="3.2" fill="#436E36" class="a-bead p4-dep-lstm" style="--dur: 1.4s; --del: -0.3s" />
            <path d="M 274 384 H 296 V 326 H 312" fill="none" stroke="#245B9E" stroke-width="1.9" class="flow-fast" marker-end="url(#ar-p4-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p4-gps-lstm" style="--dur: 1.6s; --del: -0.6s" />
          </g>

          <!-- 2-Layer LSTM Fusion -->
          <g class="a-grp" data-grp="2 3">
            <rect x="316" y="272" width="182" height="108" rx="12" fill="#FBF3E2" stroke="#A36510" stroke-width="1.8" />
            <text x="407" y="306" text-anchor="middle" style="font-size: 12.6px; font-weight: 700; fill: #8a5208">2-Layer LSTM</text>
            <text x="407" y="328" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.6px; font-weight: 700; fill: #222320">
              hidden = 512
            </text>
            <text x="407" y="350" text-anchor="middle" style="font-size: 10px; fill: #4b4d47">Temporal feature fusion</text>

            <!-- LSTM -> Actor & Critic -->
            <path d="M 498 326 H 518 V 278 H 536" fill="none" stroke="#70589C" stroke-width="2" class="flow-fast" marker-end="url(#ar-p4-view)" />
            <circle r="3.1" fill="#70589C" class="a-bead p4-lstm-act" style="--dur: 1.5s; --del: -0.2s" />
            <path d="M 498 326 H 518 V 370 H 536" fill="none" stroke="#70589C" stroke-width="2" class="flow-fast" marker-end="url(#ar-p4-view)" />
            <circle r="3.1" fill="#70589C" class="a-bead p4-lstm-crt" style="--dur: 1.5s; --del: -0.6s" />
          </g>

          <!-- Actor & Critic Heads -->
          <g class="a-grp" data-grp="3">
            <rect x="540" y="246" width="176" height="64" rx="10" fill="#F1EDF8" stroke="#70589C" stroke-width="1.8" />
            <text x="628" y="272" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #5a4284">Actor Head</text>
            <text x="628" y="292" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #4b4d47">
              4 actions (fwd/L/R/stop)
            </text>

            <rect x="540" y="338" width="176" height="64" rx="10" fill="#F1EDF8" stroke="#70589C" stroke-width="1.6" />
            <text x="628" y="364" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #5a4284">Critic Head</text>
            <text x="628" y="384" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #4b4d47">
              State value V(s_t)
            </text>
          </g>

          <!-- Actor -> Habitat-Sim Action Conduit -->
          <g class="a-grp" data-grp="3 4">
            <path d="M 716 278 H 862" fill="none" stroke="#436E36" stroke-width="2.3" class="flow-fast" marker-end="url(#ar-p4-good)" />
            <circle r="3.6" fill="#436E36" stroke="#fff" stroke-width="1.1" class="a-bead p4-act-env" style="--dur: 1.5s; --del: 0s" />
            <rect x="748" y="255" width="102" height="19" rx="6" fill="#FFFFFF" />
            <text x="799" y="268" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #2f5224">
              Action a_t
            </text>
          </g>

          <!-- ===== BOTTOM RIGHT: HABITAT-SIM ENVIRONMENT ===== -->
          <g class="a-grp" data-grp="2 4">
            <rect x="866" y="216" width="240" height="206" rx="14" fill="#FFFFFF" stroke="#436E36" stroke-width="1.9" />
            <path d="M 867 228 A 11 11 0 0 1 878 217 H 1094 A 11 11 0 0 1 1105 228 V 248 H 867 Z" fill="#EDF4EA" />
            <text x="986" y="238" text-anchor="middle" style="font-size: 12.2px; font-weight: 700; fill: #2f5224">Habitat-Sim Environment</text>

            <rect x="884" y="264" width="204" height="54" rx="8" fill="#FAF8F4" stroke="#DCD8CE" stroke-width="1.1" />
            <text x="986" y="286" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">Gibson &amp; Matterport3D</text>
            <text x="986" y="304" text-anchor="middle" style="font-size: 10px; fill: #4b4d47">PointGoal indoor navigation</text>

            <rect x="884" y="330" width="204" height="72" rx="8" fill="#F4F8FD" stroke="#B8CEE8" stroke-width="1.1" />
            <text x="986" y="352" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.2px; font-weight: 700; fill: #1f4b8e">
              5M Steps · 4 Workers
            </text>
            <text x="986" y="371" text-anchor="middle" style="font-size: 10px; fill: #4b4d47">~10 GPU-hrs per config</text>
            <text x="986" y="389" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #436e36">
              Eval: Unseen MP3D splits
            </text>
          </g>

          <!-- ===== BOTTOM OBSERVATION RETURN LOOP: Habitat-Sim -> Encoders ===== -->
          <g class="a-grp" data-grp="2 4">
            <path
              d="M 985 422 V 454 H 152 V 412"
              fill="none"
              stroke="#245B9E"
              stroke-width="2.1"
              class="flow-fast"
              marker-end="url(#ar-p4-blue)"
            />
            <circle r="3.6" fill="#245B9E" stroke="#fff" stroke-width="1.1" class="a-bead p4-env-obs" style="--dur: 3.2s; --del: 0s" />
            <circle r="3.6" fill="#245B9E" stroke="#fff" stroke-width="1.1" class="a-bead p4-env-obs" style="--dur: 3.2s; --del: -1.6s" />
            <rect x="404" y="443" width="332" height="21" rx="6" fill="#FFFFFF" />
            <text x="570" y="457" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #1f4b8e">
              Egocentric Observations (RGB · Depth · GPS+Compass)
            </text>
          </g>
        </svg>
      </div>
    </div>

    <div class="fig-bar">
      <div class="fig-note" id="note-dl">
        <b>Full Loop:</b> Privileged top-down distance transforms shape scalar PPO returns strictly during training; at test time, the dashed amber
        branch detaches and only the sensor-only ResNet + 2-layer LSTM policy runs.
      </div>
      <div class="seg" role="group" aria-label="RL Architecture Stages" data-anim-ctl="dl">
        <button
          data-step="0"
          aria-pressed="true"
          data-note="<b>Full Loop:</b> Privileged top-down distance transforms shape scalar PPO returns strictly during training; at test time, the dashed amber branch detaches and only the sensor-only ResNet + 2-layer LSTM policy runs."
        >
          Full Loop
        </button>
        <button
          data-step="1"
          data-note="<b>1. Train-Only Shaping:</b> Precomputed top-down map distance transform <i>D</i>(<i>u</i>,<i>v</i>) feeds <i>R</i><sub>s</sub> and <i>R</i><sub>e</sub> into the Reward Predictor for PPO updates only—never entering observations."
        >
          1. Train-Only Reward
        </button>
        <button
          data-step="2"
          data-note="<b>2. Sensor Encoders:</b> RGB (256×256×3) and Depth (256×256×1) pass through ResNet backbones alongside a 2D→32→512 GPS+Compass MLP into a 2-layer 512-unit LSTM."
        >
          2. Policy Backbone
        </button>
        <button
          data-step="3"
          data-note="<b>3. PPO Actor–Critic:</b> Actor outputs 4 discrete PointGoal actions (forward, turn left, turn right, stop) while Critic estimates <i>V</i>(<i>s<sub>t</sub></i>) under shaped advantages."
        >
          3. Actor–Critic
        </button>
        <button
          data-step="4"
          data-note="<b>4. Map-Free Transfer:</b> With shaping turned off on unseen MP3D scenes, RGB-D Path Safety climbs +13.4% to +14.4% while RGB-only gains collapse (+0.05–0.06)."
        >
          4. Unseen Eval
        </button>
      </div>
    </div>

    <div class="abstract-box">
      <div class="abstract-label">Abstract</div>
      <p>
        End-to-end RL navigators routinely graze walls and doorways because sparse collision termination gives zero proximity feedback prior to
        impact. We exploit prior topographic maps strictly inside the <strong>training reward function</strong>—never in the policy's observation
        space—via an <i>O</i>(1) precomputed Euclidean distance transform.
      </p>
      <p>
        Evaluated on Habitat-Sim PointGoal Navigation across <strong>Gibson</strong> and <strong>Matterport3D</strong> with reward shaping disabled at
        test time, RGB-D PPO policies lift <strong>Path Safety</strong> by <strong>+14.4%</strong> (Gibson→MP3D: <code>3.61 → 4.13</code>) and
        <strong>+13.4%</strong> (MP3D→MP3D: <code>3.95 → 4.48</code>) while preserving Success and SPL. Running the exact same training regime on
        <strong>RGB-only</strong> agents yields near-zero gain (<code>+0.05–0.06</code>), pinpointing depth perception as the prerequisite for
        internalizing clearance from scalar rewards.
      </p>
    </div>

  </div>
</section>

<!-- ==================== 2. FORMULATION & INTERACTIVE DISTANCE EXPLORER ==================== -->
<section class="section section-soft" id="formulation">
  <div class="wrap-wide">
    <div class="sec-kicker">Mathematical Formulation</div>
    <h2 class="sec-title">Dual Reward Mechanism &amp; Interactive Proximity Field</h2>
    <p class="lead">
      A safety penalty alone makes agents overly timid and prone to freezing. We pair an anti-stagnation <strong>exploration reward</strong> with a
      tiered <strong>safety reward</strong> queried in <i>O</i>(1) time from a precomputed Euclidean distance transform <i>D</i>(<i>u</i>, <i>v</i>).
    </p>

    <div class="grid-3" style="margin-top: 24px">
      <div class="eq-box" style="margin-top: 0; flex-direction: column; align-items: flex-start">
        <div style="display: flex; width: 100%; justify-content: space-between; align-items: center">
          <span class="card-kicker t-body" style="margin: 0">Exploration Reward</span>
          <span class="eq-num">Eq. (1)</span>
        </div>
        <div class="eq-formula num" style="font-size: 0.96rem">
          <span class="eq-var">R</span><sub>exp</sub> = &lambda;<sub>1</sub>&Delta;<span class="eq-var">d</span><sub>goal</sub> + &lambda;<sub
            >2</sub
          >&#120128;(<span class="eq-var">s<sub>t</sub></span> &isin; <span class="eq-var">V</span>) &minus; &lambda;<sub>3</sub>&#120128;(<span
            class="eq-var"
            >s<sub>t</sub></span
          >
          &isin; <span class="eq-var">H</span>)
        </div>
        <p style="font-size: 0.8rem; color: var(--muted)">
          Rewards goal progress &amp; valid moves (<span class="eq-var">V</span>); penalizes looping through visited states (<span class="eq-var"
            >H</span
          >).
        </p>
      </div>

      <div class="eq-box" style="margin-top: 0; flex-direction: column; align-items: flex-start">
        <div style="display: flex; width: 100%; justify-content: space-between; align-items: center">
          <span class="card-kicker t-good" style="margin: 0">Tiered Safety Reward</span>
          <span class="eq-num">Eq. (2)</span>
        </div>
        <div class="eq-formula num" style="font-size: 0.93rem">
          <span class="eq-var">R</span><sub>safe</sub>(<span class="eq-var">d</span>) =
          <span class="t-world"><strong>&minus;0.2</strong></span> (<span class="eq-var">d</span>&lt;0.5m) ·
          <span class="t-good"><strong>+0.1</strong></span> (0.5&ndash;2.0m) · <strong>0.0</strong> (&ge;2.0m)
        </div>
        <p style="font-size: 0.8rem; color: var(--muted)">
          Dense distance-transform feedback penalizes close grazing and rewards a human-like buffer.
        </p>
      </div>

      <div class="eq-box" style="margin-top: 0; flex-direction: column; align-items: flex-start">
        <div style="display: flex; width: 100%; justify-content: space-between; align-items: center">
          <span class="card-kicker t-view" style="margin: 0">Path Safety Metric</span>
          <span class="eq-num">Eq. (3)</span>
        </div>
        <div class="eq-formula num" style="font-size: 0.96rem">
          PathSafety(&tau;) = (1 / (<span class="eq-var">T</span>+1)) &Sigma;<sub><span class="eq-var">t</span>=0..<span class="eq-var">T</span></sub>
          <span class="eq-var">D</span>(<span class="eq-var">u<sub>t</sub></span
          >, <span class="eq-var">v<sub>t</sub></span
          >)
        </div>
        <p style="font-size: 0.8rem; color: var(--muted)">
          Trajectory-averaged Euclidean distance to nearest obstacle on top-down map <span class="eq-var">M</span>.
        </p>
      </div>
    </div>

    <!-- INTERACTIVE OBSTACLE DISTANCE REWARD EXPLORER -->
    <div class="sim-stage" style="margin-top: 26px">
      <span class="sim-tag">Interactive Eq. (2) Explorer</span>
      <div class="sim-bar">
        <div class="range-wrap">
          <label for="rl-dist-slider" style="font-size: 0.86rem; font-weight: 600; color: var(--ink)">
            Distance to nearest obstacle <i>d</i>(<i>s<sub>t</sub></i>):
          </label>
          <input class="range-input" id="rl-dist-slider" type="range" min="0.10" max="3.00" step="0.05" value="1.15" />
          <span class="num" id="rl-dist-val" style="font-family: var(--font-mono); font-weight: 700; color: var(--accent)">1.15 m</span>
        </div>
        <div style="display: flex; align-items: center; gap: 10px">
          <span style="font-family: var(--font-mono); font-size: 0.88rem; color: var(--ink-2)">
            <i>R</i><sub>safety</sub> = <strong id="rl-rew-val" style="color: var(--ink)">+0.1</strong>
          </span>
          <span class="status-badge ok" id="rl-zone-badge">Safety Buffer (0.5 ≤ d &lt; 2.0 m)</span>
        </div>
      </div>

      <div class="sim-output">
        <svg viewBox="0 0 500 132" role="img" aria-label="Interactive corridor cross-section showing Penalty Zone, Safety Zone, and Neutral Zone">
          <rect x="20" y="16" width="56" height="92" rx="4" fill="#222320" />
          <text x="48" y="66" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; fill: #f6f6ef">
            WALL
          </text>
          <rect x="76" y="16" width="65.7" height="92" fill="#FAEBE5" />
          <text x="109" y="34" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.5px; font-weight: 700; fill: #c04e2a">
            −0.2
          </text>
          <rect x="141.7" y="16" width="197" height="92" fill="#EDF4EA" />
          <text x="240" y="34" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.5px; font-weight: 700; fill: #436e36">
            Safety Buffer (+0.1)
          </text>
          <rect x="338.7" y="16" width="131.3" height="92" fill="#EAF1FA" />
          <text x="404" y="34" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.5px; font-weight: 700; fill: #245b9e">
            Neutral (0.0)
          </text>
          <line x1="141.7" y1="16" x2="141.7" y2="108" stroke="#C04E2A" stroke-width="1.2" stroke-dasharray="3 3" />
          <line x1="338.7" y1="16" x2="338.7" y2="108" stroke="#436E36" stroke-width="1.2" stroke-dasharray="3 3" />
          <text x="76" y="124" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; fill: #70726a">0 m</text>
          <text x="141.7" y="124" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; fill: #c04e2a">0.5 m</text>
          <text x="338.7" y="124" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; fill: #436e36">2.0 m</text>
          <text x="470" y="124" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; fill: #70726a">3.0 m</text>
          <line id="rl-dist-line" x1="76" y1="74" x2="217" y2="74" stroke="#436E36" stroke-width="2.4" stroke-dasharray="4 3" />
          <text
            id="rl-dist-svg-label"
            x="150"
            y="64"
            text-anchor="middle"
            style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; fill: #436e36"
          >
            d = 1.15 m
          </text>
          <circle id="rl-agent-dot" cx="227" cy="74" r="10" fill="#436E36" stroke="#ffffff" stroke-width="2.4" />
        </svg>

        <div class="card card-soft">
          <div class="card-kicker t-body">Policy Shaping Interpretation</div>
          <p id="rl-zone-desc">
            Optimal clearance band: positive shaping encourages human-like obstacle margin while progressing toward the target.
          </p>
        </div>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 3. QUANTITATIVE RESULTS (VERIFIED D3 CHARTS) ==================== -->
<section class="section" id="results">
  <div class="wrap-wide">
    <div class="sec-kicker">Experimental Findings</div>
    <h2 class="sec-title">RGB-D Internalizes Safety (+13–14%); RGB-Only Exposes the Depth Boundary</h2>
    <p class="lead">
      Hover any bar for exact values from our
      <a class="prose-link" href="{{ '/files/DeepLearing_Project_Report.pdf' | relative_url }}" target="_blank" rel="noopener noreferrer"
        >project report</a
      >
      (Figures 4–5 and Table 1). Both Gibson-trained and MP3D-trained agents are evaluated on <strong>unseen Matterport3D</strong> scenes with active
      reward shaping turned <strong>off</strong>.
    </p>

    <div class="grid-2" style="margin-top: 26px">
      <div class="chart-card">
        <div class="chart-caption">RGB-D Path Safety Score on Unseen MP3D (Report Fig. 4)</div>
        <div class="chart-box" data-chart="dl_rgbd_safety"></div>
        <p class="chart-footnote">
          With depth observations, reward shaping lifts Path Safety by <strong>+0.52 (+14.4%)</strong> for Gibson-trained agents and
          <strong>+0.53 (+13.4%)</strong> for MP3D-trained agents—even after shaping is removed at evaluation.
        </p>
      </div>

      <div class="chart-card">
        <div class="chart-caption">Modality Boundary: RGB-Only Ablation (Report Fig. 5, Same Scale)</div>
        <div class="chart-box" data-chart="dl_rgb_ablation"></div>
        <p class="chart-footnote">
          Without depth input, RGB-only agents stay far lower (<code>2.43→2.49</code>, <code>2.96→3.01</code>), confirming that depth perception is
          essential to bind proximity penalties to generalizable avoidance actions.
        </p>
      </div>
    </div>

    <blockquote class="pull-quote">
      “A scalar training-time proximity penalty transfers to unseen environments only when the policy has geometric sensing: with Depth, clearance
      rises +13–14%; without Depth, the same shaping collapses to near-zero gain.”
    </blockquote>

    <!-- Verified Booktabs Table 1 -->
    <div class="table-wrap" style="margin-top: 24px">
      <div class="chart-caption" style="margin-bottom: 10px">Table 1 · Multi-Seed Success Rate &amp; SPL for RGB-D Agents (from Project Report)</div>
      <table class="data-table">
        <thead>
          <tr>
            <th>Agent Configuration</th>
            <th>Training Budget</th>
            <th>Success Rate</th>
            <th>SPL</th>
            <th>Path Safety (Fig. 4)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>gibson_rgbd</code> (Baseline)</td>
            <td>5M steps (~10 GPU-h)</td>
            <td>0.230</td>
            <td>0.262</td>
            <td>3.61</td>
          </tr>
          <tr class="row-highlight">
            <td><code>gibson_rgbd_shaped</code> (Ours)</td>
            <td>5M steps (~10 GPU-h)</td>
            <td>0.236 (+0.006)</td>
            <td>0.279 (+0.017)</td>
            <td>4.13 (+14.4%)</td>
          </tr>
          <tr>
            <td><code>mp3d_rgbd</code> (Baseline)</td>
            <td>5M steps (~10 GPU-h)</td>
            <td>0.343</td>
            <td>0.341</td>
            <td>3.95</td>
          </tr>
          <tr class="row-highlight">
            <td><code>mp3d_rgbd_shaped</code> (Ours)</td>
            <td>5M steps (~10 GPU-h)</td>
            <td>0.353 (+0.010)</td>
            <td>0.339 (−0.002)</td>
            <td>4.48 (+13.4%)</td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</section>

<!-- ==================== 4. QUALITATIVE TRAJECTORIES ==================== -->
<section class="section section-soft" id="qualitative">
  <div class="wrap-wide">
    <div class="sec-kicker">Qualitative Evidence</div>
    <h2 class="sec-title">Top-Down Distance Zones &amp; Matched-Seed Trajectories</h2>
    <p class="lead">
      Matched seeds on Habitat floorplans show shaped RGB-D agents eliminating tight wall-hugging detours while reaching identical targets.
    </p>

    <div class="grid-2" style="margin-top: 24px">
      <article class="photo-card">
        <div class="photo-frame auto-h light-bg contain-img">
          <img
            src="{{ '/assets/img/deeplearning-project/dl_rewardshaping.png' | relative_url }}"
            alt="Top-down distance transform reward zones diagram"
          />
          <span class="photo-badge t-good">Top-Down Distance Transform Zones</span>
        </div>
        <div class="photo-meta">
          <h4>Spatial Safety Gradient</h4>
          <p>Continuous proximity field computed from blank top-down occupancy grids, separating Penalty and Safety buffer bands.</p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame auto-h light-bg contain-img">
          <img
            src="{{ '/assets/img/deeplearning-project/dl_result_1.png' | relative_url }}"
            alt="Matched Seed 243 and Seed 89 trajectory comparisons"
          />
          <span class="photo-badge t-body">Matched Seeds (Seed 243 &amp; 89)</span>
        </div>
        <div class="photo-meta">
          <h4>Baseline (Left) vs. Shaped (Right) Paths</h4>
          <p>Shaped policies avoid dead-end wall approaches while tracking geodesic shortest paths cleanly through narrow doorways.</p>
        </div>
      </article>
    </div>

    <div class="tech-chips" style="margin-top: 22px">
      <span class="tech-chip">PyTorch</span>
      <span class="tech-chip">Habitat-Sim v2</span>
      <span class="tech-chip">Habitat-Lab</span>
      <span class="tech-chip">PPO</span>
      <span class="tech-chip">ResNet-18 + 2-Layer LSTM</span>
      <span class="tech-chip">Matterport3D</span>
      <span class="tech-chip">Gibson</span>
      <span class="tech-chip">Distance Transform</span>
    </div>

  </div>
</section>

<!-- ==================== 5. LIMITATIONS ==================== -->
<section class="section" id="limitations">
  <div class="wrap">
    <div class="sec-kicker">Limitations</div>
    <h2 class="sec-title">Study Boundaries</h2>
    <div class="card" style="margin-top: 18px; border-left: 3.5px solid var(--c-world)">
      <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 10px; font-size: 0.94rem; color: var(--ink-2)">
        <li>
          <strong>Simulation only:</strong> All policies were evaluated in Habitat-Sim with noiseless GPS+Compass; bridging noisy depth cameras and
          odometry drift on physical hardware remains untested.
        </li>
        <li>
          <strong>Static distance fields:</strong> Precomputed top-down transforms model fixed architecture only; extending safety shaping to moving
          pedestrians requires online dynamic proximity fields.
        </li>
        <li>
          <strong>Monocular RGB gap:</strong> RGB-only agents failed to internalize clearance under scalar shaping; auxiliary monocular depth
          supervision or 3D geometric pretraining is likely required to close that gap.
        </li>
      </ul>
    </div>
  </div>
</section>

<!-- ==================== 6. RESOURCES ==================== -->
<section class="section section-soft" id="resources">
  <div class="wrap">
    <div class="sec-kicker">Report, Slides &amp; Code</div>
    <h2 class="sec-title">Project Artifacts</h2>
    <p class="lead" style="font-size: 0.96rem">
      Joint work by Jiajie Zhang, Linkai Zu, Jintian Hu, and Tianyang Zhao at MARS Lab, ShanghaiTech University (Advisor: Prof. Sören Schwertfeger).
    </p>

    <div class="resource-grid">
      <a class="resource-card" href="{{ '/files/DeepLearing_Project_Report.pdf' | relative_url }}" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Full Paper Report · PDF</span>
        <span class="r-name">Detailed Project Report (8 pp.)</span>
        <span class="r-desc">Formal equations, Habitat setup, Table 1 &amp; Figs. 4–5</span>
      </a>
      <a class="resource-card" href="{{ '/files/CS280_DL_Project_Defence.pdf' | relative_url }}" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Defense Slides · PDF</span>
        <span class="r-name">CS280 Deep Learning Defense</span>
        <span class="r-desc">Presentation deck summarizing motivation &amp; visual results</span>
      </a>
      <a class="resource-card" href="https://github.com/jiajiezhang7/habitat-lab-ppo-comment" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Code Repository</span>
        <span class="r-name">habitat-lab-ppo-comment</span>
        <span class="r-desc">Annotated Habitat-Lab PPO reward shaping implementation</span>
      </a>
    </div>

  </div>
</section>
