---
layout: project-editorial
title: "Vertical-Plane SLAM"
title_sub: "RANSAC Structural Filtering of 3D LiDAR for Lifelong Indoor Mapping"
description: "RANSAC vertical-plane filtering of 3D LiDAR into clean 2D structural maps for lifelong indoor SLAM."
img: assets/img/slam_teaser.jpg
importance: 4
category: research
domain_tag: "3D LiDAR SLAM · Geometry"
year_label: "2024"
related_publications: false
lab_line: "MARS Lab · ShanghaiTech"
footer_label: "Vertical-Plane Lifelong SLAM"
authors:
  - name: "Jiajie Zhang"
    url: "/"
    sup: "1"
  - name: "Yu Zhao"
    sup: "1"
  - name: "Sören Schwertfeger"
    sup: "1,*"
affiliations:
  - name: "MARS Lab, ShanghaiTech University"
    sup: "1"
meta_note: "*Advisor · CS284 SLAM Course Project · Testbed: Gazebo + SIST 1D-2nd Floor Corridor"
cta_links:
  - label: "Defense Slides PDF"
    url: "/files/CS284_SLAM_Project_Defence.pdf"
    icon: "slides"
    style: "primary"
  - label: "GitHub Code"
    url: "https://github.com/jiajiezhang7/cs284_slam_project"
    icon: "github"
  - label: "Before / After Map"
    url: "#comparison"
    icon: "external"
    style: "ghost"
toc_items:
  - id: "overview"
    label: "Overview"
  - id: "method"
    label: "Iterative RANSAC Loop"
  - id: "comparison"
    label: "Before / After Map"
  - id: "results"
    label: "Compute & Failure Modes"
  - id: "resources"
    label: "Slides & Code"
_styles: |
  .p3-in-v { offset-path: path("M 134 128 H 170"); }
  .p3-v-r { offset-path: path("M 284 128 H 314"); }
  .p3-r-g { offset-path: path("M 434 128 H 460"); }
  .p3-no-loop { offset-path: path("M 516 184 V 230 H 374 V 172"); }
  .p3-g-acc { offset-path: path("M 572 128 H 608"); }
  .p3-acc-proj { offset-path: path("M 718 128 H 742"); }
  .p3-proj-gm { offset-path: path("M 848 128 H 880"); }
  .p3-gm-map { offset-path: path("M 986 128 H 1012"); }
---

<!-- ==================== 1. HEADER, HERO VIDEO & OVERVIEW ==================== -->
<section class="section paper-header-band" id="overview">
  <div class="wrap-wide">
    {% include project_meta.liquid %}

    <div class="hero-video-stage">
      <div class="hero-video-frame is-contain">
        <video
          id="slam-hero-video"
          autoplay
          muted
          loop
          playsinline
          controls
          preload="metadata"
          poster="{{ '/assets/img/project_posters/slam_poster.jpg' | relative_url }}"
          aria-label="Real-time indoor map building with vertical plane filtering"
          data-smart-play
        >
          <source src="{{ '/assets/video/web/slam_web.mp4' | relative_url }}" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <span class="hero-pill hero-pill-l">Real-Time · 10 Hz Filter</span>
        <span class="hero-pill hero-pill-r">RANSAC → Gmapping</span>
      </div>
      <div class="hero-caption">
        <span><strong>Live mapping demo:</strong> Peeling movable clutter out of 3D LiDAR scans before 2D occupancy mapping.</span>
        <a class="prose-link" href="#comparison">Inspect interactive map slider →</a>
      </div>
    </div>

    <div class="abstract-box">
      <div class="abstract-label">Overview &amp; Motivation</div>
      <p>
        Standard 2D occupancy-grid SLAM bakes chairs, trashbins, and passers-by straight into the static map—causing long-term localization to
        degrade whenever rooms rearrange. Rather than running a GPU semantic segmenter, we rely on a direct architectural prior:
        <strong>permanent indoor boundaries are dominated by large vertical planes</strong>.
      </p>
      <p>
        We insert a lightweight <strong>10 Hz ROS 1 Noetic</strong> geometric front-end ahead of Gmapping: each raw 3D <code>/point_cloud</code> is
        voxel-downsampled, iteratively peeled with PCL RANSAC plane fitting, gated by plane-normal verticality (<code>|n · z| &lt; ε</code>), and
        projected into a sanitized 2D <code>/scan</code>. Tested in Gazebo and on cluttered corridors (SIST 1D-2nd Floor), it strips transient clutter
        using under <strong>200 MB RAM</strong> and <strong>25% CPU</strong> with zero GPU.
      </p>
      <div class="abstract-meta-strip">
        <span><b>Hardware:</b> AgileX HunterBase · Hesai PandarQT 3D LiDAR</span>
        <span><b>Software:</b> C++14 · Python · ROS 1 Noetic · PCL · Eigen3 · Gmapping · Gazebo</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 2. AUTHENTIC ITERATIVE RANSAC LOOP ==================== -->
<section class="section section-soft" id="method">
  <div class="wrap-wide">
    <div class="sec-kicker">Geometric Front-End</div>
    <h2 class="sec-title">Iterative RANSAC Vertical-Plane Peeling into 2D Gmapping</h2>
    <p class="lead">
      Unlike single-pass height cropping—which still captures tall chairs, cabinets, and pedestrians—iterative RANSAC peels each dominant plane out
      of the 3D cloud and checks its surface normal against gravity before accumulating wall points into <code>/scan</code>.
    </p>

    <!-- AUTHENTIC ITERATIVE RANSAC PEELING GRAPH (ELEVATING vertical_slam.mmd + slam_pipeline_0.png) -->
    <div class="anim-stage" id="stage-slam" data-anim-fig="slam" style="margin-top: 26px">
      <div class="anim-canvas">
        <svg
          class="anim-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1120 426"
          role="img"
          aria-label="Vertical-Plane SLAM pipeline: 3D LiDAR /point_cloud, Voxel Grid downsampling, iterative RANSAC plane segmentation with diamond verticality gate |n·z|<epsilon, vertical wall accumulation, 2D /scan projection, and Gmapping structural map"
        >
          <defs>
            <marker id="ar-p3-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#245B9E" />
            </marker>
            <marker id="ar-p3-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#436E36" />
            </marker>
            <marker id="ar-p3-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#A36510" />
            </marker>
            <marker id="ar-p3-world" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#C04E2A" />
            </marker>
          </defs>

          <!-- ===== CORE NODE BOUNDING FRAME ===== -->
          <rect x="156" y="18" width="702" height="240" rx="14" fill="#FCF9F2" stroke="#D4BC92" stroke-width="1.6" stroke-dasharray="6 4" />
          <rect x="174" y="8" width="322" height="22" rx="11" fill="#FFFFFF" stroke="#D4BC92" stroke-width="1.2" />
          <text x="335" y="23" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.4px; font-weight: 700; fill: #8a5208">
            CORE ROS 1 NODE · VERTICAL PLANE SEGMENTATION (10 Hz)
          </text>

          <!-- INPUT: 3D LiDAR -->
          <g class="a-grp" data-grp="1">
            <rect x="14" y="76" width="120" height="104" rx="10" fill="#EAF1FA" stroke="#245B9E" stroke-width="1.8" />
            <text x="74" y="106" text-anchor="middle" style="font-size: 12.2px; font-weight: 700; fill: #1f4b8e">3D LiDAR</text>
            <text x="74" y="125" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">Hesai PandarQT</text>
            <text x="74" y="146" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #245b9e">
              /point_cloud
            </text>
            <text x="74" y="164" text-anchor="middle" style="font-size: 9.5px; fill: #70726a">Raw 3D points</text>
          </g>

          <g class="a-grp" data-grp="1">
            <path d="M 134 128 H 166" fill="none" stroke="#245B9E" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p3-blue)" />
            <circle r="3.4" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p3-in-v" style="--dur: 1.3s; --del: 0s" />
          </g>

          <!-- STEP 1: Voxel Grid -->
          <g class="a-grp" data-grp="1">
            <rect x="170" y="84" width="114" height="88" rx="9" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.7" />
            <text x="227" y="108" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #1f4b8e">
              1. VOXEL GRID
            </text>
            <text x="227" y="130" text-anchor="middle" style="font-size: 11.5px; font-weight: 700; fill: #222320">Downsample</text>
            <text x="227" y="150" text-anchor="middle" style="font-size: 9.8px; fill: #70726a">Bounds 10 Hz CPU</text>
          </g>

          <g class="a-grp" data-grp="1 2">
            <path d="M 284 128 H 310" fill="none" stroke="#A36510" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p3-warn)" />
            <circle r="3.4" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p3-v-r" style="--dur: 1.3s; --del: -0.3s" />
          </g>

          <!-- STEP 2: RANSAC Plane Fit -->
          <g class="a-grp" data-grp="2">
            <rect x="314" y="84" width="120" height="88" rx="9" fill="#FFFFFF" stroke="#A36510" stroke-width="1.8" />
            <text x="374" y="108" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #8a5208">
              2. RANSAC FIT
            </text>
            <text x="374" y="130" text-anchor="middle" style="font-size: 11.5px; font-weight: 700; fill: #222320">Dominant Plane</text>
            <text x="374" y="150" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #70726a">
              ax+by+cz+d = 0
            </text>
          </g>

          <g class="a-grp" data-grp="2 3">
            <path d="M 434 128 H 456" fill="none" stroke="#A36510" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p3-warn)" />
            <circle r="3.4" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p3-r-g" style="--dur: 1.2s; --del: -0.5s" />
          </g>

          <!-- STEP 3: DIAMOND DECISION GATE (Vertical?) -->
          <g class="a-grp" data-grp="2 3">
            <polygon
              points="516,72 572,128 516,184 460,128"
              fill="#FBF3E2"
              stroke="#A36510"
              stroke-width="2.2"
              class="a-gate-glow"
            />
            <text x="516" y="119" text-anchor="middle" style="font-size: 11px; font-weight: 700; fill: #8a5208">3. Vertical?</text>
            <text x="516" y="139" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.8px; font-weight: 700; fill: #c04e2a">
              |n · z| &lt; ε
            </text>

            <!-- NO BRANCH: Peel & Loop Back to RANSAC -->
            <path
              d="M 516 184 V 230 H 374 V 176"
              fill="none"
              stroke="#C04E2A"
              stroke-width="2.1"
              class="flow-fast"
              marker-end="url(#ar-p3-world)"
            />
            <circle r="3.5" fill="#C04E2A" stroke="#fff" stroke-width="1.1" class="a-bead p3-no-loop" style="--dur: 2.2s; --del: 0s" />
            <rect x="380" y="218" width="170" height="22" rx="6" fill="#FCF9F2" />
            <text x="465" y="232" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #c04e2a">
              No → Peel &amp; Repeat RANSAC
            </text>
          </g>

          <!-- YES BRANCH: Keep Vertical Plane -->
          <g class="a-grp" data-grp="3 4">
            <path d="M 572 128 H 604" fill="none" stroke="#436E36" stroke-width="2.3" class="flow-fast" marker-end="url(#ar-p3-good)" />
            <circle r="3.5" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p3-g-acc" style="--dur: 1.3s; --del: -0.2s" />
            <text x="588" y="118" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #2f5224">
              Yes
            </text>
          </g>

          <!-- STEP 4: Accumulate Vertical Planes -->
          <g class="a-grp" data-grp="3 4">
            <rect x="608" y="84" width="110" height="88" rx="9" fill="#FFFFFF" stroke="#436E36" stroke-width="1.8" />
            <text x="663" y="108" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #2f5224">
              4. ACCUMULATE
            </text>
            <text x="663" y="130" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">Wall Cloud</text>
            <text x="663" y="150" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">Permanent planes</text>
          </g>

          <g class="a-grp" data-grp="4">
            <path d="M 718 128 H 738" fill="none" stroke="#436E36" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p3-good)" />
            <circle r="3.2" fill="#436E36" class="a-bead p3-acc-proj" style="--dur: 1.2s; --del: -0.5s" />
          </g>

          <!-- STEP 5: 3D -> 2D LaserScan -->
          <g class="a-grp" data-grp="4">
            <rect x="742" y="84" width="106" height="88" rx="9" fill="#EDF4EA" stroke="#436E36" stroke-width="1.8" />
            <text x="795" y="108" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #2f5224">
              5. PROJECT
            </text>
            <text x="795" y="130" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">2D LaserScan</text>
            <text x="795" y="150" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #436e36">
              /scan (10 Hz)
            </text>
          </g>

          <!-- Core -> Gmapping -->
          <g class="a-grp" data-grp="4">
            <path d="M 848 128 H 876" fill="none" stroke="#436E36" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p3-good)" />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p3-proj-gm" style="--dur: 1.3s; --del: -0.1s" />
          </g>

          <!-- Gmapping SLAM -->
          <g class="a-grp" data-grp="4">
            <rect x="880" y="84" width="106" height="88" rx="9" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.8" />
            <text x="933" y="114" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #1f4b8e">Gmapping</text>
            <text x="933" y="134" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">2D SLAM</text>
            <text x="933" y="154" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #245b9e">1 Hz Grid</text>
          </g>

          <g class="a-grp" data-grp="4">
            <path d="M 986 128 H 1008" fill="none" stroke="#1F4B8E" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p3-blue)" />
            <circle r="3.4" fill="#1F4B8E" stroke="#fff" stroke-width="1" class="a-bead p3-gm-map" style="--dur: 1.2s; --del: -0.4s" />
          </g>

          <!-- Terminal Output: Clean Structural Map -->
          <g class="a-grp" data-grp="4">
            <rect x="1012" y="76" width="96" height="104" rx="14" fill="#436E36" />
            <rect x="1017" y="81" width="86" height="94" rx="10" fill="none" stroke="#C6E0BE" stroke-width="1.2" />
            <text x="1060" y="112" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #ffffff">Clean 2D</text>
            <text x="1060" y="130" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #ffffff">Structural</text>
            <text x="1060" y="148" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #ffffff">Map ✓</text>
          </g>

          <!-- ===== BOTTOM GEOMETRIC NORMAL CROSS-SECTION INSET ===== -->
          <g class="a-grp" data-grp="2 3">
            <rect x="14" y="280" width="724" height="132" rx="12" fill="#FFFFFF" stroke="#DCD8CE" stroke-width="1.3" />
            <text x="32" y="303" style="font-family: var(--font-mono); font-size: 10.2px; font-weight: 700; fill: #70726a">
              GEOMETRIC INTUITION · CORRIDOR CROSS-SECTION
            </text>

            <!-- Left Wall -->
            <rect x="44" y="316" width="14" height="78" rx="3" fill="#436E36" />
            <path d="M 58 346 H 104" fill="none" stroke="#436E36" stroke-width="2" marker-end="url(#ar-p3-good)" />
            <text x="112" y="344" style="font-family: var(--font-mono); font-size: 10.4px; font-weight: 700; fill: #2f5224">Wall ✓</text>
            <text x="112" y="360" style="font-family: var(--font-mono); font-size: 9.8px; fill: #436e36">|n·z| ≈ 0</text>

            <!-- Right Wall -->
            <rect x="692" y="316" width="14" height="78" rx="3" fill="#436E36" />
            <path d="M 692 346 H 646" fill="none" stroke="#436E36" stroke-width="2" marker-end="url(#ar-p3-good)" />
            <text x="638" y="344" text-anchor="end" style="font-family: var(--font-mono); font-size: 10.4px; font-weight: 700; fill: #2f5224">
              Wall ✓
            </text>
            <text x="638" y="360" text-anchor="end" style="font-family: var(--font-mono); font-size: 9.8px; fill: #436e36">|n·z| ≈ 0</text>

            <!-- Floor Plane (Peeled) -->
            <rect x="64" y="384" width="622" height="10" rx="3" fill="#FAEBE5" stroke="#C04E2A" stroke-width="1.3" stroke-dasharray="4 3" />
            <text x="375" y="406" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 600; fill: #c04e2a">
              Floor (|n·z| ≈ 1) peeled on first RANSAC pass · Chairs &amp; trashbins fail plane size / verticality ✗
            </text>

            <!-- Robot & Clutter -->
            <circle cx="375" cy="364" r="9" fill="#245B9E" stroke="#fff" stroke-width="1.6" />
            <circle cx="375" cy="364" r="19" fill="none" stroke="#245B9E" stroke-width="1.3" class="a-pulse" />
            <rect x="218" y="352" width="52" height="28" rx="5" fill="#FAEBE5" stroke="#C04E2A" stroke-width="1.4" stroke-dasharray="3 2" />
            <text x="244" y="370" text-anchor="middle" style="font-size: 10px; font-weight: 700; fill: #c04e2a">Chair ✗</text>
            <rect x="480" y="354" width="56" height="26" rx="5" fill="#FAEBE5" stroke="#C04E2A" stroke-width="1.4" stroke-dasharray="3 2" />
            <text x="508" y="371" text-anchor="middle" style="font-size: 10px; font-weight: 700; fill: #c04e2a">Bin ✗</text>
          </g>

          <!-- ===== BOTTOM RIGHT: COMPUTE BUDGET CARD ===== -->
          <g class="a-grp" data-grp="1 4">
            <rect x="756" y="280" width="352" height="132" rx="12" fill="#FFFFFF" stroke="#DCD8CE" stroke-width="1.3" />
            <text x="774" y="303" style="font-family: var(--font-mono); font-size: 10.2px; font-weight: 700; fill: #70726a">
              RUNTIME FOOTPRINT · ZERO GPU
            </text>
            <text x="774" y="334" style="font-family: var(--font-mono); font-size: 12.2px; font-weight: 700; fill: #1f4b8e">
              10 Hz Filter · 1 Hz Gmapping
            </text>
            <text x="774" y="358" style="font-size: 11px; fill: #4b4d47">
              &lt; 200 MB RAM · &lt; 25% CPU (Intel i7-8700K)
            </text>
            <text x="774" y="382" style="font-size: 10.6px; fill: #70726a">
              Validated on Gazebo + SIST 1D-2F corridor
            </text>
          </g>
        </svg>
      </div>
    </div>

    <div class="fig-bar">
      <div class="fig-note" id="note-slam">
        <b>Full Loop:</b> Raw 3D <code>/point_cloud</code> → Voxel Grid → iterative RANSAC plane peeling through the <code>|n · z| &lt; ε</code>
        decision gate → wall accumulation &amp; 2D <code>/scan</code> → Gmapping structural map.
      </div>
      <div class="seg" role="group" aria-label="SLAM Pipeline Stages" data-anim-ctl="slam">
        <button
          data-step="0"
          aria-pressed="true"
          data-note="<b>Full Loop:</b> Raw 3D <code>/point_cloud</code> → Voxel Grid → iterative RANSAC plane peeling through the <code>|n · z| &lt; ε</code> decision gate → wall accumulation &amp; 2D <code>/scan</code> → Gmapping structural map."
        >
          Full Loop
        </button>
        <button
          data-step="1"
          data-note="<b>1. Input &amp; Voxel Grid:</b> Raw Hesai PandarQT <code>/point_cloud</code> frames are voxel-downsampled to keep the iterative RANSAC loop bounded at 10 Hz on CPU."
        >
          1. Voxel Input
        </button>
        <button
          data-step="2"
          data-note="<b>2. Iterative RANSAC Peel:</b> Repeatedly fits the dominant planar patch in the remaining cloud; horizontal planes (floor, tables) are peeled out and discarded."
        >
          2. RANSAC Peel
        </button>
        <button
          data-step="3"
          data-note="<b>3. Verticality Gate:</b> Only planes satisfying <code>|n · z| &lt; ε</code> with sufficient structural support enter the accumulated wall cloud."
        >
          3. Verticality Gate
        </button>
        <button
          data-step="4"
          data-note="<b>4. 2D /scan → Gmapping:</b> Retained wall points project into a sanitized 2D <code>/scan</code>, producing a clean occupancy grid with zero clutter artifacts."
        >
          4. Clean Map
        </button>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 3. INTERACTIVE BEFORE/AFTER MAP SLIDER ==================== -->
<section class="section" id="comparison">
  <div class="wrap-wide">
    <div class="sec-kicker">Visual Validation</div>
    <h2 class="sec-title">Drag to Compare: Baseline Gmapping vs. Vertical-Plane Filtered Map</h2>
    <p class="lead">
      Real-world mapping run on <strong>SIST 1D-2nd Floor</strong> (AgileX HunterBase + Hesai PandarQT). Drag the divider to verify how the three
      corridor clutter blobs (chairs &amp; trashbins) baked into the baseline map vanish cleanly while structural walls stay sharp.
    </p>

    <div class="compare-stage" data-compare-slider style="margin-top: 24px">
      <div class="compare-viewport" style="--split: 50%">
        <div class="compare-layer">
          <img src="{{ '/assets/img/slam_original_map.jpg' | relative_url }}" alt="Baseline cluttered Gmapping map" />
        </div>
        <div class="compare-layer compare-after">
          <img src="{{ '/assets/img/slam_filtered_map.jpg' | relative_url }}" alt="Vertical-plane filtered clean structural map" />
        </div>
        <span class="compare-pill left">Baseline Gmapping (Cluttered)</span>
        <span class="compare-pill right">Ours · Vertical-Plane Filtered</span>
        <div class="compare-divider" aria-hidden="true"></div>
        <div class="compare-handle" aria-hidden="true">⇄</div>
        <input
          class="compare-range"
          type="range"
          min="0"
          max="100"
          value="50"
          aria-label="Drag to compare baseline cluttered map against vertical-plane filtered map"
        />
      </div>
      <div class="fig-bar" style="margin-top: 12px">
        <div class="fig-note">
          <b>Interactive Map Slider:</b> Drag horizontally (or use keyboard arrows) to sweep across the SIST 1D-2F corridor occupancy map.
        </div>
        <div class="seg" role="group" aria-label="Map comparison presets">
          <button type="button" data-compare-preset="0">Show Filtered (100%)</button>
          <button type="button" data-compare-preset="50" aria-pressed="true">50 / 50 Split</button>
          <button type="button" data-compare-preset="100">Show Baseline (100%)</button>
        </div>
      </div>
    </div>

    <div class="grid-2" style="margin-top: 24px">
      <article class="photo-card">
        <div class="photo-frame ratio-16-10">
          <img src="{{ '/assets/img/slam_simulation.jpg' | relative_url }}" alt="Gazebo simulation corridor testbed" />
          <span class="photo-badge t-body">Gazebo Classic Simulation</span>
        </div>
        <div class="photo-meta">
          <h4>Controlled Clutter Stress Test</h4>
          <p>Synthetic indoor corridors populated with movable boxes and chairs verified RANSAC normal thresholds before hardware runs.</p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame ratio-16-10">
          <img src="{{ '/assets/img/slam_real_world.jpg' | relative_url }}" alt="Real-world SIST 1D-2nd Floor corridor deployment" />
          <span class="photo-badge t-good">Real Corridor · SIST 1D-2F</span>
        </div>
        <div class="photo-meta">
          <h4>Physical Hardware Validation</h4>
          <p>Live corridor mapping with chairs, bins, and passers-by on AgileX HunterBase + Hesai PandarQT 3D LiDAR.</p>
        </div>
      </article>
    </div>

  </div>
</section>

<!-- ==================== 4. COMPUTE BUDGET & FAILURE MODES ==================== -->
<section class="section section-soft" id="results">
  <div class="wrap-wide">
    <div class="sec-kicker">Operating Envelope &amp; Scope</div>
    <h2 class="sec-title">CPU-Only Real-Time Budget &amp; Geometric Boundaries</h2>
    <p class="lead">Sustained 10 Hz point-cloud filtering and 1 Hz occupancy updates on an Intel i7-8700K host without GPU acceleration.</p>

    <div class="kpi-strip cols-4">
      <div class="kpi-tile" style="border-left: 3px solid var(--c-body)">
        <div class="v t-body">10 Hz / 1 Hz</div>
        <div class="d">Point-cloud vertical segmentation at 10 Hz; Gmapping updates at 1 Hz</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-good)">
        <div class="v t-good">95% / 80%</div>
        <div class="d">Reported wall retention (95%) and transient clutter reduction (80%)</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-view)">
        <div class="v t-view">&lt; 200 MB</div>
        <div class="d">Peak memory usage across the ROS 1 filtering node</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-warn)">
        <div class="v t-warn">&lt; 25% CPU</div>
        <div class="d">CPU utilization on Intel i7-8700K (zero GPU required)</div>
      </div>
    </div>

    <p class="provenance-note">
      Measurement provenance: reported retention/clutter percentages come from course project testing and defense materials rather than a formal
      multi-building public benchmark.
    </p>

    <div class="tech-chips">
      <span class="tech-chip">C++14</span>
      <span class="tech-chip">Python</span>
      <span class="tech-chip">ROS 1 Noetic</span>
      <span class="tech-chip">PCL (RANSAC)</span>
      <span class="tech-chip">Eigen3</span>
      <span class="tech-chip">Gmapping</span>
      <span class="tech-chip">Gazebo Classic</span>
    </div>

    <div class="card" style="margin-top: 26px; border-left: 3.5px solid var(--c-world)">
      <div class="card-kicker t-world">Failure Modes of Pure Geometry</div>
      <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 9px; font-size: 0.93rem; color: var(--ink-2)">
        <li>
          <strong>Non-vertical &amp; transparent structure:</strong> Ramps, slanted architectural pillars, and glass walls can be under-represented or
          dropped by a strict verticality normal threshold.
        </li>
        <li>
          <strong>Closed doors vs. permanent walls:</strong> Pure plane geometry cannot tell a closed wooden door from a load-bearing wall—a boundary
          that directly motivated our later CAD-to-osmAG semantic mapping work.
        </li>
        <li>
          <strong>Legacy backend:</strong> The package currently targets ROS 1 Noetic and Gmapping; porting the front-end to ROS 2 + SLAM Toolbox or
          Cartographer would improve large-scale loop closure.
        </li>
      </ul>
    </div>

  </div>
</section>

<!-- ==================== 5. RESOURCES ==================== -->
<section class="section" id="resources">
  <div class="wrap">
    <div class="sec-kicker">Defense Materials &amp; Code</div>
    <h2 class="sec-title">Slides, Video &amp; Repository</h2>
    <p class="lead" style="font-size: 0.96rem">
      Developed by Jiajie Zhang and Yu Zhao at MARS Lab, ShanghaiTech University (Advisor: Prof. Sören Schwertfeger).
    </p>

    <div class="resource-grid">
      <a class="resource-card" href="{{ '/files/CS284_SLAM_Project_Defence.pdf' | relative_url }}" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Defense Slides · PDF</span>
        <span class="r-name">CS284 SLAM Project Defense</span>
        <span class="r-desc">Motivation, RANSAC verticality math, Gazebo &amp; SIST 1D-2F results</span>
      </a>
      <a class="resource-card" href="https://github.com/jiajiezhang7/cs284_slam_project" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Code Repository</span>
        <span class="r-name">cs284_slam_project</span>
        <span class="r-desc">ROS 1 vertical-plane segmentation node &amp; launch configs</span>
      </a>
      <a class="resource-card" href="{{ '/videos/slam_projects.mp4' | relative_url }}" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Original Demo · MP4</span>
        <span class="r-name">High-Bitrate Mapping Recording</span>
        <span class="r-desc">Full-resolution RViz recording of filtered scan construction</span>
      </a>
    </div>

  </div>
</section>
