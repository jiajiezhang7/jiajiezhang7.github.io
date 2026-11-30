---
layout: project-editorial
title: "AGLoc++"
title_sub: "WiFi-Fused Global Localization and Area-Graph Tracking on ROS 2"
description: "Indoor LiDAR localization on hierarchical area graphs with WiFi kidnap recovery and Nav2 drop-in tracking."
img: assets/img/agloc_teaser.jpg
importance: 2
category: research
domain_tag: "Indoor Localization · ROS 2"
year_label: "2025"
related_publications: xie2023agloc
lab_line: "MARS Lab · ShanghaiTech"
footer_label: "AGLoc++ Localization Stack"
authors:
  - name: "Jiajie Zhang"
    url: "/"
    sup: "1"
  - name: "Fujing Xie"
    sup: "1,†"
  - name: "Sören Schwertfeger"
    sup: "1,*"
affiliations:
  - name: "MARS Lab, ShanghaiTech University"
    sup: "1"
meta_note: "†Original AGLoc author · *Advisor · Platform: AgileX Hunter SE + Hesai PandarQT64"
cta_links:
  - label: "Original IEEE AGLoc Paper"
    url: "https://ieeexplore.ieee.org/abstract/document/10321673/"
    icon: "paper"
    style: "primary"
  - label: "Algorithmic Pipeline"
    url: "#method"
    icon: "external"
    style: "ghost"
toc_items:
  - id: "overview"
    label: "Overview"
  - id: "method"
    label: "Algorithmic Pipeline"
  - id: "platform"
    label: "Platform & Overlay"
  - id: "results"
    label: "Operating Envelope"
  - id: "limitations"
    label: "Limitations"
  - id: "resources"
    label: "Lineage & Citation"
_styles: |
  .p1-c-g { offset-path: path("M 310 92 V 146"); }
  .p1-c-s { offset-path: path("M 516 92 V 146"); }
  .p1-c-d { offset-path: path("M 712 92 V 146"); }
  .p1-w-g { offset-path: path("M 178 206 H 218"); }
  .p1-g-s { offset-path: path("M 398 206 H 434"); }
  .p1-s-d { offset-path: path("M 596 206 H 628"); }
  .p1-d-i { offset-path: path("M 796 206 H 828"); }
  .p1-i-p { offset-path: path("M 956 206 H 988"); }
  .p1-track-fb { offset-path: path("M 1046 266 V 312 H 516 V 266"); }
  .p1-wifi-floor { offset-path: path("M 96 266 V 408 H 218"); }
  .p1-border-reload { offset-path: path("M 1046 266 V 408 H 956"); }
  .p1-ag-g { offset-path: path("M 310 368 V 266"); }
  .p1-ag-s { offset-path: path("M 490 368 V 266"); }
  .p1-ag-i { offset-path: path("M 892 368 V 266"); }
---

<!-- ==================== 1. HEADER, DUAL DEMO STAGE & ABSTRACT ==================== -->
<section class="section paper-header-band" id="overview">
  <div class="wrap-wide">
    {% include project_meta.liquid %}

    <div class="hero-video-pair">
      <div class="hero-video-stage">
        <div class="hero-video-frame is-contain">
          <video
            id="agloc-hero-sim"
            autoplay
            muted
            loop
            playsinline
            controls
            preload="metadata"
            poster="{{ '/assets/img/project_posters/agloc_sim_poster.jpg' | relative_url }}"
            aria-label="AGLoc++ global localization and tracking in a simulated indoor scene"
            data-smart-play
          >
            <source src="{{ '/assets/video/web/agloc_sim_web.mp4' | relative_url }}" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <span class="hero-pill hero-pill-l">Simulation · RViz</span>
          <span class="hero-pill hero-pill-r">Area Graph</span>
        </div>
        <div class="hero-caption">
          <span><strong>Simulation:</strong> Global hypothesis scoring and continuous tracking in a multi-room indoor scene.</span>
        </div>
      </div>

      <div class="hero-video-stage">
        <div class="hero-video-frame is-contain">
          <video
            id="agloc-hero-real"
            autoplay
            muted
            loop
            playsinline
            controls
            preload="metadata"
            poster="{{ '/assets/img/project_posters/agloc_real_poster.jpg' | relative_url }}"
            aria-label="AGLoc++ running on a LiDAR-equipped mobile platform indoors"
            data-smart-play
          >
            <source src="{{ '/assets/video/web/agloc_real_web.mp4' | relative_url }}" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <span class="hero-pill hero-pill-l">Real World · Hunter SE</span>
          <span class="hero-pill hero-pill-r">10 Hz Live</span>
        </div>
        <div class="hero-caption">
          <span><strong>Real world:</strong> Live indoor deployment with Hesai PandarQT64 LiDAR under clutter.</span>
        </div>
      </div>
    </div>

    <div class="abstract-box">
      <div class="abstract-label">Overview &amp; Contributions</div>
      <p>
        Lifelong indoor localization fails when static occupancy grids go stale under moved furniture, when kidnap events wipe the robot's pose
        belief, and when multi-floor buildings require mid-run map switches. Building on the hierarchical semantic Area Graph representation from
        AGLoc, <strong>AGLoc++</strong> migrates the full stack to <strong>ROS 2 Humble</strong> with clean module boundaries, WiFi fingerprint
        coarse kidnap recovery, multi-floor map switching, and a drop-in <strong>Nav2</strong> localization plugin replacing AMCL.
      </p>
      <p>
        Rather than matching raw scans against dense occupancy grids, AGLoc++ strips ceiling/ground and retains furthest points per column to form a
        <strong>2D clutter-free point set</strong>, scores pose guesses against permanent Area Graph polygons inside the WiFi search radius, applies
        <strong>corridorness scoring and downsampling</strong> to resist longitudinal corridor slip, and tracks continuously via
        <strong>weighted point-to-line ICP</strong> at 10 Hz.
      </p>
      <div class="abstract-meta-strip">
        <span><b>Platform:</b> AgileX Hunter SE · Hesai PandarQT64 64-beam LiDAR</span>
        <span><b>Stack:</b> ROS 2 Humble · Nav2 Plugin · C++ · PCL · Area Graph (osmAG)</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 2. AUTHENTIC AGLOC++ ALGORITHMIC GRAPH ==================== -->
<section class="section section-soft" id="method">
  <div class="wrap-wide">
    <div class="sec-kicker">Algorithmic Pipeline</div>
    <h2 class="sec-title">Clutter-Free Scoring, Corridorness ICP &amp; Dynamic Area-Graph Reloading</h2>
    <p class="lead">
      The diagram below faithfully mirrors the actual AGLoc++ control and data flow: three-way fan-out from the clutter-free 2D cloud, dual-trigger
      WiFi recovery (kidnap initialization + floor switching), corridorness-aware ICP tracking, and border-triggered sub-graph reloading.
    </p>

    <!-- TRUE AGLOC++ ALGORITHMIC ARCHITECTURE (ELEVATING AGLoc-system-archi.png) -->
    <div class="anim-stage" id="stage-agloc" data-anim-fig="agloc" style="margin-top: 26px">
      <div class="anim-canvas">
        <svg
          class="anim-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1120 462"
          role="img"
          aria-label="AGLoc++ algorithmic pipeline: 3D-to-2D clutter removal, WiFi kidnap and floor triggers, global guess scoring, corridorness scoring and downsampling, weighted point-to-line ICP, and dynamic Area Graph reloading"
        >
          <defs>
            <marker id="ar-p1-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#245B9E" />
            </marker>
            <marker id="ar-p1-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#436E36" />
            </marker>
            <marker id="ar-p1-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#A36510" />
            </marker>
          </defs>

          <!-- ===== TOP BAR: 3D -> 2D CLUTTER-FREE PREPROCESSING ===== -->
          <g class="a-grp" data-grp="1">
            <rect x="218" y="14" width="578" height="78" rx="12" fill="#EDF4EA" stroke="#436E36" stroke-width="1.9" />
            <text x="507" y="42" text-anchor="middle" style="font-size: 13.5px; font-weight: 700; fill: #2f5224">
              Input 3D LiDAR Point Cloud ⇒ Clutter Removal &amp; 3D → 2D Subsampling
            </text>
            <text x="507" y="65" text-anchor="middle" style="font-size: 11px; fill: #4b4d47">
              Strip ceiling/ground · retain furthest readings per azimuth column → 2D Clutter-Free Point Set (walls &amp; doors)
            </text>
          </g>

          <!-- 3 Real Downward Fan-Out Conduits from Clutter-Free Cloud -->
          <g class="a-grp" data-grp="1 2">
            <path d="M 310 92 V 142" fill="none" stroke="#245B9E" stroke-width="2" class="flow-fast" marker-end="url(#ar-p1-blue)" />
            <circle r="3.2" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p1-c-g" style="--dur: 1.5s; --del: 0s" />
            <text x="300" y="122" text-anchor="end" style="font-family: var(--font-mono); font-size: 9.8px; fill: #1f4b8e">Kidnapped Robot</text>
          </g>
          <g class="a-grp" data-grp="1 3">
            <path d="M 516 92 V 142" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p1-good)" />
            <circle r="3.2" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p1-c-s" style="--dur: 1.5s; --del: -0.4s" />
          </g>
          <g class="a-grp" data-grp="1 3">
            <path d="M 712 92 V 142" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p1-good)" />
            <circle r="3.2" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p1-c-d" style="--dur: 1.5s; --del: -0.8s" />
          </g>

          <!-- ===== MIDDLE CHAIN (6 REAL ALGORITHMIC NODES) ===== -->
          <!-- Node 1: WiFi Localization -->
          <g class="a-grp" data-grp="2">
            <rect x="14" y="146" width="164" height="120" rx="12" fill="#FBF5E8" stroke="#A36510" stroke-width="2" class="a-gate-glow" />
            <text x="96" y="182" text-anchor="middle" style="font-size: 13px; font-weight: 700; fill: #8a5208">WiFi</text>
            <text x="96" y="200" text-anchor="middle" style="font-size: 13px; font-weight: 700; fill: #8a5208">Localization</text>
            <text x="96" y="226" text-anchor="middle" style="font-size: 10.4px; fill: #4b4d47">Coarse ~6 m prior</text>
            <text x="96" y="244" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #a36510">+ Floor ID</text>
          </g>

          <!-- WiFi -> Global Loc -->
          <g class="a-grp" data-grp="2">
            <path d="M 178 206 H 214" fill="none" stroke="#A36510" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p1-warn)" />
            <circle r="3.4" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p1-w-g" style="--dur: 1.4s; --del: 0s" />
            <text x="196" y="284" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.4px; fill: #8a5208">Kidnap Prior</text>
          </g>

          <!-- Node 2: Initialization: Global Localization -->
          <g class="a-grp" data-grp="2">
            <rect x="218" y="146" width="180" height="120" rx="12" fill="#EAF1FA" stroke="#245B9E" stroke-width="1.9" />
            <text x="308" y="176" text-anchor="middle" style="font-size: 12.5px; font-weight: 700; fill: #1f4b8e">Initialization:</text>
            <text x="308" y="195" text-anchor="middle" style="font-size: 12.5px; font-weight: 700; fill: #1f4b8e">Global Localization</text>
            <text x="308" y="222" text-anchor="middle" style="font-size: 10.3px; fill: #4b4d47">Sample (x, y, θ, area)</text>
            <text x="308" y="240" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #245b9e">
              Ray–polygon sd<tspan dy="2" font-size="7.5">j</tspan><tspan dy="-2"> scoring</tspan>
            </text>
          </g>

          <!-- Global Loc -> Corridorness Scoring -->
          <g class="a-grp" data-grp="2 3">
            <path d="M 398 206 H 430" fill="none" stroke="#245B9E" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p1-blue)" />
            <circle r="3.4" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p1-g-s" style="--dur: 1.4s; --del: -0.3s" />
            <text x="414" y="284" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.4px; fill: #1f4b8e">Best Guess</text>
          </g>

          <!-- Node 3: Corridorness Scoring -->
          <g class="a-grp" data-grp="3">
            <rect x="434" y="146" width="162" height="120" rx="12" fill="#FFFFFF" stroke="#436E36" stroke-width="1.8" />
            <text x="515" y="182" text-anchor="middle" style="font-size: 12.5px; font-weight: 700; fill: #2f5224">Corridorness</text>
            <text x="515" y="201" text-anchor="middle" style="font-size: 12.5px; font-weight: 700; fill: #2f5224">Scoring</text>
            <text x="515" y="228" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">Detect parallel-wall</text>
            <text x="515" y="244" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">corridor degeneracy</text>
          </g>

          <!-- Scoring -> Downsampling -->
          <g class="a-grp" data-grp="3">
            <path d="M 596 206 H 624" fill="none" stroke="#436E36" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p1-good)" />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p1-s-d" style="--dur: 1.4s; --del: -0.5s" />
          </g>

          <!-- Node 4: Point Cloud Corridorness Downsampling -->
          <g class="a-grp" data-grp="3">
            <rect x="628" y="146" width="168" height="120" rx="12" fill="#FFFFFF" stroke="#436E36" stroke-width="1.8" />
            <text x="712" y="176" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">Point Cloud</text>
            <text x="712" y="194" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">Corridorness</text>
            <text x="712" y="212" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">Downsampling</text>
            <text x="712" y="238" text-anchor="middle" style="font-size: 10.1px; fill: #4b4d47">Balance longitudinal</text>
            <text x="712" y="253" text-anchor="middle" style="font-size: 10.1px; fill: #4b4d47">constraints for ICP</text>
          </g>

          <!-- Downsampling -> Weighted ICP -->
          <g class="a-grp" data-grp="3 4">
            <path d="M 796 206 H 824" fill="none" stroke="#436E36" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p1-good)" />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p1-d-i" style="--dur: 1.4s; --del: -0.8s" />
          </g>

          <!-- Node 5: Weighted Point-to-Line ICP -->
          <g class="a-grp" data-grp="4">
            <rect x="828" y="146" width="128" height="120" rx="12" fill="#EDF4EA" stroke="#436E36" stroke-width="2" />
            <text x="892" y="182" text-anchor="middle" style="font-size: 12.5px; font-weight: 700; fill: #2f5224">Weighted</text>
            <text x="892" y="201" text-anchor="middle" style="font-size: 12.5px; font-weight: 700; fill: #2f5224">Pt-to-Line ICP</text>
            <text x="892" y="228" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #436e36">W(sd_j) · door</text>
            <text x="892" y="244" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #436e36">&amp; glass aware</text>
          </g>

          <!-- ICP -> Pose Estimation -->
          <g class="a-grp" data-grp="4">
            <path d="M 956 206 H 984" fill="none" stroke="#1F4B8E" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p1-blue)" />
            <circle r="3.4" fill="#1F4B8E" stroke="#fff" stroke-width="1" class="a-bead p1-i-p" style="--dur: 1.3s; --del: -0.2s" />
          </g>

          <!-- Node 6: Pose Output -> Nav2 -->
          <g class="a-grp" data-grp="4">
            <rect x="988" y="146" width="118" height="120" rx="12" fill="#1F4B8E" />
            <text x="1047" y="184" text-anchor="middle" style="font-size: 12.8px; font-weight: 700; fill: #ffffff">Pose</text>
            <text x="1047" y="203" text-anchor="middle" style="font-size: 12.8px; font-weight: 700; fill: #ffffff">Estimation</text>
            <text x="1047" y="229" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #d9e6fa">/amcl_pose</text>
            <text x="1047" y="246" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #d9e6fa">Nav2 · 10 Hz</text>
          </g>

          <!-- ===== FEEDBACK LOOP 1: CONTINUOUS TRACKING -> CORRIDORNESS SCORING ===== -->
          <g class="a-grp" data-grp="3 4">
            <path
              d="M 1046 266 V 312 H 516 V 270"
              fill="none"
              stroke="#245B9E"
              stroke-width="2.1"
              class="flow-fast"
              marker-end="url(#ar-p1-blue)"
            />
            <circle r="3.5" fill="#245B9E" stroke="#fff" stroke-width="1.1" class="a-bead p1-track-fb" style="--dur: 3.1s; --del: 0s" />
            <rect x="690" y="301" width="186" height="20" rx="6" fill="#FFFFFF" />
            <text x="783" y="314" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #1f4b8e">
              Prev Pose (No Odom Required)
            </text>
          </g>

          <!-- ===== BOTTOM BUS: AREA GRAPH DYNAMIC RELOADING ===== -->
          <g class="a-grp" data-grp="2 3 4">
            <rect x="218" y="368" width="738" height="76" rx="12" fill="#F4F8F2" stroke="#436E36" stroke-width="1.9" />
            <text x="587" y="397" text-anchor="middle" style="font-size: 13.5px; font-weight: 700; fill: #2f5224">
              Area Graph (osmAG): Hierarchical Sub-Graph Loading &amp; Reloading
            </text>
            <text x="587" y="421" text-anchor="middle" style="font-size: 11px; fill: #4b4d47">
              Supplies active floor/room polygons + semantic door &amp; glass tags on floor switch or map-border approach
            </text>

            <!-- Trigger Left: WiFi Floor Change -->
            <path
              d="M 96 266 V 408 H 214"
              fill="none"
              stroke="#A36510"
              stroke-width="2.1"
              class="flow-slow"
              marker-end="url(#ar-p1-warn)"
            />
            <circle r="3.4" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p1-wifi-floor" style="--dur: 2.6s; --del: -0.4s" />
            <text x="106" y="396" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #8a5208">Floor Change</text>

            <!-- Trigger Right: Robot Near Border of Loaded Map -->
            <path
              d="M 1046 266 V 408 H 960"
              fill="none"
              stroke="#436E36"
              stroke-width="2.1"
              class="flow-slow"
              marker-end="url(#ar-p1-good)"
            />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p1-border-reload" style="--dur: 2.6s; --del: -1.1s" />
            <text x="1038" y="380" text-anchor="end" style="font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; fill: #2f5224">
              Near border of
            </text>
            <text x="1038" y="394" text-anchor="end" style="font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; fill: #2f5224">
              loaded map
            </text>

            <!-- 3 Real Upward Polygon Feeds to Global Loc, Corridorness Scoring, and Weighted ICP -->
            <path d="M 310 368 V 270" fill="none" stroke="#436E36" stroke-width="1.9" class="flow-slow" marker-end="url(#ar-p1-good)" />
            <circle r="3" fill="#436E36" class="a-bead p1-ag-g" style="--dur: 2s; --del: 0s" />
            <path d="M 490 368 V 270" fill="none" stroke="#436E36" stroke-width="1.9" class="flow-slow" marker-end="url(#ar-p1-good)" />
            <circle r="3" fill="#436E36" class="a-bead p1-ag-s" style="--dur: 2s; --del: -0.6s" />
            <path d="M 892 368 V 270" fill="none" stroke="#436E36" stroke-width="1.9" class="flow-slow" marker-end="url(#ar-p1-good)" />
            <circle r="3" fill="#436E36" class="a-bead p1-ag-i" style="--dur: 2s; --del: -1.2s" />
          </g>
        </svg>
      </div>
    </div>

    <div class="fig-bar">
      <div class="fig-note" id="note-agloc">
        <b>Full Loop:</b> Furthest-point 3D→2D clutter removal feeds global guess scoring (seeded by WiFi on kidnap), corridorness scoring &amp;
        downsampling, and weighted point-to-line ICP, backed by dynamic Area Graph reloading on floor switch or border approach.
      </div>
      <div class="seg" role="group" aria-label="AGLoc++ Pipeline Stages" data-anim-ctl="agloc">
        <button
          data-step="0"
          aria-pressed="true"
          data-note="<b>Full Loop:</b> Furthest-point 3D→2D clutter removal feeds global guess scoring (seeded by WiFi on kidnap), corridorness scoring &amp; downsampling, and weighted point-to-line ICP, backed by dynamic Area Graph reloading on floor switch or border approach."
        >
          Full Loop
        </button>
        <button
          data-step="1"
          data-note="<b>1. Clutter Removal (3D → 2D):</b> Strips ceiling and floor, keeping the furthest LiDAR reading per azimuth column so walls and doors dominate over movable furniture."
        >
          1. 3D→2D Clutter
        </button>
        <button
          data-step="2"
          data-note="<b>2. WiFi &amp; Global Recovery:</b> WiFi fingerprints provide both floor ID (triggering Area Graph reloading) and a ~6 m coarse prior where candidate poses (x, y, θ) are scored via ray–polygon signed distances."
        >
          2. WiFi + Global
        </button>
        <button
          data-step="3"
          data-note="<b>3. Corridorness Handling:</b> Evaluates corridor geometric degeneracy and selectively downsamples parallel wall points so ICP does not slide along long featureless hallways."
        >
          3. Corridorness
        </button>
        <button
          data-step="4"
          data-note="<b>4. Weighted ICP → Nav2:</b> Matches the clutter-free set to Area Graph polygons with passage/glass handling and publishes 10 Hz poses via Nav2's standard localization plugin interface."
        >
          4. Weighted ICP
        </button>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 3. HARDWARE & RVIZ VALIDATION ==================== -->
<section class="section" id="platform">
  <div class="wrap-wide">
    <div class="sec-kicker">Field Platform</div>
    <h2 class="sec-title">Mobile Testbed &amp; Area-Graph Pose Overlay</h2>
    <p class="lead">
      Migrated to <strong>ROS 2 Humble</strong> so Nav2 planning and control consume AGLoc++ through the standard <code>/amcl_pose</code> interface
      without maintaining brittle occupancy grids.
    </p>

    <div class="grid-2" style="margin-top: 26px">
      <article class="photo-card">
        <div class="photo-frame ratio-4-3 light-bg">
          <img src="{{ '/assets/img/agloc_robot.jpg' | relative_url }}" alt="AgileX Hunter SE with Hesai PandarQT64" />
          <span class="photo-badge t-body">AgileX Hunter SE · Hesai PandarQT64</span>
        </div>
        <div class="photo-meta">
          <h4>Hardware Platform</h4>
          <p>Ackermann Hunter SE chassis carrying a 64-line 3D LiDAR and onboard Intel i7 compute.</p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame ratio-4-3 light-bg contain-img">
          <img src="{{ '/assets/img/agloc_demo.jpg' | relative_url }}" alt="AGLoc++ indoor pose overlay in RViz" />
          <span class="photo-badge t-good">Area-Graph Pose Overlay</span>
        </div>
        <div class="photo-meta">
          <h4>Live Alignment Against Structural Polygons</h4>
          <p>Clutter-free points align to permanent wall segments in the hierarchical Area Graph despite surrounding indoor clutter.</p>
        </div>
      </article>
    </div>

  </div>
</section>

<!-- ==================== 4. OPERATING ENVELOPE ==================== -->
<section class="section section-soft" id="results">
  <div class="wrap-wide">
    <div class="sec-kicker">Operating Envelope</div>
    <h2 class="sec-title">Reported Numbers from Current AGLoc++ Builds</h2>
    <p class="lead">Measured on the AgileX Hunter SE + Hesai PandarQT64 platform running ROS 2 Humble on an onboard Intel i7.</p>

    <div class="kpi-strip cols-4">
      <div class="kpi-tile" style="border-left: 3px solid var(--c-good)">
        <div class="v t-good">&lt; 0.15 m</div>
        <div class="d">Mean localization error; &lt; 3° angular error</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-body)">
        <div class="v t-body">&gt; 95%</div>
        <div class="d">Success rate across tested cluttered indoor scenes</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-view)">
        <div class="v t-view">10 Hz</div>
        <div class="d">Real-time localization throughput into Nav2</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-warn)">
        <div class="v t-warn">&lt; 500 MB</div>
        <div class="d">Memory footprint · &lt; 30% CPU on Intel i7</div>
      </div>
    </div>

    <div class="tech-chips">
      <span class="tech-chip">ROS 2 Humble</span>
      <span class="tech-chip">Nav2 AMCL Drop-In</span>
      <span class="tech-chip">C++</span>
      <span class="tech-chip">PCL</span>
      <span class="tech-chip">Corridorness Downsampling</span>
      <span class="tech-chip">Weighted Point-to-Line ICP</span>
      <span class="tech-chip">WiFi Fingerprinting</span>
      <span class="tech-chip">osmAG</span>
    </div>

  </div>
</section>

<!-- ==================== 5. LIMITATIONS ==================== -->
<section class="section" id="limitations">
  <div class="wrap">
    <div class="sec-kicker">Limitations &amp; Work in Progress</div>
    <h2 class="sec-title">Current Boundaries</h2>
    <div class="card" style="margin-top: 18px; border-left: 3.5px solid var(--c-warn)">
      <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 10px; font-size: 0.94rem; color: var(--ink-2)">
        <li>
          <strong>Odometry-fused Monte Carlo tracking</strong> is designed for heavily cluttered corridors but remains unfinished; current tracking
          robustness still relies primarily on weighted ICP after WiFi/LiDAR recovery.
        </li>
        <li>
          Automatic re-localization triggers under severe kidnap events and geometrically symmetric long corridors require further hardening.
        </li>
        <li>
          Multi-floor map switching works in the tested campus buildings; broader cross-building deployments under heavy structural layout changes are
          not yet fully validated.
        </li>
      </ul>
    </div>
  </div>
</section>

<!-- ==================== 6. LINEAGE & CITATION ==================== -->
<section class="section section-soft" id="resources">
  <div class="wrap">
    <div class="sec-kicker">Lineage &amp; Citation</div>
    <h2 class="sec-title">Original Paper Reference</h2>
    <p class="lead" style="font-size: 0.96rem">
      AGLoc++ extends the original IEEE AGLoc framework by Fujing Xie and Prof. Sören Schwertfeger at MARS Lab, ShanghaiTech University.
    </p>

    <div class="resource-grid">
      <a class="resource-card" href="https://ieeexplore.ieee.org/abstract/document/10321673/" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Original Paper · IEEE</span>
        <span class="r-name">AGLoc: Robust Lifelong Indoor LiDAR Localization</span>
        <span class="r-desc">Area-Graph clutter removal, corridorness downsampling &amp; weighted ICP</span>
      </a>
    </div>

    <div class="bibtex-wrap">
      <div class="bibtex-bar">
        <span>BibTeX · Original AGLoc Reference</span>
        <button class="copy-btn" type="button" data-copy-target="agloc-bib">Copy BibTeX</button>
      </div>
      <div class="bibtex-code" id="agloc-bib">

@inproceedings{xie2023agloc,
title={AGLoc: Robust Lifelong Indoor LiDAR Localization using the Area Graph},
author={Xie, Fujing and Schwertfeger, S{\"o}ren},
booktitle={IEEE International Conference on Robotics and Biomimetics (ROBIO)},
year={2023}
}

</div>
</div>

  </div>
</section>
