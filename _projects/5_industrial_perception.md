---
layout: project-editorial
title: "Solar Rack LiDAR Perception"
title_sub: "Real-Time Dual-LiDAR Pose & Tilt Safety Detection for Automated Installation"
description: "Real-time dual-LiDAR detection of racks, posts, and panels with 3D pose for robotic solar assembly."
img: assets/img/industrial_teaser.jpg
importance: 6
category: research
domain_tag: "Industrial 3D Perception · PCL"
year_label: "2024"
related_publications: false
lab_line: "MARS Lab · ShanghaiTech"
footer_label: "Solar Rack Dual-LiDAR Perception"
authors:
  - name: "Dong Lingzheng"
    sup: "1"
  - name: "Jiajie Zhang"
    url: "/"
    sup: "1"
affiliations:
  - name: "ShanghaiTech University (Industrial Partner Site Evaluation)"
    sup: "1"
meta_note: "Joint Developers · ROS + PCL Real-Time Perception Node · Validated on Active Installation-Site Dual-LiDAR Bag"
cta_links:
  - label: "Technical Report PDF"
    url: "/files/industrial_perception_report.pdf"
    icon: "pdf"
    style: "primary"
  - label: "3-Stream Pipeline"
    url: "#pipeline"
    icon: "external"
    style: "ghost"
  - label: "ROS Frame Inspector"
    url: "#inspector"
    icon: "paper"
    style: "ghost"
toc_items:
  - id: "overview"
    label: "Overview"
  - id: "pipeline"
    label: "3-Stream Fusion DAG"
  - id: "stages"
    label: "Site Point-Cloud Stages"
  - id: "inspector"
    label: "ROS Frame Inspector"
  - id: "results"
    label: "Envelope & Limits"
  - id: "resources"
    label: "Report"
_styles: |
  .p5-y-g { offset-path: path("M 178 66 H 222"); }
  .p5-p-g { offset-path: path("M 178 172 H 222"); }
  .p5-l-c { offset-path: path("M 178 308 H 222"); }
  .p5-gr-r { offset-path: path("M 412 66 H 442 V 120 H 472"); }
  .p5-gp-r { offset-path: path("M 412 172 H 442 V 120 H 472"); }
  .p5-c-bc { offset-path: path("M 412 308 H 472"); }
  .p5-r-rod { offset-path: path("M 664 120 H 726"); }
  .p5-bc-rod { offset-path: path("M 664 308 H 696 V 138 H 726"); }
  .p5-bc-pln { offset-path: path("M 664 308 H 726"); }
  .p5-rod-out { offset-path: path("M 932 122 H 958 V 214 H 982"); }
  .p5-pln-out { offset-path: path("M 932 306 H 958 V 214 H 982"); }
---

<!-- ==================== 1. HEADER, HERO VIDEO & OVERVIEW ==================== -->
<section class="section paper-header-band" id="overview">
  <div class="wrap-wide">
    {% include project_meta.liquid %}

    <div class="hero-video-stage">
      <div class="hero-video-frame is-contain">
        <video
          id="industrial-hero-video"
          autoplay
          muted
          loop
          playsinline
          controls
          preload="metadata"
          poster="{{ '/assets/img/project_posters/industrial_poster.jpg' | relative_url }}"
          aria-label="Real-time dual-LiDAR detection of solar panels and vertical support posts on site"
          data-smart-play
        >
          <source src="{{ '/assets/video/web/industrial_web.mp4' | relative_url }}" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <span class="hero-pill hero-pill-l">On-Site Dual-LiDAR Bag</span>
        <span class="hero-pill hero-pill-r">10 Hz · 8/8 Posts</span>
      </div>
      <div class="hero-caption">
        <span><strong>On-site perception demo:</strong> Real-time solar panel plane fit and 8-rod pose extraction in RViz.</span>
        <a class="prose-link" href="#inspector">Inspect verified ROS frame readout →</a>
      </div>
    </div>

    <div class="abstract-box">
      <div class="abstract-label">Overview &amp; Problem Setup</div>
      <p>
        Automating desert solar-farm installation requires repeatable 3D measurements of tilted solar panels (centroid, roll, pitch, yaw) and
        vertical support posts (top cap coordinates and inclination)—faster and more consistently than manual surveying. Because rack structures
        follow known CAD layouts while labeled 3D training sets are scarce, we built a deterministic <strong>ROS + PCL C++</strong> node rather than
        an opaque learned detector.
      </p>
      <p>
        The node fuses three inputs—a site <strong>YAML rack map</strong>, the <strong>driving base's GIS pose</strong>, and
        <strong>two calibrated LiDAR streams</strong>—into <code>base_link</code>. Expected rod coordinates bound <strong>8-rod RANSAC line fits</strong>
        in parallel with <strong>ground removal and panel RANSAC plane fitting</strong>, publishing custom pose messages and unsafe-tilt alerts at
        <strong>10 Hz</strong>.
      </p>
      <div class="abstract-meta-strip">
        <span><b>Data:</b> Dual-LiDAR ROS bag from active industrial installation site</span>
        <span><b>Software:</b> ROS · C++ · PCL (Statistical / PassThrough / RANSAC) · Eigen · RViz</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 2. AUTHENTIC 3-STREAM CONVERGING & PARALLEL-BRANCH DAG ==================== -->
<section class="section section-soft" id="pipeline">
  <div class="wrap-wide">
    <div class="sec-kicker">Perception Architecture</div>
    <h2 class="sec-title">3-Stream GIS + Dual-LiDAR Convergence &amp; Parallel RANSAC Branches</h2>
    <p class="lead">
      Rather than running blind whole-scene clustering, the pipeline projects known YAML rod coordinates through the vehicle's GIS pose into
      <code>base_link</code> bounding boxes, feeding the rod-fitting branch in parallel with ground/panel plane segmentation.
    </p>

    <!-- AUTHENTIC 3-STREAM CONVERGING DAG (ELEVATING PipeLine.png) -->
    <div class="anim-stage" id="stage-ind" data-anim-fig="ind" style="margin-top: 26px">
      <div class="anim-canvas">
        <svg
          class="anim-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1120 392"
          role="img"
          aria-label="Three-stream industrial perception DAG: YAML Map and Robot Pose converge to Rod ROI priors in base_link, while Dual LiDAR topics fuse into a filtered base_link cloud; both feed parallel ROI-bounded 8-Rod RANSAC line fitting and PCL Plane Detection, converging into 10 Hz custom ROS messages"
        >
          <defs>
            <marker id="ar-p5-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#245B9E" />
            </marker>
            <marker id="ar-p5-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#436E36" />
            </marker>
            <marker id="ar-p5-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#A36510" />
            </marker>
            <marker id="ar-p5-world" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#C04E2A" />
            </marker>
          </defs>

          <!-- ===== STREAM 1: YAML SITE MAP (TOP) ===== -->
          <g class="a-grp" data-grp="1">
            <rect x="14" y="32" width="164" height="68" rx="10" fill="#EAF1FA" stroke="#245B9E" stroke-width="1.8" />
            <text x="96" y="61" text-anchor="middle" style="font-size: 12.2px; font-weight: 700; fill: #1f4b8e">YAML Site Map</text>
            <text x="96" y="81" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">Known rack &amp; rod layout</text>

            <path d="M 178 66 H 218" fill="none" stroke="#245B9E" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-blue)" />
            <circle r="3.2" fill="#245B9E" class="a-bead p5-y-g" style="--dur: 1.3s; --del: 0s" />

            <rect x="222" y="32" width="190" height="68" rx="10" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.7" />
            <text x="317" y="60" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #222320">Rods' Position in GIS</text>
            <text x="317" y="80" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #245b9e">
              Global lat / lon priors
            </text>
          </g>

          <!-- ===== STREAM 2: ROBOT POSE TOPIC (MIDDLE) ===== -->
          <g class="a-grp" data-grp="1">
            <rect x="14" y="138" width="164" height="68" rx="10" fill="#EAF1FA" stroke="#245B9E" stroke-width="1.8" />
            <text x="96" y="166" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #1f4b8e">Robot Pose Topic</text>
            <text x="96" y="186" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">From driving base group</text>

            <path d="M 178 172 H 218" fill="none" stroke="#245B9E" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-blue)" />
            <circle r="3.2" fill="#245B9E" class="a-bead p5-p-g" style="--dur: 1.3s; --del: -0.4s" />

            <rect x="222" y="138" width="190" height="68" rx="10" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.7" />
            <text x="317" y="166" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #222320">Robot Pose in GIS</text>
            <text x="317" y="186" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #245b9e">
              Vehicle heading &amp; origin
            </text>
          </g>

          <!-- Streams 1 & 2 Merge -> Rods in base_link -->
          <g class="a-grp" data-grp="1">
            <path d="M 412 66 H 442 V 120 H 468" fill="none" stroke="#245B9E" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-blue)" />
            <circle r="3.3" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p5-gr-r" style="--dur: 1.6s; --del: -0.1s" />
            <path d="M 412 172 H 442 V 120 H 468" fill="none" stroke="#245B9E" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-blue)" />
            <circle r="3.3" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p5-gp-r" style="--dur: 1.6s; --del: -0.7s" />

            <rect x="472" y="80" width="192" height="80" rx="10" fill="#F3F7FC" stroke="#245B9E" stroke-width="1.9" />
            <text x="568" y="109" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #1f4b8e">Rods' Position in</text>
            <text x="568" y="128" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; fill: #1f4b8e">
              base_link (8 ROIs)
            </text>
            <text x="568" y="147" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">4 left + 4 right boxes</text>
          </g>

          <!-- ===== STREAM 3: DUAL LIDAR TOPICS (BOTTOM) ===== -->
          <g class="a-grp" data-grp="2">
            <rect x="14" y="268" width="164" height="80" rx="10" fill="#EDF4EA" stroke="#436E36" stroke-width="1.8" />
            <text x="96" y="298" text-anchor="middle" style="font-size: 12.2px; font-weight: 700; fill: #2f5224">2× LiDAR Topics</text>
            <text x="96" y="318" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">Left + Right calibrated</text>
            <text x="96" y="335" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #436e36">Eliminates occlusion</text>

            <path d="M 178 308 H 218" fill="none" stroke="#436E36" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-good)" />
            <circle r="3.2" fill="#436E36" class="a-bead p5-l-c" style="--dur: 1.3s; --del: 0s" />

            <rect x="222" y="268" width="190" height="80" rx="10" fill="#FFFFFF" stroke="#436E36" stroke-width="1.8" />
            <text x="317" y="295" text-anchor="middle" style="font-size: 11.8px; font-weight: 700; fill: #2f5224">Extrinsic Fusion</text>
            <text x="317" y="314" text-anchor="middle" style="font-size: 10.4px; fill: #4b4d47">StatOutlier + PassThrough</text>
            <text x="317" y="332" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #436e36">
              + Voxel Downsample
            </text>

            <path d="M 412 308 H 468" fill="none" stroke="#436E36" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-good)" />
            <circle r="3.3" fill="#436E36" class="a-bead p5-c-bc" style="--dur: 1.4s; --del: -0.4s" />

            <rect x="472" y="268" width="192" height="80" rx="10" fill="#EDF4EA" stroke="#436E36" stroke-width="1.9" />
            <text x="568" y="298" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #2f5224">Fused Point Cloud</text>
            <text x="568" y="318" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; fill: #436e36">
              in base_link
            </text>
            <text x="568" y="336" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">Denoised · 10 Hz bounded</text>
          </g>

          <!-- ===== FAN-OUT & CONVERGENCE TO PARALLEL RANSAC BRANCHES ===== -->
          <!-- Rod Priors -> Rod Detection -->
          <g class="a-grp" data-grp="1 3">
            <path d="M 664 120 H 722" fill="none" stroke="#245B9E" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-blue)" />
            <circle r="3.4" fill="#245B9E" stroke="#fff" stroke-width="1" class="a-bead p5-r-rod" style="--dur: 1.4s; --del: 0s" />
          </g>
          <!-- Filtered Cloud -> Rod Detection (vertical T-junction matching PipeLine.png) -->
          <g class="a-grp" data-grp="2 3">
            <path
              d="M 664 308 H 696 V 138 H 722"
              fill="none"
              stroke="#436E36"
              stroke-width="2.1"
              class="flow-fast"
              marker-end="url(#ar-p5-good)"
            />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p5-bc-rod" style="--dur: 2s; --del: -0.3s" />
          </g>
          <!-- Filtered Cloud -> Plane Detection -->
          <g class="a-grp" data-grp="2 3">
            <path d="M 664 308 H 722" fill="none" stroke="#436E36" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p5-good)" />
            <circle r="3.4" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p5-bc-pln" style="--dur: 1.4s; --del: -0.6s" />
          </g>

          <!-- ===== COLUMN 4: PARALLEL GEOMETRIC BRANCHES ===== -->
          <!-- Upper Branch: ROI-Bounded 8-Rod RANSAC Line Fit -->
          <g class="a-grp" data-grp="3">
            <rect x="726" y="64" width="206" height="118" rx="12" fill="#FBF5E8" stroke="#A36510" stroke-width="2" class="a-gate-glow" />
            <path d="M 727 76 A 11 11 0 0 1 738 65 H 920 A 11 11 0 0 1 931 76 V 94 H 727 Z" fill="#F6E5C4" />
            <text x="829" y="84" text-anchor="middle" style="font-size: 11.6px; font-weight: 700; fill: #8a5208">
              Rods Detection in Bounding Box
            </text>
            <text x="829" y="116" text-anchor="middle" style="font-size: 11.2px; font-weight: 700; fill: #222320">
              8× RANSAC Line Models
            </text>
            <text x="829" y="136" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">Top-cluster avg → cap (x,y,z)</text>
            <text x="829" y="156" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #c04e2a">
              Tilt + Unsafe Alert Check
            </text>
          </g>

          <!-- Lower Branch: PCL RANSAC Plane Fit -->
          <g class="a-grp" data-grp="3">
            <rect x="726" y="246" width="206" height="118" rx="12" fill="#FFFFFF" stroke="#C04E2A" stroke-width="2" />
            <path d="M 727 258 A 11 11 0 0 1 738 247 H 920 A 11 11 0 0 1 931 258 V 276 H 727 Z" fill="#FAEBE5" />
            <text x="829" y="266" text-anchor="middle" style="font-size: 11.6px; font-weight: 700; fill: #a63d1c">
              Plane Detection using PCL
            </text>
            <text x="829" y="298" text-anchor="middle" style="font-size: 11.2px; font-weight: 700; fill: #222320">
              Ground Peel + Panel RANSAC
            </text>
            <text x="829" y="318" text-anchor="middle" style="font-size: 10.2px; fill: #4b4d47">5,743 inliers · centroid + RPY</text>
            <text x="829" y="338" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #a63d1c">
              (36.72°, −2.03°) verified
            </text>
          </g>

          <!-- ===== CONVERGENCE INTO CUSTOM ROS MESSAGE ===== -->
          <g class="a-grp" data-grp="3 4">
            <path
              d="M 932 122 H 958 V 214 H 978"
              fill="none"
              stroke="#A36510"
              stroke-width="2.2"
              class="flow-fast"
              marker-end="url(#ar-p5-warn)"
            />
            <circle r="3.4" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p5-rod-out" style="--dur: 1.7s; --del: 0s" />
            <path
              d="M 932 306 H 958 V 214 H 978"
              fill="none"
              stroke="#C04E2A"
              stroke-width="2.2"
              class="flow-fast"
              marker-end="url(#ar-p5-world)"
            />
            <circle r="3.4" fill="#C04E2A" stroke="#fff" stroke-width="1" class="a-bead p5-pln-out" style="--dur: 1.7s; --del: -0.5s" />
          </g>

          <!-- ===== COLUMN 5: PUBLISHING CUSTOM ROS MSG ===== -->
          <g class="a-grp" data-grp="4">
            <rect x="982" y="148" width="126" height="132" rx="12" fill="#436E36" />
            <text x="1045" y="182" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #ffffff">Custom ROS</text>
            <text x="1045" y="200" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #ffffff">Messages</text>
            <text x="1045" y="226" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; fill: #d6edd0">Panel.msg</text>
            <text x="1045" y="243" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; fill: #d6edd0">Rods.msg</text>
            <text x="1045" y="264" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #ffffff">
              10 Hz Live ✓
            </text>
          </g>
        </svg>
      </div>
    </div>

    <div class="fig-bar">
      <div class="fig-note" id="note-ind">
        <b>Full DAG:</b> Site YAML rod priors + driving-base GIS pose project 8 bounding boxes into <code>base_link</code>; fused dual-LiDAR clouds
        branch simultaneously into ROI-bounded 8-rod RANSAC line fits and PCL ground/panel plane fitting.
      </div>
      <div class="seg" role="group" aria-label="Industrial Pipeline Focus Steps" data-anim-ctl="ind">
        <button
          data-step="0"
          aria-pressed="true"
          data-note="<b>Full DAG:</b> Site YAML rod priors + driving-base GIS pose project 8 bounding boxes into <code>base_link</code>; fused dual-LiDAR clouds branch simultaneously into ROI-bounded 8-rod RANSAC line fits and PCL ground/panel plane fitting."
        >
          Full DAG
        </button>
        <button
          data-step="1"
          data-note="<b>1. GIS → base_link Priors:</b> Static YAML rack coordinates and live driving-group GIS pose merge to place 8 expected rod bounding boxes in <code>base_link</code>."
        >
          1. GIS Priors
        </button>
        <button
          data-step="2"
          data-note="<b>2. Dual-LiDAR Fusion:</b> Left and right calibrated LiDAR clouds merge into <code>base_link</code>, then pass StatisticalOutlier, PassThrough, and Voxel filters."
        >
          2. Dual-LiDAR
        </button>
        <button
          data-step="3"
          data-note="<b>3. Parallel RANSAC:</b> Top branch fits 8 vertical lines inside each ROI (with top-cap averaging &amp; tilt checks); bottom branch peels ground and fits the 5,743-inlier solar panel plane."
        >
          3. Parallel RANSAC
        </button>
        <button
          data-step="4"
          data-note="<b>4. Custom ROS Output:</b> Both geometric branches merge into <code>Panel.msg</code> and <code>Rods.msg</code> at 10 Hz for downstream robotic manipulator control."
        >
          4. 10 Hz Output
        </button>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 3. STAGE-BY-STAGE POINT-CLOUD WALKTHROUGH ==================== -->
<section class="section" id="stages">
  <div class="wrap-wide">
    <div class="sec-kicker">Intermediate Clouds</div>
    <h2 class="sec-title">Stage-by-Stage Partner-Site Point-Cloud Walkthrough</h2>
    <p class="lead">
      Actual intermediate point clouds recorded from the industrial partner's active installation-site ROS bag, tracing raw dual-LiDAR scans through
      PCL denoising and parallel geometric fitting.
    </p>

    <div class="grid-3" style="margin-top: 24px">
      <article class="photo-card">
        <div class="photo-frame ratio-4-3">
          <img src="{{ '/assets/img/industrial-perception/1_origin_scene.png' | relative_url }}" alt="Raw dual-LiDAR scene point cloud" />
          <span class="photo-badge t-body">1. Fused Raw Scene</span>
        </div>
        <div class="photo-meta">
          <h4>Dual-LiDAR Capture in base_link</h4>
          <p>Combining left and right LiDARs eliminates self-occlusion across both 4-post rows of the wide solar rack.</p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame ratio-4-3">
          <img src="{{ '/assets/img/industrial-perception/pc_filtered.png' | relative_url }}" alt="Denoised and downsampled point cloud" />
          <span class="photo-badge t-view">2. PCL Filtered</span>
        </div>
        <div class="photo-meta">
          <h4>Outlier Removal &amp; Downsampling</h4>
          <p>Statistical outlier, PassThrough, and voxel filters strip airborne dust and bound per-frame runtime to 10 Hz.</p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame ratio-4-3">
          <img src="{{ '/assets/img/industrial-perception/pc_panel.png' | relative_url }}" alt="RANSAC fitted solar panel surface highlighted in red" />
          <span class="photo-badge t-world">3a. Panel Plane (5,743 pts)</span>
        </div>
        <div class="photo-meta">
          <h4>RANSAC Solar Panel Extraction</h4>
          <p>After peeling the ground plane, planar RANSAC locks onto the tilted rack surface at (36.72°, −2.03°).</p>
        </div>
      </article>
    </div>

    <div class="grid-2" style="margin-top: 18px">
      <article class="photo-card">
        <div class="photo-frame ratio-16-10">
          <img src="{{ '/assets/img/industrial-perception/pc_rods.png' | relative_url }}" alt="Prior-guided 8 vertical support posts highlighted in magenta" />
          <span class="photo-badge t-warn">3b. ROI-Bounded 8 Support Rods</span>
        </div>
        <div class="photo-meta">
          <h4>4 Left + 4 Right RANSAC Line Models</h4>
          <p>GIS-projected bounding boxes isolate each support rod for line fitting, top-cap averaging, and inclination threshold checks.</p>
        </div>
      </article>

      <article class="photo-card">
        <div class="photo-frame ratio-16-10">
          <img src="{{ '/assets/img/industrial-perception/detected_pc.png' | relative_url }}" alt="Unified detected panel and support rods output" />
          <span class="photo-badge t-good">4. Unified 10 Hz Detection Output</span>
        </div>
        <div class="photo-meta">
          <h4>Complete Rack + Support Assembly State</h4>
          <p>Combined panel plane and 8-post pose vectors published as custom ROS topics for downstream robotic installation.</p>
        </div>
      </article>
    </div>

  </div>
</section>

<!-- ==================== 4. LIVE ROS MESSAGE FRAME INSPECTOR ==================== -->
<section class="section section-soft" id="inspector">
  <div class="wrap-wide">
    <div class="sec-kicker">Site Telemetry Verification</div>
    <h2 class="sec-title">Verified Partner-Site Frame Readout &amp; ROS Message Contract</h2>
    <p class="lead">
      Exact single-frame output captured from the partner installation-site ROS bag (Report Figure 8), alongside the custom message interfaces
      delivered to the manipulator control group.
    </p>

    <div class="code-inspector" style="margin-top: 24px">
      <div class="code-inspector-bar">
        <span>ROS Perception Stream · 10 Hz</span>
        <div class="code-tabs" role="group" aria-label="ROS Message Inspector Tabs" data-tabs-ctl="ind-msg">
          <button data-tab="frame" aria-pressed="true">Verified Site Frame</button>
          <button data-tab="schema">Custom .msg Schema</button>
          <button data-tab="design">Why RANSAC?</button>
        </div>
      </div>

      <div class="code-panel" data-tab-panel="ind-msg" data-tab-id="frame">

# Exact readout from partner site ROS bag (Report Fig. 8)

panel_inliers: 5743 points
panel_inclination: (roll = 36.7228°, pitch = -2.02521°)

# Left-side support rods (4/4 detected)

rod_L1: pos (-0.759, -1.362, -0.096) | tilt (-0.016, -0.007)
rod_L2: pos (-5.145, -1.702, -0.074) | tilt (-0.052, 0.002)
rod_L3: pos (-0.557, -3.708, -2.041) | tilt (-0.016, -0.007)
rod_L4: pos (-4.979, -4.029, -2.002) | tilt ( 0.181, 0.002)

# Right-side support rods (4/4 detected)

rod_R1: pos (-9.657, -1.916, -0.088) | tilt (-0.017, -0.009)
rod_R2: pos (-14.062,-2.158, -0.144) | tilt (-0.003, 0.002)
rod_R3: pos (-9.442, -4.335, -2.100) | tilt (-0.017, -0.009)
rod_R4: pos (-13.863,-4.550, -2.073) | tilt ( 0.058, 0.002)</div>

      <div class="code-panel" data-tab-panel="ind-msg" data-tab-id="schema" hidden>

# Panel.msg

geometry_msgs/Point center # 3D panel centroid in base_link
float64 roll # Panel tilt roll (deg)
float64 pitch # Panel tilt pitch (deg)
float64 yaw # Panel heading yaw (deg)

# Rod.msg (replicated × 8 in Rods.msg: 4 left + 4 right)

geometry_msgs/Point top_pos # Averaged top-cluster (x, y, z)
float64 roll # Rod inclination roll
float64 pitch # Rod inclination pitch
float64 avg_error # Mean line-fit residual
float64 max_error # Max outlier residual
bool unsafe_tilt_alert # Threshold flag for installer</div>

      <div class="code-panel" data-tab-panel="ind-msg" data-tab-id="design" hidden>

# Engineering Rationale: Prior-Guided RANSAC vs. Learned 3D Detectors

1. High geometric regularity:
   Solar panels are planar and posts are linear rods with known
   CAD spacing encoded directly in site YAML maps.
2. Scarce labeled site data:
   Zero 3D bounding-box annotation required across new rack layouts.
3. Deterministic 10 Hz CPU latency:
Bounded execution time on onboard industrial PCs without GPU
thermal overhead in outdoor desert conditions.</div>
</div>
  </div>
</section>

<!-- ==================== 5. OPERATING ENVELOPE & LIMITS ==================== -->
<section class="section" id="results">
  <div class="wrap-wide">
    <div class="sec-kicker">Envelope &amp; Limits</div>
    <h2 class="sec-title">Measured Output &amp; Current Boundaries</h2>
    <p class="lead">Validated end-to-end on real dual-LiDAR ROS bags recorded at an active installation site provided by our industrial partner.</p>

    <div class="kpi-strip">
      <div class="kpi-tile" style="border-left: 3px solid var(--c-good)">
        <div class="v t-good">10 Hz</div>
        <div class="d">End-to-end dual-LiDAR fusion, RANSAC fitting, and custom ROS publishing</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-body)">
        <div class="v t-body">1 Panel + 8 Posts</div>
        <div class="d">Full rack + all 8 vertical posts (4 left, 4 right) resolved in the evaluation frame</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-warn)">
        <div class="v t-warn">5,743 Inliers</div>
        <div class="d">Clean plane fit yielding (36.72°, −2.03°) panel inclination with tilt-alert checks</div>
      </div>
    </div>

    <div class="tech-chips">
      <span class="tech-chip">ROS</span>
      <span class="tech-chip">C++</span>
      <span class="tech-chip">PCL</span>
      <span class="tech-chip">RANSAC Plane &amp; Line</span>
      <span class="tech-chip">Eigen</span>
      <span class="tech-chip">Dual-LiDAR Calibration</span>
      <span class="tech-chip">GIS Priors</span>
      <span class="tech-chip">RViz</span>
    </div>

    <div class="card" style="margin-top: 26px; border-left: 3.5px solid var(--c-warn)">
      <div class="card-kicker t-warn">Current Boundaries</div>
      <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 9px; font-size: 0.93rem; color: var(--ink-2)">
        <li>
          <strong>Ground-truth RMSE benchmarking:</strong> Current validation covers partner site ROS bags and representative frames; systematic
          multi-site precision/recall and pose RMSE distributions remain to be measured.
        </li>
        <li>
          <strong>Prior &amp; regularity dependence:</strong> ROI-bounded RANSAC assumes accurate GIS-to-<code>base_link</code> pose alignment and
          regular rack geometry; severe occlusion or bent posts outside the bounding box degrade consensus.
        </li>
        <li>
          <strong>Perception-only deliverable:</strong> This work covers the 10 Hz perception front-end; closed-loop servoing with the installation
          manipulator belongs to the downstream control group.
        </li>
      </ul>
    </div>

  </div>
</section>

<!-- ==================== 6. RESOURCES ==================== -->
<section class="section section-soft" id="resources">
  <div class="wrap">
    <div class="sec-kicker">Technical Report &amp; Team</div>
    <h2 class="sec-title">Report &amp; Contributors</h2>
    <p class="lead" style="font-size: 0.96rem">
      Joint engineering project by Dong Lingzheng and Jiajie Zhang at ShanghaiTech University.
    </p>

    <div class="resource-grid">
      <a class="resource-card" href="{{ '/files/industrial_perception_report.pdf' | relative_url }}" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Technical Report · PDF</span>
        <span class="r-name">Real-time Object Detection From LiDAR Point Clouds</span>
        <span class="r-desc">Dual-LiDAR fusion pipeline, custom ROS message specs &amp; site results</span>
      </a>
    </div>

  </div>
</section>
