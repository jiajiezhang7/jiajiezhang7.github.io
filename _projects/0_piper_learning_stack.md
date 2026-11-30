---
layout: project-editorial
title: "Dual-Arm PiPER Learning Stack"
title_sub: "From CAN Frames to Closed-Loop Bimanual Manipulation Policies"
description: "Built a full real-robot learning stack for a bimanual PiPER platform; ACT stacks five cups autonomously."
img: assets/img/piper/rollout_poster.jpg
importance: 1
featured: true
category: research
domain_tag: "Bimanual Manipulation"
year_label: "2026"
related_publications: false
lab_line: "PEAK Lab · HKUST(GZ)"
footer_label: "Dual-Arm PiPER Learning Stack"
authors:
  - name: "Jiajie Zhang"
    url: "/"
affiliations:
  - name: "PEAK Lab, The Hong Kong University of Science and Technology (Guangzhou)"
meta_note: "Sole Engineer (Hardware · ROS 2 · Teleoperation · Training · Safety Gateway) · Aug–Oct 2026"
cta_links:
  - label: "Full 1× Rollout"
    url: "#results"
    icon: "video"
    style: "primary"
  - label: "3-Loop Architecture"
    url: "#architecture"
    icon: "external"
    style: "ghost"
  - label: "Hardware Postmortems"
    url: "#notes"
    icon: "paper"
    style: "ghost"
toc_items:
  - id: "overview"
    label: "Overview"
  - id: "architecture"
    label: "3-Loop Architecture"
  - id: "subsystems"
    label: "Teleoperation Rig"
  - id: "results"
    label: "Real-Robot Rollout"
  - id: "notes"
    label: "Engineering Notes"
  - id: "next"
    label: "What's Next"
_styles: |
  .p0-teleop-down { offset-path: path("M 180 286 V 320"); }
  .p0-rec-up { offset-path: path("M 560 320 V 286"); }
  .p0-gw-down { offset-path: path("M 936 286 V 320"); }
  .p0-bus-hw-l { offset-path: path("M 260 356 V 386"); }
  .p0-bus-hw-r { offset-path: path("M 860 356 V 386"); }
  .p0-hw-state { offset-path: path("M 560 386 V 356"); }
  .p0-train-deploy { offset-path: path("M 744 148 H 772"); }
---

<!-- ==================== 1. HEADER, HERO ROLLOUT & SUMMARY ==================== -->
<section class="section paper-header-band" id="overview">
  <div class="wrap-wide">
    {% include project_meta.liquid %}

    <div class="hero-video-stage">
      <div class="hero-video-frame">
        <video
          id="piper-hero-video"
          autoplay
          muted
          loop
          playsinline
          preload="metadata"
          poster="{{ '/assets/img/piper/rollout_poster.jpg' | relative_url }}"
          aria-label="ACT policy autonomously stacking five cups with two PiPER arms, 4x speed"
          data-smart-play
        >
          <source src="{{ '/assets/video/piper/hero_rollout_4x.mp4' | relative_url }}" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <span class="hero-pill hero-pill-l">Autonomous · ACT</span>
        <span class="hero-pill hero-pill-r">4× Speed</span>
      </div>
      <div class="hero-caption">
        <span><strong>Real-robot autonomous rollout:</strong> ACT stacking five cups with both arms, zero teleoperation input.</span>
        <a class="prose-link" href="#results">Watch unedited 1× rollout →</a>
      </div>
    </div>

    <div class="abstract-box">
      <div class="abstract-label">Summary</div>
      <p>
        I built the complete real-robot learning pipeline for a bimanual <strong>AgileX PiPER</strong> platform: serial-bound hardware bring-up,
        Lighthouse-tracked handheld teleoperation, a versioned <strong>30 Hz · 14-D</strong> data contract, multi-family policy training, and a
        fail-closed deployment gateway. With it I collected <strong>100 teleoperated demonstrations (57.45 min)</strong> and deployed learned policies
        on the real robot.
      </p>
      <p>
        Upstream drivers and SDKs (<code>pyAgxArm</code>, <code>agx_arm_ros</code>, <code>pika_ros</code>, <code>LeRobot</code>) remain pinned at
        exact commits; the integration layer, versioned schema contracts, gRPC safety gateway, training ladder, and <strong>185 automated tests</strong>
        are what I built.
      </p>
      <div class="abstract-meta-strip">
        <span><b>Platform:</b> 2× AgileX PiPER (6-DoF) · 2× Pika Gripper · 2× Pika Sense · 4× RealSense (D405 + D435i)</span>
        <span><b>Software:</b> ROS 2 Jazzy · Python · LeRobot v3 · PyTorch · Pinocchio · gRPC</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 2. TRUE 3-LOOP LAYERED ARCHITECTURE ==================== -->
<section class="section section-soft" id="architecture">
  <div class="wrap-wide">
    <div class="sec-kicker">Architecture</div>
    <h2 class="sec-title">One Shared Hardware Layer, Three Parallel Loops Above It</h2>
    <p class="lead">
      Rather than wiring bespoke scripts for each policy, the stack separates into one shared ROS 2 hardware layer beneath a single
      <strong>30 Hz · 14-D joint-target contract</strong>. Teleoperation and learned policies are completely interchangeable sources of joint
      targets; the recorder <strong>only subscribes</strong>.
    </p>

    <!-- AUTHENTIC LAYERED 3-LOOP HARDWARE ARCHITECTURE (SVG ANIMATED) -->
    <div class="anim-stage" id="stage-piper" data-anim-fig="piper" style="margin-top: 26px">
      <div class="anim-canvas">
        <svg
          class="anim-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1120 492"
          role="img"
          aria-label="Layered PiPER architecture: three parallel upper loops (Teleoperation, Subscribe-Only Recording and Training, Fail-Closed Policy Deployment) over one shared 30 Hz 14-D contract bus and ROS 2 hardware layer"
        >
          <defs>
            <marker id="ar-p0-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#245B9E" />
            </marker>
            <marker id="ar-p0-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#436E36" />
            </marker>
            <marker id="ar-p0-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#A36510" />
            </marker>
            <marker id="ar-p0-view" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#70589C" />
            </marker>
          </defs>

          <!-- ===== LOOP 1 (LEFT): TELEOPERATION SOURCE ===== -->
          <g class="a-grp" data-grp="2">
            <rect x="14" y="14" width="332" height="272" rx="12" fill="#FFFFFF" stroke="#70589C" stroke-width="1.8" />
            <path d="M 15 26 A 11 11 0 0 1 26 15 H 334 A 11 11 0 0 1 345 26 V 46 H 15 Z" fill="#F1EDF8" />
            <text x="28" y="36" style="font-size: 13px; font-weight: 700; fill: #5a4284">Loop 1 · Teleoperation Source</text>

            <rect x="30" y="60" width="300" height="54" rx="9" fill="#FAF8F4" stroke="#DCD8CE" stroke-width="1.2" />
            <text x="180" y="81" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #222320">
              2× Lighthouse + Pika Sense (~164 Hz)
            </text>
            <text x="180" y="100" text-anchor="middle" style="font-size: 10.5px; fill: #70726a">
              Native ROS 2 Jazzy tracker node (replaces Humble binary)
            </text>

            <path d="M 180 114 V 132" fill="none" stroke="#70589C" stroke-width="1.8" class="flow-fast" marker-end="url(#ar-p0-view)" />

            <rect x="30" y="136" width="300" height="60" rx="9" fill="#F6F3FB" stroke="#D2C5EB" stroke-width="1.2" />
            <text x="180" y="158" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #5a4284">
              Relative-Pose Numerical IK + 1:1 Gripper
            </text>
            <text x="180" y="178" text-anchor="middle" style="font-size: 10.5px; fill: #4b4d47">
              No base-to-tracker frame registration required
            </text>

            <path d="M 180 196 V 214" fill="none" stroke="#70589C" stroke-width="1.8" class="flow-fast" marker-end="url(#ar-p0-view)" />

            <rect x="30" y="218" width="300" height="52" rx="9" fill="#FAF8F4" stroke="#70589C" stroke-width="1.3" />
            <text x="180" y="240" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; fill: #5a4284">
              Outputs: 14-D Commanded Targets
            </text>
            <text x="180" y="257" text-anchor="middle" style="font-size: 10.3px; fill: #70726a">
              Same smoothed joint mode used at policy runtime
            </text>
          </g>

          <!-- ===== LOOP 2 (CENTER): SUBSCRIBE-ONLY RECORDER & TRAINING ===== -->
          <g class="a-grp" data-grp="3">
            <rect x="372" y="14" width="372" height="272" rx="12" fill="#FFFFFF" stroke="#436E36" stroke-width="1.8" />
            <path d="M 373 26 A 11 11 0 0 1 384 15 H 732 A 11 11 0 0 1 743 26 V 46 H 373 Z" fill="#EDF4EA" />
            <text x="386" y="36" style="font-size: 13px; font-weight: 700; fill: #2f5224">Loop 2 · Subscribe-Only Data &amp; Training</text>

            <rect x="388" y="60" width="340" height="58" rx="9" fill="#EDF4EA" stroke="#B7D4AE" stroke-width="1.2" />
            <text x="558" y="80" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">
              3 Policy Families Trained on Identical Dataset
            </text>
            <rect x="404" y="89" width="84" height="22" rx="6" fill="#436E36" />
            <text x="446" y="104" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; fill: #fff">ACT</text>
            <rect x="500" y="89" width="116" height="22" rx="6" fill="#245B9E" />
            <text x="558" y="104" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; fill: #fff">
              Diffusion Policy
            </text>
            <rect x="628" y="89" width="84" height="22" rx="6" fill="#70589C" />
            <text x="670" y="104" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; fill: #fff">
              SmolVLA
            </text>

            <rect x="388" y="130" width="340" height="62" rx="9" fill="#FAF8F4" stroke="#DCD8CE" stroke-width="1.2" />
            <text x="558" y="151" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #222320">
              Fail-Closed Raw → LeRobot v3 Converter
            </text>
            <text x="558" y="169" text-anchor="middle" style="font-size: 10.2px; fill: #c04e2a; font-weight: 600">
              Rejects gaps · rate errors · camera skew &gt; 30 ms · black frames · OOB
            </text>
            <text x="558" y="184" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9px; fill: #70726a">
              Viz → 100-step Smoke → 1-Ep Overfit → Full → Shadow
            </text>

            <rect x="388" y="204" width="340" height="66" rx="9" fill="#FAF8F4" stroke="#436E36" stroke-width="1.3" stroke-dasharray="5 3" />
            <text x="558" y="226" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">
              Passive Recorder (Subscribe-Only)
            </text>
            <text x="558" y="245" text-anchor="middle" style="font-size: 10.5px; fill: #4b4d47">
              100 immutable raw demos (57.45 min) · manual review
            </text>
            <text x="558" y="261" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.2px; fill: #70726a">
              Records commanded targets (intent), not next state
            </text>
          </g>

          <!-- Checkpoint promotion conduit Loop 2 -> Loop 3 -->
          <g class="a-grp" data-grp="3 4">
            <path d="M 744 148 H 768" fill="none" stroke="#436E36" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p0-good)" />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1.1" class="a-bead p0-train-deploy" style="--dur: 1.4s; --del: 0s" />
          </g>

          <!-- ===== LOOP 3 (RIGHT): DEPLOYMENT & FAIL-CLOSED GATEWAY ===== -->
          <g class="a-grp" data-grp="4">
            <rect x="772" y="14" width="334" height="272" rx="12" fill="#FFFFFF" stroke="#A36510" stroke-width="1.8" />
            <path d="M 773 26 A 11 11 0 0 1 784 15 H 1094 A 11 11 0 0 1 1105 26 V 46 H 773 Z" fill="#FBF3E2" />
            <text x="786" y="36" style="font-size: 13px; font-weight: 700; fill: #8a5208">Loop 3 · Policy Deployment &amp; Gateway</text>

            <rect x="788" y="60" width="302" height="58" rx="9" fill="#FAF8F4" stroke="#DCD8CE" stroke-width="1.2" />
            <text x="939" y="81" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #222320">
              Async PolicyServer ↔ RobotClient
            </text>
            <text x="939" y="100" text-anchor="middle" style="font-size: 10.4px; fill: #4b4d47">
              1 obs/step (no slow-motion skip) · Per-policy chunk contract
            </text>

            <path d="M 939 118 V 136" fill="none" stroke="#A36510" stroke-width="2" class="flow-fast" marker-end="url(#ar-p0-warn)" />
            <text x="996" y="131" style="font-family: var(--font-mono); font-size: 9.8px; fill: #70726a">gRPC · Unix socket</text>

            <rect x="788" y="140" width="302" height="130" rx="10" fill="#FBF5E8" stroke="#A36510" stroke-width="2" class="a-gate-glow" />
            <text x="939" y="161" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #8a5208">
              Fail-Closed ROS 2 Gateway (Owns Topics)
            </text>
            <text x="939" y="182" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.2px; fill: #222320">
              • Schema &amp; checkpoint hash check on connect
            </text>
            <text x="939" y="200" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.2px; fill: #222320">
              • Bounds + Pinocchio collision + 0.3 s watchdog
            </text>
            <text x="939" y="218" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.2px; fill: #2f5224; font-weight: 600">
              • Valid actions pass unchanged (never warped)
            </text>
            <rect x="802" y="230" width="274" height="28" rx="7" fill="#FFF3F1" stroke="#D88B80" stroke-width="1.1" />
            <text x="939" y="248" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #b8382a">
              Fault → HOLD &amp; Close Gates (No Auto Re-Arm)
            </text>
          </g>

          <!-- ===== VERTICAL BUS CONNECTORS ===== -->
          <!-- Loop 1 -> Shared Bus (Command) -->
          <g class="a-grp" data-grp="1 2">
            <path d="M 180 286 V 316" fill="none" stroke="#70589C" stroke-width="2.4" class="flow-fast" marker-end="url(#ar-p0-view)" />
            <circle r="3.6" fill="#70589C" stroke="#fff" stroke-width="1.1" class="a-bead p0-teleop-down" style="--dur: 1.4s; --del: 0s" />
            <text x="192" y="306" style="font-family: var(--font-mono); font-size: 10px; font-weight: 600; fill: #5a4284">Source A: Teleop</text>
          </g>

          <!-- Shared Bus -> Loop 2 (Read-Only Subscribe) -->
          <g class="a-grp" data-grp="1 3">
            <path d="M 560 320 V 290" fill="none" stroke="#436E36" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p0-good)" />
            <circle r="3.5" fill="#436E36" stroke="#fff" stroke-width="1.1" class="a-bead p0-rec-up" style="--dur: 1.6s; --del: -0.3s" />
            <text x="572" y="306" style="font-family: var(--font-mono); font-size: 10px; font-weight: 600; fill: #2f5224">Subscribe Only</text>
          </g>

          <!-- Loop 3 -> Shared Bus (Command) -->
          <g class="a-grp" data-grp="1 4">
            <path d="M 936 286 V 316" fill="none" stroke="#A36510" stroke-width="2.4" class="flow-fast" marker-end="url(#ar-p0-warn)" />
            <circle r="3.6" fill="#A36510" stroke="#fff" stroke-width="1.1" class="a-bead p0-gw-down" style="--dur: 1.4s; --del: -0.5s" />
            <text x="948" y="306" style="font-family: var(--font-mono); font-size: 10px; font-weight: 600; fill: #8a5208">Source B: Policy</text>
          </g>

          <!-- ===== SHARED VERSIONED CONTRACT BUS ===== -->
          <g class="a-grp" data-grp="1 2 3 4">
            <rect x="14" y="320" width="1092" height="36" rx="10" fill="#1F4B8E" />
            <text x="560" y="343" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11.8px; font-weight: 600; fill: #ffffff">
              Versioned Contract Bus · 30 Hz · 14-D Absolute Joint State &amp; Target · 3× 640×480 RGB · Schema Hash + Manifest
            </text>
          </g>

          <!-- Bus <-> Hardware Layer Arrows -->
          <g class="a-grp" data-grp="1 2">
            <path d="M 260 356 V 382" fill="none" stroke="#245B9E" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p0-blue)" />
            <circle r="3.4" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p0-bus-hw-l" style="--dur: 1.4s; --del: -0.2s" />
            <text x="272" y="374" style="font-family: var(--font-mono); font-size: 9.8px; fill: #1f4b8e">6 joint targets / arm</text>
          </g>
          <g class="a-grp" data-grp="1 3">
            <path d="M 560 386 V 360" fill="none" stroke="#436E36" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p0-good)" />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p0-hw-state" style="--dur: 1.5s; --del: -0.4s" />
            <text x="572" y="374" style="font-family: var(--font-mono); font-size: 9.8px; fill: #2f5224">Joint states + 3× RGB</text>
          </g>
          <g class="a-grp" data-grp="1 4">
            <path d="M 860 356 V 382" fill="none" stroke="#245B9E" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p0-blue)" />
            <circle r="3.4" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p0-bus-hw-r" style="--dur: 1.4s; --del: -0.7s" />
            <text x="872" y="374" style="font-family: var(--font-mono); font-size: 9.8px; fill: #1f4b8e">Gated targets</text>
          </g>

          <!-- ===== BOTTOM FOUNDATION: SHARED ROS 2 HARDWARE LAYER ===== -->
          <g class="a-grp" data-grp="1">
            <rect x="14" y="386" width="1092" height="92" rx="12" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.9" />
            <path d="M 15 398 A 11 11 0 0 1 26 387 H 1094 A 11 11 0 0 1 1105 398 V 416 H 15 Z" fill="#EAF1FA" />
            <text x="28" y="406" style="font-size: 12.6px; font-weight: 700; fill: #1f4b8e">
              Shared ROS 2 Jazzy Hardware Layer (Pinned Upstream Drivers · Health-Gated READY)
            </text>

            <rect x="28" y="424" width="340" height="42" rx="8" fill="#FAF8F4" stroke="#DCD8CE" stroke-width="1.1" />
            <text x="198" y="442" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">
              2× AgileX PiPER (SocketCAN · Firmware Servo)
            </text>
            <text x="198" y="458" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #70726a">
              Bound to can_left / can_right by USB serial
            </text>

            <rect x="386" y="424" width="348" height="42" rx="8" fill="#FAF8F4" stroke="#DCD8CE" stroke-width="1.1" />
            <text x="560" y="442" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">
              2× Pika Gripper + 4× Intel RealSense (USB)
            </text>
            <text x="560" y="458" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #70726a">
              RealSense serial binding · verified hub topology
            </text>

            <rect x="752" y="424" width="338" height="42" rx="8" fill="#EDF4EA" stroke="#B7D4AE" stroke-width="1.1" />
            <text x="921" y="442" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #2f5224">
              Unified URDF/TF Tree + Startup Health Gate
            </text>
            <text x="921" y="458" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #436e36">
              Refuses READY until all streams &amp; flags verify
            </text>
          </g>
        </svg>
      </div>
    </div>

    <div class="fig-bar">
      <div class="fig-note" id="note-piper">
        <b>Architecture:</b> One shared ROS 2 hardware layer beneath a versioned 30 Hz · 14-D bus. Teleoperation (Loop 1) and the Policy Gateway
        (Loop 3) are interchangeable joint-target sources; the Recorder (Loop 2) only subscribes.
      </div>
      <div class="seg" role="group" aria-label="PiPER Architecture Layers" data-anim-ctl="piper">
        <button
          data-step="0"
          aria-pressed="true"
          data-note="<b>Architecture:</b> One shared ROS 2 hardware layer beneath a versioned 30 Hz · 14-D bus. Teleoperation (Loop 1) and the Policy Gateway (Loop 3) are interchangeable joint-target sources; the Recorder (Loop 2) only subscribes."
        >
          Full Stack
        </button>
        <button
          data-step="1"
          data-note="<b>Shared Hardware Layer:</b> Serial-bound CAN arms, Pika grippers, and RealSense cameras unified in one URDF/TF tree. Real-time servo control stays in arm firmware; upper layers only send 6 target joint angles per arm."
        >
          Hardware Layer
        </button>
        <button
          data-step="2"
          data-note="<b>Loop 1 (Teleop):</b> 164 Hz Lighthouse poses map to grippers via relative-pose numerical IK with 1:1 gripper control—no tracker-to-robot frame registration needed."
        >
          Loop 1: Teleop
        </button>
        <button
          data-step="3"
          data-note="<b>Loop 2 (Data &amp; Training):</b> Passive recorder writes immutable raw episodes; a fail-closed converter enforces &lt;30 ms camera skew and valid bounds before exporting LeRobot v3 for ACT, Diffusion Policy, and SmolVLA."
        >
          Loop 2: Data &amp; Train
        </button>
        <button
          data-step="4"
          data-note="<b>Loop 3 (Deployment):</b> Async PolicyServer talks to the ROS-side gateway over Unix-socket gRPC. Swapping policies only means writing a new chunk-merging execution contract."
        >
          Loop 3: Gateway
        </button>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 3. TELEOP RIG ==================== -->
<section class="section" id="subsystems">
  <div class="wrap-wide">
    <div class="sec-kicker">Teleoperation Hardware</div>
    <h2 class="sec-title">Registration-Free Handheld Teleoperation Rig</h2>
    <p class="lead">
      Dual Lighthouse base stations and handheld Pika Sense controllers drive both arms through relative-pose numerical IK in the exact same smoothed
      joint mode used during autonomous policy rollouts.
    </p>

    <div class="grid-2" style="margin-top: 26px">
      <article class="photo-card">
        <div class="photo-frame ratio-4-3 light-bg">
          <img src="{{ '/assets/img/piper/teleop_station_redacted.jpg' | relative_url }}" alt="Dual Lighthouse teleoperation station" />
          <span class="photo-badge t-body">Teleoperation Station · 2× Lighthouse</span>
        </div>
        <div class="photo-meta">
          <div class="score-row">
            <h4>Registration-free relative-pose workspace</h4>
            <span class="stat t-body">164 Hz</span>
          </div>
          <p>
            Two Lighthouse base stations define the tracking volume; Pika Sense handhelds rest on foam stands between sessions and drive both arms in
            the exact smoothed joint mode used by deployed policies.
          </p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame ratio-4-3 light-bg contain-img">
          <img src="{{ '/assets/img/piper/pika_sense_handheld_redacted.jpg' | relative_url }}" alt="Pika Sense handheld tracker" />
          <span class="photo-badge t-view">Pika Sense Handheld · 1:1 Gripper</span>
        </div>
        <div class="photo-meta">
          <div class="score-row">
            <h4>Native ROS 2 Jazzy tracker port</h4>
            <span class="stat t-view">100 Demos</span>
          </div>
          <p>
            Reimplemented the vendor's Humble-only binary tracker node natively for Jazzy with identical pose conventions, yielding 57.45 min of
            reviewed bimanual demonstrations.
          </p>
        </div>
      </article>
    </div>

  </div>
</section>

<!-- ==================== 4. REAL-ROBOT RESULTS ==================== -->
<section class="section section-soft" id="results">
  <div class="wrap-wide">
    <div class="sec-kicker">Real-Robot Result</div>
    <h2 class="sec-title">Autonomous Five-Cup Stacking at 1× Speed</h2>
    <p class="lead">
      ACT, trained on my 100 teleoperated demonstrations, stacking five cups with both arms on the real robot—single rollout, 1× speed, one take.
      This is a qualitative demonstration; a held-out evaluation over 20 unseen cup layouts is planned / in progress.
    </p>

    <div class="hero-video-stage" style="margin-top: 24px">
      <div class="hero-video-frame is-contain">
        <video
          controls
          muted
          playsinline
          preload="metadata"
          poster="{{ '/assets/img/piper/rollout_poster.jpg' | relative_url }}"
          aria-label="Full-length dual-arm cup stacking rollout at 1x speed"
        >
          <source src="{{ '/assets/video/piper/rollout_1x.mp4' | relative_url }}" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <span class="hero-pill hero-pill-l">Unedited · 1× Speed</span>
        <span class="hero-pill hero-pill-r">50.3 s · Single Take</span>
      </div>
      <div class="hero-caption">
        <span><strong>Full rollout:</strong> Dual-arm coordinated cup stacking with no teleoperation input.</span>
        <span class="num" style="font-family: var(--font-mono); font-size: 0.78rem">Keyframes: 0 s · 15 s · 36 s · 50 s</span>
      </div>
    </div>

    <div class="photo-card" style="margin-top: 20px">
      <div class="photo-frame auto-h">
        <img src="{{ '/assets/img/piper/rollout_keyframes_strip.jpg' | relative_url }}" alt="Rollout keyframes at 0, 15, 36, and 50 seconds" />
        <span class="photo-badge">Keyframes · 0 s · 15 s · 36 s · 50 s</span>
      </div>
      <div class="photo-meta">
        <p>Keyframes from the ACT cup-stacking rollout at 0, 15, 36, and 50 s.</p>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 5. ENGINEERING POSTMORTEMS ==================== -->
<section class="section" id="notes">
  <div class="wrap-wide">
    <div class="sec-kicker">Engineering Notes</div>
    <h2 class="sec-title">Five Failure Modes Caught on Real Hardware</h2>
    <p class="lead">
      Each note below documents an actual integration bug surfaced during bring-up or live ACT rollouts and how it was fixed structurally.
    </p>

    <blockquote class="pull-quote" style="margin-top: 22px">
      “A safety limiter that clips 43–56% of demonstrated gripper frames is not safety—it silently injects distribution shift between training
      demonstrations and live policy execution.”
    </blockquote>

    <div class="eng-notes">
      <details class="eng-note" open>
        <summary>
          <span><span class="note-num">Note 01</span>A safety limiter that rewrote good actions</span>
          <span class="note-chevron">+</span>
        </summary>
        <div class="note-body">
          I first rate-limited the gripper at <code>0.05 m/s</code> in the gateway. Comparing predicted and sent actions from live ACT runs showed
          that <strong>43–56%</strong> of demonstrated gripper frames moved faster than that, and one closure stretched from <strong>1.9 s</strong>
          to <strong>5.3 s</strong>. The gateway now only rejects anomalies (NaN, out of bounds, collision, stale data, timeouts) and passes in-bound
          actions unchanged.
        </div>
      </details>

      <details class="eng-note">
        <summary>
          <span><span class="note-num">Note 02</span>An inference queue that starved when the robot slowed down</span>
          <span class="note-chevron">+</span>
        </summary>
        <div class="note-body">
          LeRobot's async server skips observations whose 14-D state is within distance 1 of the previous one. When the arms moved slowly or paused,
          valid requests were dropped and the 10-step action queue ran dry before the next inference. My PolicyServer accepts one observation per
          control timestep and rejects only duplicates and stale timesteps.
        </div>
      </details>

      <details class="eng-note">
        <summary>
          <span><span class="note-num">Note 03</span>Left and right are serial numbers, not USB ports</span>
          <span class="note-chevron">+</span>
        </summary>
        <div class="note-body">
          Both CAN adapters are renamed to <code>can_left</code> and <code>can_right</code> by their USB serial; cameras are bound by RealSense
          serial; devices without unique serials are bound by a verified hub topology. Moving a USB plug is harmless. Swapping the two CAN cables
          silently mirrors the robot, and the runbook says so.
        </div>
      </details>

      <details class="eng-note">
        <summary>
          <span><span class="note-num">Note 04</span>A zero position just outside the joint limit</span>
          <span class="note-chevron">+</span>
        </summary>
        <div class="note-body">
          At rest, joint 2 can read a few hundredths of a radian below its URDF lower limit of <code>0</code>, so a small regression move from there
          produced a <code>−0.0322 rad</code> target and was rejected. The fix tolerates the measured residual at the start and only allows motion
          back into the valid range.
        </div>
      </details>

      <details class="eng-note">
        <summary>
          <span><span class="note-num">Note 05</span>Porting to ROS 2 Jazzy</span>
          <span class="note-chevron">+</span>
        </summary>
        <div class="note-body">
          The vendor's tracker node shipped as a Humble binary and would not load on Jazzy because of an ABI mismatch. I reimplemented it as a Jazzy
          node that publishes the same pose convention, so the teleoperation mapping did not change.
        </div>
      </details>
    </div>

    <div class="kpi-strip cols-4" style="margin-top: 26px">
      <div class="kpi-tile" style="border-left: 3px solid var(--c-body)">
        <div class="v t-body">~21k LOC</div>
        <div class="d">Python across 101 files · 5 upstream repos pinned to exact commits</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-good)">
        <div class="v t-good">185 Tests</div>
        <div class="d">Automated test functions across 32 test files</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-view)">
        <div class="v t-view">100 Demos</div>
        <div class="d">57.45 min bimanual teleop · 30 Hz 14-D LeRobot v3 export</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-warn)">
        <div class="v t-warn">24 Runbooks</div>
        <div class="d">36 operational scripts &amp; 18 ROS 2 launch files</div>
      </div>
    </div>

    <div class="tech-chips" aria-label="Technology stack">
      <span class="tech-chip">ROS 2 Jazzy</span>
      <span class="tech-chip">Python</span>
      <span class="tech-chip">C++</span>
      <span class="tech-chip">pyAgxArm</span>
      <span class="tech-chip">LeRobot v3</span>
      <span class="tech-chip">PyTorch</span>
      <span class="tech-chip">ACT</span>
      <span class="tech-chip">Diffusion Policy</span>
      <span class="tech-chip">SmolVLA</span>
      <span class="tech-chip">Pinocchio</span>
      <span class="tech-chip">gRPC</span>
      <span class="tech-chip">libsurvive</span>
      <span class="tech-chip">Intel RealSense</span>
      <span class="tech-chip">SocketCAN</span>
    </div>

  </div>
</section>

<!-- ==================== 6. WHAT'S NEXT ==================== -->
<section class="section section-soft" id="next">
  <div class="wrap">
    <div class="sec-kicker">Next Steps</div>
    <h2 class="sec-title">What's Next</h2>
    <div class="card" style="margin-top: 16px; border-left: 3.5px solid var(--accent)">
      <p style="font-size: 0.96rem; color: var(--ink-2); line-height: 1.72">
        Plug <strong>&pi;<sub>0.5</sub></strong> and world-action models into the same interface (a new execution contract; data, robot plugin, and
        gateway unchanged), move the <code>PolicyServer</code> to a remote GPU, complete the 20-layout held-out evaluation, and use the
        teleoperation rig for harder coordinated bimanual contact tasks.
      </p>
    </div>
  </div>
</section>
