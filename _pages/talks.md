---
layout: page
title: Talks
permalink: /talks/
description: Seminars · technical surveys · interactive slide decks
nav: true
nav_order: 4
editorial: true
_styles: |
  @import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600&display=swap");
---

{% assign all_talks = site.data.talks %}
{% assign talk_types = all_talks | map: "type" | uniq %}
{% assign talks_by_year = all_talks | group_by: "year" | sort: "name" | reverse %}

<div class="talks talks-editorial">
  <div class="talks-toolbar">
    <div class="talks-filters" role="tablist" aria-label="Filter talks by type">
      <button type="button" class="talks-filter-btn is-active" data-talk-filter="all" aria-pressed="true">
        All ({{ all_talks.size }})
      </button>
      {% for t in talk_types %}
        <button type="button" class="talks-filter-btn" data-talk-filter="{{ t }}" aria-pressed="false">
          {{ t }}
        </button>
      {% endfor %}
    </div>
    <div class="talks-meta-summary" id="talks-count-label">
      {{ all_talks.size }} Interactive Decks
    </div>
  </div>

{% for group in talks_by_year %}

<section class="talks-year-group" data-talk-year-group>
<h2 class="talks-year-heading">{{ group.name }}</h2>
<div class="talks-list">
{% for talk in group.items %}
{% include talks_editorial.liquid %}
{% endfor %}
</div>
</section>
{% endfor %}

</div>

<script>
  (function () {
    /* Filter buttons */
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-talk-filter]"));
    var entries = Array.prototype.slice.call(document.querySelectorAll(".talk-entry"));
    var groups = Array.prototype.slice.call(document.querySelectorAll("[data-talk-year-group]"));
    var countEl = document.getElementById("talks-count-label");

    function applyFilter(type) {
      var visible = 0;
      entries.forEach(function (el) {
        var match = type === "all" || el.getAttribute("data-talk-type") === type;
        el.classList.toggle("is-hidden", !match);
        if (match) visible += 1;
      });
      groups.forEach(function (g) {
        var hasVisible = g.querySelector(".talk-entry:not(.is-hidden)") !== null;
        g.classList.toggle("is-hidden", !hasVisible);
      });
      if (countEl) {
        countEl.textContent = visible + (visible === 1 ? " Interactive Deck" : " Interactive Decks");
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-talk-filter");
        buttons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyFilter(target);
      });
    });

    /* Subtle scroll reveal */
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-talk-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      nodes.forEach(function (el) {
        el.classList.add("is-in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (obsEntries) {
        obsEntries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.1 }
    );
    nodes.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i * 0.06, 0.24) + "s";
      io.observe(el);
    });
  })();
</script>
