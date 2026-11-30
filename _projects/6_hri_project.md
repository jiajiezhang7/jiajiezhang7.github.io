---
layout: project-editorial
title: "HRI Voice Interaction Robot"
title_sub: "360° Panoramic Perception, Servo Gaze & Proactive Dialogue on ROS 2"
description: "ROS 2 Iron elevator HRI: 360° face-angle perception, bilingual ASR/TTS, LLM intent, servo gaze."
img: assets/img/hri_project/hri-robot.png
importance: 7
category: research
domain_tag: "Human-Robot Interaction · ROS 2"
year_label: "2025"
related_publications: false
lab_line: "MARS Lab · ShanghaiTech"
footer_label: "HRI Voice Interaction Robot"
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
meta_note: "†Lead Developer · *Advisor · ROS 2 Iron · Bilingual Chinese/English Elevator Service Robot"
cta_links:
  - label: "GitHub Code"
    url: "https://github.com/jiajiezhang7/HRI-Campus"
    icon: "github"
    style: "primary"
  - label: "ROS 2 Interaction Graph"
    url: "#architecture"
    icon: "external"
    style: "ghost"
  - label: "360° Gaze Explorer"
    url: "#radar"
    icon: "paper"
    style: "ghost"
toc_items:
  - id: "overview"
    label: "Overview"
  - id: "architecture"
    label: "ROS 2 Interaction Graph"
  - id: "radar"
    label: "360° Gaze Explorer"
  - id: "results"
    label: "Envelope & Limits"
  - id: "resources"
    label: "Code & Team"
_styles: |
  .p6-u-vis { offset-path: path("M 66 178 V 86 H 178"); }
  .p6-v1-v2 { offset-path: path("M 294 86 H 322"); }
  .p6-v2-v3 { offset-path: path("M 458 86 H 486"); }
  .p6-v3-m1 { offset-path: path("M 606 86 H 666"); }
  .p6-v3-co1 { offset-path: path("M 532 120 V 184"); }
  .p6-co1-v3 { offset-path: path("M 560 184 V 120"); }
  .p6-co1-co2 { offset-path: path("M 600 228 H 632"); }
  .p6-co2-vs3 { offset-path: path("M 696 264 V 342"); }
  .p6-u-vs1 { offset-path: path("M 66 294 V 378 H 178"); }
  .p6-vs1-vs2 { offset-path: path("M 316 378 H 348"); }
  .p6-vs2-vs3 { offset-path: path("M 508 378 H 540"); }
  .p6-vs3-vs4 { offset-path: path("M 714 378 H 746"); }
  .p6-vs4-vs5 { offset-path: path("M 910 378 H 946"); }
  .p6-vs5-u { offset-path: path("M 1022 414 V 448 H 42 V 294"); }
  .p6-vs5-an { offset-path: path("M 1044 342 V 264"); }
  .p6-vs4-an { offset-path: path("M 886 342 V 314 H 1004 V 264"); }
  .p6-vs5-co3 { offset-path: path("M 974 342 V 296 H 852 V 274"); }
  .p6-co3-pos { offset-path: path("M 852 182 V 66 H 896"); }
  .p6-co3-neg { offset-path: path("M 852 182 V 114 H 896"); }
  .p6-co4-v3 { offset-path: path("M 1000 132 V 150 H 578 V 120"); }
  #hri-servo-arm { transition: transform 0.55s var(--ease); }
  .hri-state-pill {
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid var(--line);
    background: var(--surface);
    font-size: 0.83rem;
    color: var(--ink-2);
    transition: border-color 0.25s, background 0.25s, color 0.25s;
  }
  .hri-state-pill.is-lit {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 600;
  }
---

<!-- ==================== 1. HEADER, HERO VIDEO & OVERVIEW ==================== -->
<section class="section paper-header-band" id="overview">
  <div class="wrap-wide">
    {% include project_meta.liquid %}

    <div class="hero-video-stage">
      <div class="hero-video-frame is-contain">
        <video
          id="hri-hero-video"
          autoplay
          muted
          loop
          playsinline
          controls
          preload="metadata"
          poster="{{ '/assets/img/project_posters/hri_poster.jpg' | relative_url }}"
          aria-label="Proactive voice dialogue robot with 360-degree perception and servo gaze tracking"
          data-smart-play
        >
          <source src="{{ '/assets/video/web/hri_web.mp4' | relative_url }}" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <span class="hero-pill hero-pill-l">ROS 2 Iron · 360° Gaze</span>
        <span class="hero-pill hero-pill-r">Unmute for Dialogue</span>
      </div>
      <div class="hero-caption">
        <span><strong>Live HRI demo:</strong> Omnidirectional user detection, automatic servo gaze rotation, and proactive bilingual dialogue.</span>
        <span class="num" style="font-family: var(--font-mono); font-size: 0.78rem">End-to-End &lt; 3 s</span>
      </div>
    </div>

    <div class="abstract-box">
      <div class="abstract-label">Overview &amp; Interaction Design</div>
      <p>
        Service robots in public elevator lobbies cannot sit idle waiting for wake words: they must spot passers-by who orient toward them across
        360°, rotate naturally into eye contact, initiate a brief greeting, and carry out responsive bilingual conversation. We built a modular
        <strong>ROS 2 Iron</strong> HRI stack pairing <strong>360° fisheye panoramic perception</strong>, dual-stage
        <code>YOLOv8 + MTCNN</code> facing-angle estimation (<code>0–360°</code>), closed-loop servo gaze, bilingual ASR/TTS, and LLM intent
        analysis.
      </p>
      <p>
        Architecturally, we keep the <strong>local real-time vision-and-gaze reflex</strong> completely decoupled from
        <strong>swappable cloud voice providers</strong> (Baidu / StepFun ASR &amp; TTS, Volcano Engine LLM) behind standard ROS 2 topics and
        services—keeping eye-contact tracking responsive while completing full spoken turns in <strong>under 3 seconds</strong>.
      </p>
      <div class="abstract-meta-strip">
        <span><b>Local Reflex:</b> 360° Fisheye → Equirectangular Split → YOLOv8 + MTCNN → <code>/face_angle</code> → Servo Gaze</span>
        <span><b>Cloud Dialogue:</b> Audio VAD · Baidu / StepFun ASR &amp; TTS · Volcano Engine LLM · Synchronized Face Display</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 2. AUTHENTIC HUMAN-IN-THE-LOOP ROS 2 GRAPH ==================== -->
<section class="section section-soft" id="architecture">
  <div class="wrap-wide">
    <div class="sec-kicker">ROS 2 Iron System Graph</div>
    <h2 class="sec-title">Human-in-the-Loop Vision Reflex, Proactive Coordinator &amp; Cloud Voice</h2>
    <p class="lead">
      The living graph below mirrors our actual multi-modal ROS 2 topology: the human user drives both panoramic vision and VAD audio;
      <code>/face_angle</code> branches simultaneously to servo rotation and the proactive coordinator; and spoken turns loop back through
      emotion/intent branching to either finish the task or resume 360° search.
    </p>

    <!-- AUTHENTIC HUMAN-IN-THE-LOOP ROS 2 GRAPH (ELEVATING hri_system_pipeline_simple.mmd) -->
    <div class="anim-stage" id="stage-hri" data-anim-fig="hri" style="margin-top: 26px">
      <div class="anim-canvas">
        <svg
          class="anim-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1120 468"
          role="img"
          aria-label="Human-in-the-loop ROS 2 HRI graph: Human User interacting with 360-degree Vision (Camera, YOLOv8+MTCNN, Angle Calc), Servo Motion, Proactive Coordinator (Face Detected, Trigger Question, Emotion/Intent, Task Complete or Continue Search), Cloud Voice Stack (Audio+VAD, ASR, Volcano Engine LLM, TTS, Playback), and Display Animation"
        >
          <defs>
            <marker id="ar-p6-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#245B9E" />
            </marker>
            <marker id="ar-p6-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#436E36" />
            </marker>
            <marker id="ar-p6-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#A36510" />
            </marker>
            <marker id="ar-p6-view" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#70589C" />
            </marker>
            <marker id="ar-p6-world" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M0 1 L9 5 L0 9z" fill="#C04E2A" />
            </marker>
          </defs>

          <!-- ===== LEFT ANCHOR: HUMAN USER ===== -->
          <g class="a-grp" data-grp="1 3">
            <rect x="12" y="178" width="108" height="116" rx="14" fill="#FAEBE5" stroke="#C04E2A" stroke-width="2.1" />
            <circle cx="66" cy="212" r="14" fill="#C04E2A" />
            <path d="M 44 248 C 44 234, 88 234, 88 248" fill="#C04E2A" />
            <text x="66" y="271" text-anchor="middle" style="font-size: 12px; font-weight: 700; fill: #a63d1c">Human User</text>
            <text x="66" y="286" text-anchor="middle" style="font-size: 9.4px; fill: #4b4d47">Elevator Lobby</text>

            <!-- User -> Vision (Faces) -->
            <path
              d="M 66 178 V 86 H 174"
              fill="none"
              stroke="#C04E2A"
              stroke-width="2"
              stroke-dasharray="5 3"
              marker-end="url(#ar-p6-world)"
            />
            <circle r="3.2" fill="#C04E2A" class="a-bead p6-u-vis" style="--dur: 2s; --del: 0s" />
            <rect x="78" y="75" width="76" height="18" rx="6" fill="#FFFFFF" />
            <text x="116" y="87" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; font-weight: 700; fill: #a63d1c">
              Faces Cam
            </text>

            <!-- User -> Voice (Speaks) -->
            <path
              d="M 66 294 V 378 H 174"
              fill="none"
              stroke="#C04E2A"
              stroke-width="2"
              stroke-dasharray="5 3"
              marker-end="url(#ar-p6-world)"
            />
            <circle r="3.2" fill="#C04E2A" class="a-bead p6-u-vs1" style="--dur: 2s; --del: -0.6s" />
            <rect x="82" y="367" width="66" height="18" rx="6" fill="#FFFFFF" />
            <text x="115" y="379" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; font-weight: 700; fill: #a63d1c">
              Speaks
            </text>
          </g>

          <!-- ===== TIER 1: LOCAL VISION SYSTEM & SERVO MOTION ===== -->
          <rect x="166" y="18" width="452" height="116" rx="12" fill="#F3F7FC" stroke="#B8CEE8" stroke-width="1.4" stroke-dasharray="5 3" />
          <text x="180" y="36" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #1f4b8e">
            LOCAL VISION SYSTEM (360° REAL-TIME)
          </text>

          <g class="a-grp" data-grp="1">
            <rect x="178" y="48" width="116" height="72" rx="9" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.7" />
            <text x="236" y="76" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #1f4b8e">360° Fisheye</text>
            <text x="236" y="94" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">Equirectangular</text>
            <text x="236" y="109" text-anchor="middle" style="font-size: 9.5px; fill: #70726a">multi-view split</text>

            <path d="M 294 86 H 318" fill="none" stroke="#245B9E" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p6-v1-v2" style="--dur: 1.2s; --del: 0s" />

            <rect x="322" y="48" width="136" height="72" rx="9" fill="#FFFFFF" stroke="#245B9E" stroke-width="1.7" />
            <text x="390" y="76" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #1f4b8e">Face Detection</text>
            <text x="390" y="95" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #222320">
              YOLOv8 + MTCNN
            </text>
            <text x="390" y="110" text-anchor="middle" style="font-size: 9.5px; fill: #70726a">Closest facing user</text>

            <path d="M 458 86 H 482" fill="none" stroke="#245B9E" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p6-v2-v3" style="--dur: 1.2s; --del: -0.3s" />

            <rect x="486" y="48" width="120" height="72" rx="9" fill="#EAF1FA" stroke="#245B9E" stroke-width="1.9" />
            <text x="546" y="76" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #1f4b8e">Angle Calc</text>
            <text x="546" y="95" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10px; font-weight: 700; fill: #245b9e">
              /face_angle
            </text>
            <text x="546" y="110" text-anchor="middle" style="font-size: 9.5px; fill: #4b4d47">0–360° bearing</text>

            <!-- V3 -> Motion Servo -->
            <path d="M 606 86 H 662" fill="none" stroke="#70589C" stroke-width="2.2" class="flow-fast" marker-end="url(#ar-p6-view)" />
            <circle r="3.4" fill="#70589C" stroke="#fff" stroke-width="1" class="a-bead p6-v3-m1" style="--dur: 1.3s; --del: -0.2s" />

            <rect x="666" y="48" width="156" height="72" rx="10" fill="#F1EDF8" stroke="#70589C" stroke-width="1.9" />
            <text x="744" y="76" text-anchor="middle" style="font-size: 11.6px; font-weight: 700; fill: #5a4284">Servo Gaze Control</text>
            <text x="744" y="95" text-anchor="middle" style="font-size: 10px; fill: #4b4d47">Auto eye-contact lock</text>
            <text x="744" y="110" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.4px; fill: #70589C">Local reflex loop</text>
          </g>

          <!-- ===== TOP RIGHT: COORDINATOR OUTCOMES (POSITIVE / NEGATIVE) ===== -->
          <g class="a-grp" data-grp="2">
            <rect x="896" y="44" width="206" height="40" rx="8" fill="#EDF4EA" stroke="#436E36" stroke-width="1.7" />
            <text x="999" y="68" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.6px; font-weight: 700; fill: #2f5224">
              Positive → Task Complete ✓
            </text>

            <rect x="896" y="94" width="206" height="38" rx="8" fill="#FAEBE5" stroke="#C04E2A" stroke-width="1.7" />
            <text x="999" y="117" text-anchor="middle" style="font-family: var(--font-mono); font-size: 10.6px; font-weight: 700; fill: #a63d1c">
              Negative → Continue Search
            </text>

            <!-- Continue Search loops back to Vision Angle Calc -->
            <path
              d="M 1000 132 V 150 H 578 V 124"
              fill="none"
              stroke="#C04E2A"
              stroke-width="1.8"
              stroke-dasharray="5 3"
              marker-end="url(#ar-p6-world)"
            />
            <circle r="3" fill="#C04E2A" class="a-bead p6-co4-v3" style="--dur: 2.6s; --del: -0.5s" />
            <rect x="748" y="140" width="106" height="18" rx="5" fill="#FFFFFF" />
            <text x="801" y="152" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.2px; font-weight: 700; fill: #a63d1c">
              Re-scan 360°
            </text>
          </g>

          <!-- ===== TIER 2: PROACTIVE COORDINATOR & SYNCHRONIZED DISPLAY ===== -->
          <rect x="478" y="166" width="442" height="122" rx="12" fill="#FCF8EE" stroke="#E0C89B" stroke-width="1.5" stroke-dasharray="5 3" />
          <text x="492" y="281" style="font-family: var(--font-mono); font-size: 9.4px; font-weight: 700; fill: #8a5208">
            PROACTIVE COORDINATOR
          </text>

          <g class="a-grp" data-grp="1 2">
            <!-- V3 -> CO1 -->
            <path d="M 532 120 V 180" fill="none" stroke="#245B9E" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-blue)" />
            <circle r="3" fill="#245B9E" class="a-bead p6-v3-co1" style="--dur: 1.3s; --del: 0s" />
            <!-- CO1 (No) -> V3 -->
            <path d="M 560 184 V 124" fill="none" stroke="#A36510" stroke-width="1.8" class="flow-slow" marker-end="url(#ar-p6-warn)" />
            <circle r="2.8" fill="#A36510" class="a-bead p6-co1-v3" style="--dur: 1.6s; --del: -0.6s" />
            <text x="568" y="160" style="font-family: var(--font-mono); font-size: 9.4px; font-weight: 700; fill: #8a5208">No</text>
          </g>

          <g class="a-grp" data-grp="2">
            <!-- Diamond CO1: Face Detected? -->
            <polygon
              points="546,184 600,228 546,272 492,228"
              fill="#FBF3E2"
              stroke="#A36510"
              stroke-width="2"
              class="a-gate-glow"
            />
            <text x="546" y="224" text-anchor="middle" style="font-size: 10.6px; font-weight: 700; fill: #8a5208">Face</text>
            <text x="546" y="239" text-anchor="middle" style="font-size: 10.6px; font-weight: 700; fill: #8a5208">Detected?</text>

            <!-- Yes -> CO2 -->
            <path d="M 600 228 H 628" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-good)" />
            <circle r="3" fill="#436E36" class="a-bead p6-co1-co2" style="--dur: 1.2s; --del: -0.2s" />
            <text x="614" y="218" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.4px; font-weight: 700; fill: #2f5224">
              Yes
            </text>

            <!-- CO2: Trigger Question -->
            <rect x="632" y="192" width="128" height="72" rx="9" fill="#FFFFFF" stroke="#A36510" stroke-width="1.8" />
            <text x="696" y="221" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #8a5208">Trigger Question</text>
            <text x="696" y="241" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">Proactive greeting</text>
            <text x="696" y="256" text-anchor="middle" style="font-size: 9.4px; fill: #70726a">(no wake word)</text>

            <!-- Diamond CO3: Emotion / Intent Analysis -->
            <polygon
              points="852,184 908,228 852,272 796,228"
              fill="#FBF3E2"
              stroke="#A36510"
              stroke-width="2"
            />
            <text x="852" y="224" text-anchor="middle" style="font-size: 10.4px; font-weight: 700; fill: #8a5208">Emotion /</text>
            <text x="852" y="239" text-anchor="middle" style="font-size: 10.4px; font-weight: 700; fill: #8a5208">Intent?</text>

            <!-- CO3 -> Positive / Negative -->
            <path d="M 852 184 V 66 H 892" fill="none" stroke="#436E36" stroke-width="1.9" class="flow-fast" marker-end="url(#ar-p6-good)" />
            <circle r="3" fill="#436E36" class="a-bead p6-co3-pos" style="--dur: 1.8s; --del: 0s" />
            <path d="M 852 184 V 114 H 892" fill="none" stroke="#C04E2A" stroke-width="1.9" class="flow-slow" marker-end="url(#ar-p6-world)" />
            <circle r="3" fill="#C04E2A" class="a-bead p6-co3-neg" style="--dur: 1.8s; --del: -0.7s" />
          </g>

          <!-- CO2 -> VS3 (LLM) -->
          <g class="a-grp" data-grp="2 3">
            <path d="M 696 264 V 338" fill="none" stroke="#A36510" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p6-warn)" />
            <circle r="3.3" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p6-co2-vs3" style="--dur: 1.4s; --del: -0.1s" />
            <text x="688" y="308" text-anchor="end" style="font-family: var(--font-mono); font-size: 9.5px; font-weight: 700; fill: #8a5208">
              Prompt
            </text>
          </g>

          <!-- Display Animation Node (Synchronized to TTS + Playback) -->
          <g class="a-grp" data-grp="4">
            <rect x="944" y="188" width="160" height="76" rx="10" fill="#EDF4EA" stroke="#436E36" stroke-width="1.9" />
            <text x="1024" y="216" text-anchor="middle" style="font-size: 11.6px; font-weight: 700; fill: #2f5224">Display Animation</text>
            <text x="1024" y="235" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.4px; fill: #436e36">
              robot_animation_display
            </text>
            <text x="1024" y="252" text-anchor="middle" style="font-size: 9.4px; fill: #4b4d47">Synced face expressions</text>
          </g>

          <!-- ===== TIER 3: SWAPPABLE CLOUD VOICE PIPELINE ===== -->
          <rect x="166" y="326" width="942" height="100" rx="12" fill="#F8F5FC" stroke="#D2C5EB" stroke-width="1.4" stroke-dasharray="5 3" />
          <text x="180" y="341" style="font-family: var(--font-mono); font-size: 9.6px; font-weight: 700; fill: #5a4284">
            SWAPPABLE VOICE INTERACTION PIPELINE (BILINGUAL CN / EN · &lt; 3 s TURN)
          </text>

          <g class="a-grp" data-grp="3">
            <!-- VS1: Audio + VAD -->
            <rect x="178" y="348" width="138" height="66" rx="9" fill="#FFFFFF" stroke="#70589C" stroke-width="1.7" />
            <text x="247" y="374" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">Audio + VAD</text>
            <text x="247" y="394" text-anchor="middle" style="font-size: 9.8px; fill: #70726a">Capture &amp; filter</text>

            <path d="M 316 378 H 344" fill="none" stroke="#70589C" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-view)" />
            <circle r="3" fill="#70589C" class="a-bead p6-vs1-vs2" style="--dur: 1.2s; --del: 0s" />

            <!-- VS2: ASR -->
            <rect x="348" y="348" width="160" height="66" rx="9" fill="#FFFFFF" stroke="#70589C" stroke-width="1.7" />
            <text x="428" y="374" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">Speech Recognition</text>
            <text x="428" y="394" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #5a4284">
              Baidu / StepFun ASR
            </text>

            <path d="M 508 378 H 536" fill="none" stroke="#70589C" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-view)" />
            <circle r="3" fill="#70589C" class="a-bead p6-vs2-vs3" style="--dur: 1.2s; --del: -0.3s" />

            <!-- VS3: Volcano Engine LLM -->
            <rect x="540" y="348" width="174" height="66" rx="9" fill="#F1EDF8" stroke="#70589C" stroke-width="1.9" />
            <text x="627" y="374" text-anchor="middle" style="font-size: 11.6px; font-weight: 700; fill: #5a4284">Volcano Engine LLM</text>
            <text x="627" y="394" text-anchor="middle" style="font-size: 9.8px; fill: #4b4d47">Intent &amp; bilingual reply</text>

            <path d="M 714 378 H 742" fill="none" stroke="#70589C" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-view)" />
            <circle r="3" fill="#70589C" class="a-bead p6-vs3-vs4" style="--dur: 1.2s; --del: -0.6s" />

            <!-- VS4: TTS -->
            <rect x="746" y="348" width="164" height="66" rx="9" fill="#FFFFFF" stroke="#70589C" stroke-width="1.7" />
            <text x="828" y="374" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #222320">Speech Synthesis</text>
            <text x="828" y="394" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; fill: #5a4284">
              Baidu / StepFun TTS
            </text>

            <path d="M 910 378 H 942" fill="none" stroke="#436E36" stroke-width="2.1" class="flow-fast" marker-end="url(#ar-p6-good)" />
            <circle r="3.2" fill="#436E36" class="a-bead p6-vs4-vs5" style="--dur: 1.2s; --del: -0.9s" />

            <!-- VS5: Audio Playback -->
            <rect x="946" y="348" width="150" height="66" rx="9" fill="#EDF4EA" stroke="#436E36" stroke-width="1.9" />
            <text x="1021" y="374" text-anchor="middle" style="font-size: 11.4px; font-weight: 700; fill: #2f5224">Audio Playback</text>
            <text x="1021" y="394" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.6px; fill: #436e36">
              audio_play node
            </text>
          </g>

          <!-- ===== DISPLAY SYNC & COORDINATOR FEEDBACK ===== -->
          <g class="a-grp" data-grp="3 4">
            <!-- VS5 -> Display -->
            <path d="M 1044 348 V 268" fill="none" stroke="#436E36" stroke-width="2" class="flow-fast" marker-end="url(#ar-p6-good)" />
            <circle r="3" fill="#436E36" class="a-bead p6-vs5-an" style="--dur: 1.4s; --del: 0s" />
            <!-- VS4 -> Display (/audio_generated) -->
            <path
              d="M 886 348 V 314 H 1004 V 268"
              fill="none"
              stroke="#436E36"
              stroke-width="1.7"
              stroke-dasharray="4 3"
              marker-end="url(#ar-p6-good)"
            />
            <circle r="2.8" fill="#436E36" class="a-bead p6-vs4-an" style="--dur: 1.9s; --del: -0.5s" />
          </g>

          <!-- VS5 -> Coordinator CO3 (Emotion / Intent check) -->
          <g class="a-grp" data-grp="2 3">
            <path
              d="M 974 348 V 296 H 852 V 276"
              fill="none"
              stroke="#A36510"
              stroke-width="2"
              class="flow-fast"
              marker-end="url(#ar-p6-warn)"
            />
            <circle r="3.2" fill="#A36510" stroke="#fff" stroke-width="1" class="a-bead p6-vs5-co3" style="--dur: 1.9s; --del: -0.3s" />
          </g>

          <!-- VS5 -> Human User (Robot Speaks bottom loop) -->
          <g class="a-grp" data-grp="3 4">
            <path
              d="M 1022 414 V 448 H 42 V 298"
              fill="none"
              stroke="#436E36"
              stroke-width="2.1"
              stroke-dasharray="6 4"
              marker-end="url(#ar-p6-good)"
            />
            <circle r="3.5" fill="#436E36" stroke="#fff" stroke-width="1" class="a-bead p6-vs5-u" style="--dur: 3.4s; --del: 0s" />
            <rect x="466" y="438" width="168" height="20" rx="6" fill="#FFFFFF" />
            <text x="550" y="451" text-anchor="middle" style="font-family: var(--font-mono); font-size: 9.8px; font-weight: 700; fill: #2f5224">
              Robot Speaks → User
            </text>
          </g>
        </svg>
      </div>
    </div>

    <div class="fig-bar">
      <div class="fig-note" id="note-hri">
        <b>Full Loop:</b> Human faces &amp; speech drive parallel local 360° vision/servo tracking and swappable cloud voice synthesis, orchestrated by
        the proactive coordinator's face-detection and emotion/intent gates.
      </div>
      <div class="seg" role="group" aria-label="HRI System Graph Stages" data-anim-ctl="hri">
        <button
          data-step="0"
          aria-pressed="true"
          data-note="<b>Full Loop:</b> Human faces &amp; speech drive parallel local 360° vision/servo tracking and swappable cloud voice synthesis, orchestrated by the proactive coordinator's face-detection and emotion/intent gates."
        >
          Full Loop
        </button>
        <button
          data-step="1"
          data-note="<b>1. Local 360° &amp; Servo:</b> Equirectangular fisheye splitting + YOLOv8 &amp; MTCNN compute <code>/face_angle</code>, rotating the servo head locally into eye contact with zero cloud delay."
        >
          1. Vision &amp; Servo
        </button>
        <button
          data-step="2"
          data-note="<b>2. Coordinator Gates:</b> Detects facing users to trigger opening greetings without wake words, then evaluates reply sentiment/intent to either complete the task or resume 360° search."
        >
          2. Coordinator
        </button>
        <button
          data-step="3"
          data-note="<b>3. Cloud Voice Stack:</b> VAD-filtered speech runs through swappable Baidu/StepFun ASR, Volcano Engine LLM, and TTS playback back to the user in under 3 seconds."
        >
          3. Voice Stack
        </button>
        <button
          data-step="4"
          data-note="<b>4. Display Sync:</b> <code>robot_animation_display</code> subscribes to TTS generation and playback completion so on-screen face animations track spoken turns."
        >
          4. Display Sync
        </button>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 3. INTERACTIVE 360° GAZE RADAR EXPLORER ==================== -->
<section class="section" id="radar">
  <div class="wrap-wide">
    <div class="sec-kicker">Interactive Behavior Explorer</div>
    <h2 class="sec-title">360° Facing-Angle Selection &amp; Proactive State Transitions</h2>
    <p class="lead">
      Select any surrounding passenger direction below to simulate <code>/face_angle</code> publication, servo head rotation, and the resulting
      proactive coordinator branch.
    </p>

    <div class="sim-stage" id="hri-radar-stage" style="margin-top: 24px">
      <span class="sim-tag" id="hri-topic-readout">/face_angle → 45.0°</span>
      <div class="sim-bar">
        <span style="font-size: 0.84rem; font-weight: 600; color: var(--ink-2)">Simulate user orientation:</span>
        <div class="seg" role="group" aria-label="Simulate 360-degree user sectors">
          <button
            type="button"
            aria-pressed="true"
            data-hri-angle="45"
            data-hri-label="Front-Right Passenger"
            data-hri-intent="Positive · Floor Help"
            data-hri-phase="assist"
          >
            45° Front-Right
          </button>
          <button
            type="button"
            data-hri-angle="155"
            data-hri-label="Rear-Right Bystander"
            data-hri-intent="Negative · Declines"
            data-hri-phase="rescan"
          >
            155° Rear-Right
          </button>
          <button
            type="button"
            data-hri-angle="235"
            data-hri-label="Rear-Left Approach"
            data-hri-intent="Positive · Directions"
            data-hri-phase="assist"
          >
            235° Rear-Left
          </button>
          <button
            type="button"
            data-hri-angle="315"
            data-hri-label="Front-Left Visitor"
            data-hri-intent="Positive · Bilingual Query"
            data-hri-phase="assist"
          >
            315° Front-Left
          </button>
        </div>
      </div>

      <div class="sim-output">
        <div style="display: flex; justify-content: center">
          <svg
            viewBox="0 0 300 300"
            style="width: 260px; max-width: 100%"
            role="img"
            aria-label="360-degree panoramic radar showing robot servo gaze orientation"
          >
            <circle cx="150" cy="150" r="118" fill="#FAF8F4" stroke="#D5D0C6" stroke-width="1.3" />
            <circle cx="150" cy="150" r="78" fill="none" stroke="#E5E2D9" stroke-width="1" stroke-dasharray="4 4" />
            <circle cx="150" cy="150" r="38" fill="none" stroke="#E5E2D9" stroke-width="1" />
            <line x1="150" y1="24" x2="150" y2="276" stroke="#E5E2D9" stroke-width="1" />
            <line x1="24" y1="150" x2="276" y2="150" stroke="#E5E2D9" stroke-width="1" />

            <text x="150" y="18" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; fill: #70726a">0° Front</text>
            <text x="284" y="154" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; fill: #70726a">90°</text>
            <text x="150" y="294" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; fill: #70726a">180° Rear</text>
            <text x="16" y="154" text-anchor="middle" style="font-family: var(--font-mono); font-size: 11px; fill: #70726a">270°</text>

            <g id="hri-servo-arm" transform="rotate(45 150 150)">
              <path d="M 150 150 L 122 50 A 104 104 0 0 1 178 50 Z" fill="rgba(31, 75, 142, 0.16)" stroke="#1F4B8E" stroke-width="1.2" />
              <line x1="150" y1="150" x2="150" y2="44" stroke="#1F4B8E" stroke-width="3" stroke-linecap="round" />
              <circle cx="150" cy="44" r="6" fill="#436E36" stroke="#ffffff" stroke-width="2" />
            </g>

            <circle cx="150" cy="150" r="24" fill="#1F4B8E" stroke="#ffffff" stroke-width="2.5" />
            <text
              id="hri-angle-readout"
              x="150"
              y="155"
              text-anchor="middle"
              style="font-family: var(--font-mono); font-size: 12px; font-weight: 700; fill: #ffffff"
            >
              45°
            </text>
          </svg>
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px">
          <p id="hri-state-desc" style="font-size: 0.9rem; color: var(--ink-2)">
            <b>Front-Right Passenger (45°):</b> Servo locks gaze → proactive prompt → ASR/LLM intent.
          </p>
          <div class="hri-state-pill is-lit" data-hri-state="always">1. YOLOv8 + MTCNN detects facing user → publishes <code>/face_angle</code></div>
          <div class="hri-state-pill is-lit" data-hri-state="always">2. Servo rotates to target → proactive bilingual greeting + display animation</div>
          <div class="hri-state-pill is-lit" data-hri-state="assist">3a. Positive intent → complete assistance dialogue &amp; confirm task</div>
          <div class="hri-state-pill" data-hri-state="rescan">3b. Negative intent → gracefully close &amp; resume 360° target search</div>
        </div>
      </div>
    </div>

  </div>
</section>

<!-- ==================== 4. ENVELOPE & LIMITS ==================== -->
<section class="section section-soft" id="results">
  <div class="wrap-wide">
    <div class="sec-kicker">Test Envelope &amp; Limits</div>
    <h2 class="sec-title">Measured Performance &amp; Deployment Constraints</h2>
    <p class="lead">Measured across indoor lab and elevator-lobby test interactions with bilingual Chinese and English speakers.</p>

    <div class="kpi-strip">
      <div class="kpi-tile" style="border-left: 3px solid var(--c-good)">
        <div class="v t-good">&lt; 3 s</div>
        <div class="d">End-to-end turn latency from face detection to TTS playback completion</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-body)">
        <div class="v t-body">&gt; 95%</div>
        <div class="d">Facing-person detection accuracy across 360° panoramic split views</div>
      </div>
      <div class="kpi-tile" style="border-left: 3px solid var(--c-view)">
        <div class="v t-view">&gt; 90%</div>
        <div class="d">Practical bilingual (CN/EN) ASR recognition with VAD segmentation</div>
      </div>
    </div>

    <div class="tech-chips">
      <span class="tech-chip">ROS 2 Iron</span>
      <span class="tech-chip">360° Fisheye Equirectangular</span>
      <span class="tech-chip">YOLOv8</span>
      <span class="tech-chip">MTCNN</span>
      <span class="tech-chip">Servo Gaze Control</span>
      <span class="tech-chip">Baidu / StepFun ASR &amp; TTS</span>
      <span class="tech-chip">Volcano Engine LLM</span>
      <span class="tech-chip">VAD</span>
    </div>

    <div class="card" style="margin-top: 26px; border-left: 3.5px solid var(--c-warn)">
      <div class="card-kicker t-warn">Current Boundaries</div>
      <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 9px; font-size: 0.93rem; color: var(--ink-2)">
        <li>
          <strong>Cloud dependency:</strong> Sub-3 s voice turns depend on external ASR/TTS/LLM APIs; elevator WiFi dead zones require local edge
          fallback models not yet deployed.
        </li>
        <li>
          <strong>Multi-speaker crowd noise:</strong> Numbers reflect controlled lab/lobby scenes rather than a large public HRI benchmark;
          overlapping speakers in crowded elevators remain challenging for single-mic VAD.
        </li>
        <li>
          <strong>Intent &amp; safety scope:</strong> Emotion/intent parsing is currently prompt-driven; non-verbal gestures and stricter public-space
          guardrails are future work.
        </li>
      </ul>
    </div>

  </div>
</section>

<!-- ==================== 5. RESOURCES ==================== -->
<section class="section" id="resources">
  <div class="wrap">
    <div class="sec-kicker">Code &amp; Team</div>
    <h2 class="sec-title">Repository &amp; Contributors</h2>
    <p class="lead" style="font-size: 0.96rem">
      Developed at MARS Lab, ShanghaiTech University by Jiajie Zhang and Yongqi Zhang (Advisor: Prof. Sören Schwertfeger).
    </p>

    <div class="resource-grid">
      <a class="resource-card" href="https://github.com/jiajiezhang7/HRI-Campus" target="_blank" rel="noopener noreferrer">
        <span class="r-type">Code Repository</span>
        <span class="r-name">HRI-Campus (ROS 2 Iron)</span>
        <span class="r-desc">360° vision nodes, servo controller, coordinator &amp; voice pipeline</span>
      </a>
    </div>

  </div>
</section>
