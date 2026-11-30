---
layout: project-editorial
title: "Campus Autonomy"
title_sub: "Autonomous Indoor–Outdoor Delivery Vehicle on ROS 2"
description: "Unified campus delivery stack with GPS outdoor / LiDAR indoor localization and Nav2 dynamic re-planning."
img: assets/img/campus-autonomy-robot/campusautonomy-robot.jpg
importance: 3
category: research
domain_tag: "Autonomous Navigation · Ackermann"
year_label: "2024"
related_publications: false
lab_line: "MARS Lab · ShanghaiTech"
footer_label: "Campus Autonomy Delivery Stack"
authors:
  - name: "Jiajie Zhang"
    url: "/"
    sup: "1,†"
  - name: "Yongqi Zhang"
    sup: "1"
  - name: "Sören Schwertfeger"
    sup: "1,*"
affiliations:
  - name: "MARS Lab, ShanghaiTech University"
    sup: "1"
meta_note: "†Lead Developer · *Advisor · Platform: AgileX Hunter SE (Ackermann 4-Wheel) + Hesai PandarQT64"
cta_links:
  - label: "Final Report PDF"
    url: "/files/CampusAutonomy_FinalReport.pdf"
    icon: "pdf"
    style: "primary"
  - label: "GitHub Code"
    url: "https://github.com/jiajiezhang7/campus-autonomy-course-project"
    icon: "github"
  - label: "ROS 2 Dataflow"
    url: "#architecture"
    icon: "external"
    style: "ghost"
toc_items:
  - id: "overview"
    label: "Overview"
  - id: "architecture"
    label: "ROS 2 Dataflow"
  - id: "hardware"
    label: "Vehicle & Field Runs"
  - id: "results"
    label: "Envelope & Limits"
  - id: "resources"
    label: "Report & Code"
_styles: |
  .p2-b-d { offset-path: path("M 186 95 H 222"); }
  .p2-d-e { offset-path: path("M 314 118 V 140"); }
  .p2-c-f { offset-path: path("M 186 183 H 204 V 268 H 222"); }
  .p2-a-f { offset-path: path("M 186 286 H 222"); }
  .p2-e-l { offset-path: path("M 406 154 H 424 V 20 H 874 V 66"); }
  .p2-e-g { offset-path: path("M 406 168 H 434 V 95 H 456"); }
  .p2-e-h { offset-path: path("M 406 182 H 456"); }
  .p2-g-h { offset-path: path("M 551 124 V 148"); }
  .p2-h-j { offset-path: path("M 646 181 H 706"); }
  .p2-i-j { offset-path: path("M 646 276 H 674 V 198 H 706"); }
  .p2-l-j { offset-path: path("M 799 124 V 148"); }
  .p2-j-k { offset-path: path("M 799 218 V 250"); }
  .p2-l-k { offset-path: path("M 892 95 H 916 V 272 H 892"); }
  .p2-k-m { offset-path: path("M 892 296 H 960"); }
  .p2-m-a { offset-path: path("M 1033 320 V 420 H 100 V 320"); }
  .p2-ekf-nav { offset-path: path("M 314 320 V 378 H 799 V 354"); }
---

<!-- ==================== 1. HEADER & PORTRAIT FIELD DEMO ==================== -->
<section class="section paper-header-band" id="overview">
  <div class="wrap-wide">
    {% include project_meta.liquid %}

    <div class="portrait-hero-split">
      <div class="portrait-hero-copy">
        <div class="abstract-box">
          <div class="abstract-label">Overview &amp; System Scope</div>
          <p>
            Campus last-mile delivery requires one vehicle to transition between open outdoor walkways and narrow indoor corridors while dynamically
            re-routing around pedestrians. We built a complete <strong>ROS 2 Humble</strong> autonomy stack on an Ackermann-steered
            <strong>AgileX Hunter SE</strong> equipped with a 64-line <strong>Hesai PandarQT64</strong> LiDAR, panoramic RGB camera, IMU, and wheel
            encoders.
          </p>
          <p>
            Raw 3D clouds are filtered with PCL and projected into 2D <code>LaserScan</code> frames that fan out simultaneously to
            <strong>Cartographer SLAM</strong>, <strong>AMCL</strong>, and <strong>Nav2 layered costmaps</strong>. Wheel odometry and IMU readings
            fuse in an <strong>EKF</strong>, outdoor segments switch to GPS-aided localization, and an Ackermann-feasible
            <strong>SMAC + DWB</strong> loop closes on <code>cmd_vel</code> at 20 Hz.
          </p>
          <div class="abstract-meta-strip">
            <span><b>Chassis:</b> AgileX Hunter SE (Ackermann 4-wheel, 10 kg payload)</span>
            <span><b>Stack:</b> ROS 2 Humble · PCL · EKF · Cartographer · AMCL · Nav2 (SMAC + DWB)</span>
          </div>
        </div>

        <div class="grid-2">
          <div class="card card-soft" style="border-top: 3px solid var(--c-body)">
            <div class="card-kicker t-body">Ackermann Kinematics</div>
            <h4>Curvature-Feasible Planning</h4>
            <p>
              Unlike differential-drive bases, the Hunter SE cannot turn in place; SMAC Hybrid-A* enforces minimum turning radius while DWB tracks
              smooth local corridors.
            </p>
          </div>
          <div class="card card-soft" style="border-top: 3px solid var(--c-good)">
            <div class="card-kicker t-good">Single-Scan Fan-Out</div>
            <h4>Unified 20 Hz Perception Bus</h4>
            <p>
              One filtered 3D→2D <code>/scan</code> stream simultaneously feeds mapping, indoor localization, and local obstacle inflation inside
              Nav2.
            </p>
          </div>
        </div>
      </div>

      <div class="portrait-video-card">
        <div class="portrait-video-frame">
          <video
            id="campus-hero-video"
            autoplay
            muted
            loop
            playsinline
            controls
            preload="metadata"
            poster="{{ '/assets/img/project_posters/campus_poster.jpg' | relative_url }}"
            aria-label="Autonomous indoor corridor navigation on an AgileX Hunter SE with onboard RViz"
            data-smart-play
          >
            <source src="{{ '/assets/video/web/campus_web.mp4' | relative_url }}" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <span class="hero-pill hero-pill-l">Live Run</span>
          <span class="hero-pill hero-pill-r">Hunter SE</span>
        </div>
        <div class="hero-caption" style="margin-top: 8px">
          <span><strong>Field Demo:</strong> Corridor delivery run with onboard RViz costmaps and live path tracking.</span>
        </div>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 2. AUTHENTIC 5-COLUMN ROS 2 DATAFLOW ==================== -->
<section class="section section-soft" id="architecture">
  <div class="wrap-wide">
    <div class="sec-kicker">ROS 2 System Architecture</div>
    <h2 class="sec-title">Multi-Branch Sensing, Dual-Domain Localization &amp; Closed-Loop Nav2</h2>
    <p class="lead">
      Every edge below mirrors our actual ROS 2 topic graph: the three-way <code>/scan</code> fan-out into mapping, AMCL, and costmaps; EKF odometry
      feeding Nav2; costmaps constraining both SMAC and DWB; and <code>cmd_vel</code> closing back onto the Hunter SE chassis.
    </p>

    <!-- AUTHENTIC 5-COLUMN MULTI-EDGE ROS 2 ARCHITECTURE (ELEVATING campus_autonomy_simple.mmd) -->
    <div class="anim-stage" id="stage-campus" data-anim-fig="campus" style="margin-top: 26px">
      <div class="anim-canvas">
        <svg
          class="anim-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1120 448"
          role="img"
          aria-label="Campus Autonomy ROS 2 architecture: Hardware platform, PCL perception and EKF fusion, Cartographer/AMCL/Area Graph localization, Nav2 SMAC/DWB/Costmaps, and closed-loop cmd_vel actuation"
        >
          <defs>
            <marker id="ar-p2-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#245B9E" />
            </marker>
            <marker id="ar-p2-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#436E36" />
            </marker>
            <marker id="ar-p2-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#A36510" />
            </marker>
            <marker id="ar-p2-world" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#C04E2A" />
            </marker>
          </defs>

          <!-- ===== SUBSYSTEM SWIMLANE BACKDROPS ===== -->
          <rect x="6" y="38" width="188" height="316" rx="12" fill="#FDF9F7" stroke="#E4C8BE" stroke-width="1.3" stroke-dasharray="5 3" />
          <text x="100" y="56" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #a63d1c">
            HARDWARE PLATFORM
          </text>

          <rect x="214" y="38" width="200" height="316" rx="12" fill="#F5FAF3" stroke="#C5DEC0" stroke-width="1.3" stroke-dasharray="5 3" />
          <text x="314" y="56" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #2f5224">
            PERCEPTION &amp; FUSION
          </text>

          <rect x="448" y="38" width="206" height="316" rx="12" fill="#F3F7FC" stroke="#C2D5EC" stroke-width="1.3" stroke-dasharray="5 3" />
          <text x="551" y="56" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #1f4b8e">
            MAPPING &amp; LOCALIZATION
          </text>

          <rect x="694" y="38" width="236" height="316" rx="12" fill="#FCF8EE" stroke="#E5D1A8" stroke-width="1.3" stroke-dasharray="5 3" />
          <text x="706" y="56" text-anchor="start" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #8a5208">
            NAV2 PLANNING &amp; CONTROL
          </text>

          <rect x="950" y="38" width="164" height="316" rx="12" fill="#FDF8F6" stroke="#E4C8BE" stroke-width="1.3" stroke-dasharray="5 3" />
          <text x="1032" y="56" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #a63d1c">
            ACTUATION
          </text>

          <!-- ===== COLUMN 1: HARDWARE ===== -->
          <g class="a-grp" data-grp="1">
            <rect x="14" y="66" width="172" height="58" rx="9" fill="#FFFFFF" stroke="#C04E2A" stroke-width="1.7" />
            <text x="100" y="90" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #222320">Hesai PandarQT64</text>
            <text x="100" y="109" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #a63d1c">64-beam 3D LiDAR</text>
          </g>

          <g class="a-grp" data-grp="1 2">
            <rect x="14" y="154" width="172" height="58" rx="9" fill="#FFFFFF" stroke="#C04E2A" stroke-width="1.6" />
            <text x="100" y="178" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #222320">IMU Sensor</text>
            <text x="100" y="197" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #70726a">Yaw rate · accel</text>
          </g>

          <g class="a-grp" data-grp="1 2 4">
            <rect x="14" y="246" width="172" height="74" rx="9" fill="#FAEBE5" stroke="#C04E2A" stroke-width="1.9" />
            <text x="100" y="272" text-anchor="middle" style="font-size: 12.2px; font-weight: 700; fill: #a63d1c">Hunter SE Base</text>
            <text x="100" y="291" text-anchor="middle" style="font-size: 10.4px; fill: #4b4d47">Ackermann 4-wheel</text>
            <text x="100" y="308" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.5px; fill: #a63d1c">Wheel Odom ↔ Drive</text>
          </g>

          <!-- ===== COLUMN 2: PERCEPTION & EKF ===== -->
          <g class="a-grp" data-grp="1">
            <rect x="222" y="66" width="184" height="52" rx="9" fill="#FFFFFF" stroke="#436E36" stroke-width="1.7" />
            <text x="314" y="88" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">Point Cloud Filter</text>
            <text x="314" y="106" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #4b4d47">
              PCL Voxel + Outlier
            </text>

            <path d="M 186 95 H 218" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p2-good)" />
            <circle r="3.2" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p2-b-d" style="--dur: 1.3s; --del: 0s" />

            <path d="M 314 118 V 136" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p2-good)" />
            <circle r="3" fill="#436E36" class="a-bead p2-d-e" style="--dur: 1.2s; --del: -0.3s" />

            <rect x="222" y="140" width="184" height="58" rx="9" fill="#EDF4EA" stroke="#436E36" stroke-width="1.9" />
            <text x="314" y="164" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">3D → 2D Projection</text>
            <text x="314" y="183" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #436e36">
              /scan (20 Hz)
            </text>
          </g>

          <g class="a-grp" data-grp="2">
            <rect x="222" y="246" width="184" height="74" rx="9" fill="#EAF1FA" stroke="#245B9E" stroke-width="1.8" />
            <text x="314" y="272" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #1f4b8e">EKF Sensor Fusion</text>
            <text x="314" y="291" text-anchor="middle" style="font-size: 10.3px; fill: #4b4d47">IMU + Wheel Odometry</text>
            <text x="314" y="308" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #245b9e">
              Continuous /odom
            </text>

            <path d="M 186 183 H 204 V 268 H 218" fill="none" stroke="#245B9E" stroke-width="1.9" class="flow-fast" marker-end="url(#ar-p2-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p2-c-f" style="--dur: 1.7s; --del: -0.2s" />

            <path d="M 186 286 H 218" fill="none" stroke="#245B9E" stroke-width="1.9" class="flow-fast" marker-end="url(#ar-p2-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p2-a-f" style="--dur: 1.3s; --del: -0.6s" />
          </g>

          <!-- ===== THREE-WAY /scan FAN-OUT (E -> G, E -> H, E -> L) ===== -->
          <!-- Top skyway: E -> L (Costmaps) -->
          <g class="a-grp" data-grp="1 3">
            <path
              d="M 406 154 H 424 V 20 H 874 V 62"
              fill="none"
              stroke="#436E36"
              stroke-width="2"
              class="flow-fast"
              marker-end="url(#ar-p2-good)"
            />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p2-e-l" style="--dur: 2.8s; --del: 0s" />
            <rect x="536" y="9" width="166" height="20" rx="6" fill="#FFFFFF" />
            <text x="619" y="22" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #2f5224">
              /scan → Live Obstacles
            </text>
          </g>
          <!-- E -> G (Cartographer) -->
          <g class="a-grp" data-grp="1 2">
            <path
              d="M 406 168 H 434 V 95 H 452"
              fill="none"
              stroke="#436E36"
              stroke-width="2"
              class="flow-fast"
              marker-end="url(#ar-p2-good)"
            />
            <circle r="3.1" fill="#436E36" class="a-bead p2-e-g" style="--dur: 1.7s; --del: -0.4s" />
          </g>
          <!-- E -> H (AMCL) -->
          <g class="a-grp" data-grp="1 2">
            <path d="M 406 182 H 452" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p2-good)" />
            <circle r="3.1" fill="#436E36" class="a-bead p2-e-h" style="--dur: 1.3s; --del: -0.8s" />
          </g>

          <!-- ===== COLUMN 3: MAPPING & LOCALIZATION ===== -->
          <g class="a-grp" data-grp="2">
            <rect x="456" y="66" width="190" height="58" rx="9" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.7" />
            <text x="551" y="90" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #1f4b8e">Cartographer SLAM</text>
            <text x="551" y="109" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">2D corridor occupancy map</text>

            <path d="M 551 124 V 144" fill="none" stroke="#245B9E" stroke-width="2" class="flow-fast" marker-end="url(#ar-p2-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p2-g-h" style="--dur: 1.2s; --del: 0s" />

            <rect x="456" y="148" width="190" height="66" rx="9" fill="#EAF1FA" stroke="#245B9E" stroke-width="2" class="a-gate-glow" />
            <text x="551" y="172" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #1f4b8e">Domain Localization</text>
            <text x="551" y="191" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #245b9e">
              AMCL (Indoor) · GPS (Out)
            </text>
            <text x="551" y="206" text-anchor="middle" style="font-size: 9.6px; fill: #4b4d47">±0.2 m indoor lock</text>

            <rect x="456" y="246" width="190" height="62" rx="9" fill="#FFFFFF" stroke="#7A8FA8" stroke-width="1.4" stroke-dasharray="4 3" />
            <text x="551" y="270" text-anchor="middle" style="font-size: 11.6px; font-weight: 700; fill: #4b4d47">Area Graph (osmAG)</text>
            <text x="551" y="289" text-anchor="middle" style="font-size: 10px; fill: #70726a">Optional topological prior</text>
          </g>

          <!-- Col 3 -> Col 4 (H -> J and I -> J) -->
          <g class="a-grp" data-grp="2 3">
            <path d="M 646 181 H 702" fill="none" stroke="#245B9E" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p2-blue)" />
            <circle r="3.4" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p2-h-j" style="--dur: 1.4s; --del: 0s" />

            <path
              d="M 646 276 H 674 V 198 H 702"
              fill="none"
              stroke="#7A8FA8"
              stroke-width="1.6"
              stroke-dasharray="4 3"
              marker-end="url(#ar-p2-blue)"
            />
            <circle r="2.8" fill="#7A8FA8" class="a-bead p2-i-j" style="--dur: 2.1s; --del: -0.6s" />
          </g>

          <!-- ===== COLUMN 4: NAV2 PLANNING & CONTROL ===== -->
          <g class="a-grp" data-grp="3">
            <rect x="706" y="66" width="186" height="58" rx="9" fill="#FFFFFF" stroke="#A36510" stroke-width="1.8" />
            <text x="799" y="90" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #8a5208">Layered Costmaps</text>
            <text x="799" y="109" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">Static + obstacle inflation</text>

            <!-- L -> J -->
            <path d="M 799 124 V 144" fill="none" stroke="#A36510" stroke-width="2" class="flow-fast" marker-end="url(#ar-p2-warn)" />
            <circle r="3" fill="#A36510" class="a-bead p2-l-j" style="--dur: 1.2s; --del: 0s" />

            <!-- J: SMAC Planner -->
            <rect x="706" y="148" width="186" height="70" rx="9" fill="#FBF3E2" stroke="#A36510" stroke-width="1.9" />
            <text x="799" y="174" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #8a5208">SMAC Global Planner</text>
            <text x="799" y="193" text-anchor="middle" style="font-size: 10.3px; fill: #4b4d47">Hybrid-A* Ackermann</text>
            <text x="799" y="208" text-anchor="middle" style="font-size: 9.8px; fill: #8a5208">curvature-feasible path</text>

            <!-- J -> K -->
            <path d="M 799 218 V 246" fill="none" stroke="#A36510" stroke-width="2" class="flow-fast" marker-end="url(#ar-p2-warn)" />
            <circle r="3" fill="#A36510" class="a-bead p2-j-k" style="--dur: 1.2s; --del: -0.4s" />

            <!-- L -> K bypass inside right lane of Col 4 -->
            <path
              d="M 892 95 H 916 V 272 H 896"
              fill="none"
              stroke="#A36510"
              stroke-width="1.8"
              class="flow-slow"
              marker-end="url(#ar-p2-warn)"
            />
            <circle r="3" fill="#A36510" class="a-bead p2-l-k" style="--dur: 2.3s; --del: -0.9s" />

            <!-- K: DWB Controller -->
            <rect x="706" y="250" width="186" height="70" rx="9" fill="#FFFFFF" stroke="#A36510" stroke-width="1.9" />
            <text x="799" y="276" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #8a5208">DWB Local Controller</text>
            <text x="799" y="295" text-anchor="middle" style="font-size: 10.3px; fill: #4b4d47">Dynamic trajectory rollout</text>
            <text x="799" y="310" text-anchor="middle" style="font-size: 9.8px; fill: #436e36">Pedestrian avoidance</text>
          </g>

          <!-- ===== COLUMN 5: VELOCITY COMMAND ===== -->
          <g class="a-grp" data-grp="3 4">
            <path d="M 892 296 H 956" fill="none" stroke="#C04E2A" stroke-width="2.3" class="flow-fast" marker-end="url(#ar-p2-world)" />
            <circle r="3.6" fill="#C04E2A" stroke="#fff" stroke-width="1.1" class="a-bead p2-k-m" style="--dur: 1.3s; --del: 0s" />
          </g>

          <g class="a-grp" data-grp="4">
            <rect x="960" y="246" width="146" height="74" rx="10" fill="#C04E2A" />
            <text x="1033" y="274" text-anchor="middle" style="font-family: var(--font-mono); font-size: 12.5px; font-weight: 700; fill: #ffffff">
              cmd_vel
            </text>
            <text x="1033" y="294" text-anchor="middle" style="font-size: 10.2px; fill: #fdeae3">v_x &amp; steering ω</text>
            <text x="1033" y="310" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #fdeae3">20 Hz Control</text>

            <!-- Compact Mission Envelope Note above cmd_vel -->
            <rect x="960" y="66" width="146" height="148" rx="9" fill="#FFFFFF" stroke="#E0DCD2" stroke-width="1.2" />
            <text x="1033" y="90" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #70726a">
              FIELD ENVELOPE
            </text>
            <text x="1033" y="118" text-anchor="middle" style="font-family: var(--font-mono); font-size: 13px; font-weight: 700; fill: #2f5224">
              ±0.2 m
            </text>
            <text x="1033" y="134" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">Indoor accuracy</text>
            <text x="1033" y="162" text-anchor="middle" style="font-family: var(--font-mono); font-size: 13px; font-weight: 700; fill: #1f4b8e">
              95% Goal
            </text>
            <text x="1033" y="178" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">0 collisions in test</text>
            <text x="1033" y="201" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #8a5208">
              4+ hr · 10 kg
            </text>
          </g>

          <!-- ===== DASHED EKF ODOMETRY BUS -> NAV2 (y=378) ===== -->
          <g class="a-grp" data-grp="2 3">
            <path
              d="M 314 320 V 378 H 799 V 358"
              fill="none"
              stroke="#245B9E"
              stroke-width="1.9"
              stroke-dasharray="6 4"
              marker-end="url(#ar-p2-blue)"
            />
            <circle r="3.2" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p2-ekf-nav" style="--dur: 2.9s; --del: -0.4s" />
            <rect x="488" y="367" width="136" height="20" rx="6" fill="#FFFFFF" />
            <text x="556" y="380" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #1f4b8e">
              EKF /odom &amp; TF
            </text>
          </g>

          <!-- ===== CLOSED-LOOP CHASSIS FEEDBACK: cmd_vel -> Hunter SE (y=420) ===== -->
          <g class="a-grp" data-grp="4">
            <path
              d="M 1033 320 V 420 H 100 V 324"
              fill="none"
              stroke="#C04E2A"
              stroke-width="2.2"
              class="flow-fast"
              marker-end="url(#ar-p2-world)"
            />
            <circle r="3.6" fill="#C04E2A" stroke="#fff" stroke-width="1.1" class="a-bead p2-m-a" style="--dur: 3.4s; --del: 0s" />
            <circle r="3.6" fill="#C04E2A" stroke="#fff" stroke-width="1.1" class="a-bead p2-m-a" style="--dur: 3.4s; --del: -1.7s" />
            <rect x="430" y="409" width="252" height="22" rx="6" fill="#FFFFFF" />
            <text x="556" y="423" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #a63d1c">
              Closed-Loop cmd_vel → Hunter SE Chassis
            </text>
          </g>
        </svg>
      </div>
    </div>

    <div class="fig-bar">
      <div class="fig-note" id="note-campus">
        <b>Full Stack:</b> Hesai 3D LiDAR filters to a single 20 Hz <code>/scan</code> feeding Cartographer, AMCL, and Nav2 Costmaps; EKF fuses IMU
        + wheel odom into Nav2; SMAC + DWB close <code>cmd_vel</code> onto Hunter SE.
      </div>
      <div class="seg" role="group" aria-label="Campus Autonomy ROS 2 Stages" data-anim-ctl="campus">
        <button
          data-step="0"
          aria-pressed="true"
          data-note="<b>Full Stack:</b> Hesai 3D LiDAR filters to a single 20 Hz <code>/scan</code> feeding Cartographer, AMCL, and Nav2 Costmaps; EKF fuses IMU + wheel odom into Nav2; SMAC + DWB close <code>cmd_vel</code> onto Hunter SE."
        >
          Full Stack
        </button>
        <button
          data-step="1"
          data-note="<b>1. Sensing &amp; /scan Fan-Out:</b> Hesai PandarQT64 clouds pass through PCL voxel/outlier filters and project to a 20 Hz 2D <code>/scan</code> branching to Cartographer, AMCL, and Nav2 Costmaps."
        >
          1. Sensing &amp; PCL
        </button>
        <button
          data-step="2"
          data-note="<b>2. EKF &amp; Domain Localization:</b> EKF fuses IMU + Hunter SE wheel encoders for continuous <code>/odom</code>; Cartographer + AMCL handle indoor corridors while GPS handles open outdoor paths."
        >
          2. EKF &amp; Loc
        </button>
        <button
          data-step="3"
          data-note="<b>3. Nav2 Planning:</b> Layered obstacle costmaps feed both the Ackermann-feasible SMAC Hybrid-A* global planner and the DWB local controller for pedestrian avoidance."
        >
          3. Nav2 Planners
        </button>
        <button
          data-step="4"
          data-note="<b>4. Closed-Loop Control:</b> DWB velocity commands publish on <code>cmd_vel</code> directly to the Hunter SE Ackermann drive base, closing the 20 Hz control loop."
        >
          4. Closed Loop
        </button>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 3. HARDWARE INTEGRATION & FIELD SCENES ==================== -->
<section class="section" id="hardware">
  <div class="wrap-wide">
    <div class="sec-kicker">Vehicle Bring-Up</div>
    <h2 class="sec-title">Hardware Integration &amp; Field Deployment</h2>
    <p class="lead">
      Integrated structural sensor mast, power distribution, 64-beam LiDAR, panoramic RGB camera, IMU, and onboard ROS 2 compute onto an AgileX
      Hunter SE chassis, then validated across threshold transitions and indoor corridors.
    </p>

    <div class="grid-2" style="margin-top: 26px">
      <article class="photo-card">
        <div class="photo-frame ratio-4-3">
          <img src="{{ '/assets/img/hunter_chassis.jpg' | relative_url }}" alt="Bare AgileX Hunter SE Ackermann chassis" />
          <span class="photo-badge">Base Platform · Bare Chassis</span>
        </div>
        <div class="photo-meta">
          <h4>AgileX Hunter SE Ackermann Base</h4>
          <p>Four-wheel front-steering kinematics supporting up to 10 kg payload and outdoor walkway traversal.</p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame ratio-4-3">
          <img src="{{ '/assets/img/completed_robot.jpg' | relative_url }}" alt="Completed autonomous campus delivery robot" />
          <span class="photo-badge t-good">Completed Delivery Stack</span>
        </div>
        <div class="photo-meta">
          <h4>Sensorized Mast &amp; Onboard Compute</h4>
          <p>Elevated Hesai PandarQT64 LiDAR and panoramic RGB clear of the payload deck, wired directly into ROS 2 Humble.</p>
        </div>
      </article>
    </div>

  </div>
</section>

<!-- ==================== 4. ENVELOPE & CURRENT BOUNDARIES ==================== -->
<section class="section section-soft" id="results">
  <div class="wrap-wide">
    <div class="sec-kicker">Test Envelope &amp; Limits</div>
    <h2 class="sec-title">Measured Performance &amp; Current Boundaries</h2>
    <p class="lead">
      Recorded across indoor corridor trials and campus dynamic-obstacle tests (full setup in the
      <a class="prose-link" href="{{ '/files/CampusAutonomy_FinalReport.pdf' | relative_url }}" target="_blank" rel="noopener noreferrer"
        >Final Report PDF</a
      >).
    </p>

    <div class="kpi-strip">
      <div class="kpi-tile" style="border-left: 3px solid var(--c-good)">
        <div class="v t-good">±0.2 m</div>
        <div class="d">Indoor corridor localization accuracy under AMCL + EKF</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-body)">
        <div class="v t-body">95% Goal</div>
        <div class="d">Goal-reaching rate with 100% collision-free runs in the reported test set</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-warn)">
        <div class="v t-warn">20 Hz · 4+ hr</div>
        <div class="d">Continuous sensor processing rate, 4+ hours endurance, 10 kg payload</div>
      </div>
    </div>

    <div class="tech-chips">
      <span class="tech-chip">ROS 2 Humble</span>
      <span class="tech-chip">Nav2</span>
      <span class="tech-chip">SMAC Hybrid-A*</span>
      <span class="tech-chip">DWB Controller</span>
      <span class="tech-chip">Google Cartographer</span>
      <span class="tech-chip">AMCL</span>
      <span class="tech-chip">EKF</span>
      <span class="tech-chip">PCL</span>
      <span class="tech-chip">Hesai PandarQT64</span>
    </div>

    <div class="card" style="margin-top: 26px; border-left: 3.5px solid var(--c-warn)">
      <div class="card-kicker t-warn">Current Boundaries</div>
      <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 9px; font-size: 0.93rem; color: var(--ink-2)">
        <li>
          <strong>Area Graph integration:</strong> osmAG topological priors were explored at the architecture level but not yet wired as a native
          Nav2 global planner plugin in this build—motivating our subsequent osmAG-Nav work.
        </li>
        <li>
          <strong>Weather &amp; threshold transitions:</strong> Outdoor–indoor handoff was tested in fair-weather daytime campus trials; heavy rain,
          glare, and seasonal foliage drift remain untested.
        </li>
        <li>
          <strong>Single-vehicle scope:</strong> Multi-robot corridor deadlock resolution and elevator dispatch lie outside this single-vehicle stack.
        </li>
      </ul>
    </div>

  </div>
</section>

<!-- ==================== 5. RESOURCES ==================== -->
<section class="section" id="resources">
  <div class="wrap">
    <div class="sec-kicker">Artifacts &amp; Team</div>
    <h2 class="sec-title">Project Report &amp; Code</h2>
    <p class="lead" style="font-size: 0.96rem">
      Developed at MARS Lab, ShanghaiTech University by Jiajie Zhang and Yongqi Zhang under Prof. Sören Schwertfeger.
    </p>

    <div class="resource-grid">
      <a class="resource-card" href="{{ '/files/CampusAutonomy_FinalReport.pdf' | relative_url }}" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Technical Report · PDF</span>
        <span class="r-name">Campus Autonomy Final Report</span>
        <span class="r-desc">System architecture, Nav2 parameters &amp; corridor test results</span>
      </a>
      <a class="resource-card" href="https://github.com/jiajiezhang7/campus-autonomy-course-project" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Code Repository</span>
        <span class="r-name">campus-autonomy-course-project</span>
        <span class="r-desc">ROS 2 launch files, PCL filtering &amp; Nav2 configuration</span>
      </a>
    </div>

  </div>
</section>
