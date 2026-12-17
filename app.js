/* ==========================================================================
   HERO // SYSTEM ARCHITECTURE DOSSIER — PRESENTATION CONTROLLER
   ========================================================================== */

(function () {
  'use strict';

  const TOTAL_SLIDES = 11;
  const LOGICAL_W = 1920;
  const LOGICAL_H = 1080;

  const SLIDE_META = [
    { num: '01', code: 'COVER // ECOSYSTEM', title: 'HERO: The Unified Emergency Response Ecosystem' },
    { num: '02', code: 'TOPOLOGY // 7 APPS', title: 'The Complete HERO Ecosystem' },
    { num: '03', code: 'COMMAND // OPS', title: 'Command and Field Operations' },
    { num: '04', code: 'SOS // INGRESS', title: 'Citizen SOS and Emergency Communication' },
    { num: '05', code: 'DISPATCH // LOGIC', title: 'Incident Intelligence, Dispatch and Escalation' },
    { num: '06', code: 'STACK // VERSIONS', title: 'Complete Technical Architecture' },
    { num: '07', code: 'DATA // OFFLINE', title: 'Database, Realtime, GIS and Offline Resilience' },
    { num: '08', code: 'CAD // HARDWARE', title: 'Engineering and 3D Infrastructure Design' },
    { num: '09', code: 'SEC // GHOSTESP', title: 'Security Architecture and Restricted GhostESP' },
    { num: '10', code: 'AUDIT // GAPS', title: 'Deployment, Validation and Engineering Gaps' },
    { num: '11', code: 'THESIS // SYNTHESIS', title: 'HERO: A Connected Emergency Response Future' }
  ];

  const LIFECYCLE_STAGES = {
    event: {
      tag: 'STAGE 01 // DISTINCT RECORD: EVENT',
      title: 'Event Intake & Multi-Source Signal Capture',
      body: 'Raw SOS triggers (Path A HTTPS or Path B Native SMS via HERO Receiver /receiver) enter the pipeline as immutable Event records. Multiple events from nearby citizens or repeat triggers may associate with a single Incident without overwriting source provenance.'
    },
    incident: {
      tag: 'STAGE 02 // DISTINCT RECORD: INCIDENT',
      title: 'Correlation, Verification, Classification & Triage',
      body: 'Intake pipeline progresses through Event Intake → Incident Correlation → Verification → Classification → Triage → Dispatch. Merging duplicate incidents preserves original source Event records for auditability and evidentiary chain continuity.'
    },
    assignment: {
      tag: 'STAGE 03 // DISTINCT RECORD: ASSIGNMENT',
      title: 'DispatchService → Police Station → Field Officer',
      body: 'City Portal (/city/*) dispatches via DispatchService to Police Station Workspace (/station) and HERO Police (/officer). Lifecycle: Pending → Assigned → Acknowledged → En Route → On Scene → Assistance Provided / Completed. CRITICAL INVARIANT: Assignment completion does NOT automatically close the parent Incident.'
    },
    escalation: {
      tag: 'STAGE 04 // DISTINCT RECORD: ESCALATION',
      title: 'Authority Escalation: City → District → State',
      body: 'Escalation elevates situational visibility and multi-tier coordination from City (/city/*) to District (/command) and State (/admin). CRITICAL INVARIANT: The original initiating authority retains primary incident ownership (Assignment ≠ Closure; Escalation retains ownership).'
    }
  };

  let currentSlide = 1;
  let wheelLock = false;

  const stageShell = document.getElementById('stage-shell');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const pipsContainer = document.getElementById('folio-pips');
  const folioCounter = document.getElementById('folio-counter');
  const progressFill = document.getElementById('progress-fill');
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const overviewBtn = document.getElementById('btn-overview');
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');
  const closeOverviewBtn = document.getElementById('btn-close-overview');
  const fullscreenBtn = document.getElementById('btn-fullscreen');

  // ------------------------------------------------------------------------
  // Responsive 1920x1080 Stage Scaling (Zero Clipping, Zero Scrollbars)
  // ------------------------------------------------------------------------
  function scaleStage() {
    if (document.body.classList.contains('export-all-mode')) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / LOGICAL_W, vh / LOGICAL_H);
    stageShell.style.transform = `scale(${scale})`;
  }

  // ------------------------------------------------------------------------
  // Slide Navigation
  // ------------------------------------------------------------------------
  function goToSlide(index, updateHash = true) {
    const target = Math.max(1, Math.min(TOTAL_SLIDES, Number(index) || 1));
    currentSlide = target;

    slides.forEach((s, idx) => {
      s.classList.toggle('is-active', idx + 1 === currentSlide);
    });

    const isLight = slides[currentSlide - 1].classList.contains('slide--vellum');
    stageShell.classList.toggle('is-light-slide', isLight);

    const pct = (currentSlide / TOTAL_SLIDES) * 100;
    progressFill.style.width = `${pct}%`;

    const meta = SLIDE_META[currentSlide - 1];
    folioCounter.textContent = `HERO // SYSTEM ARCHITECTURE DOSSIER // SLIDE ${meta.num} / 11`;

    if (prevBtn) prevBtn.disabled = currentSlide === 1;
    if (nextBtn) nextBtn.disabled = currentSlide === TOTAL_SLIDES;

    Array.from(pipsContainer.children).forEach((pip, idx) => {
      pip.classList.toggle('is-active', idx + 1 === currentSlide);
    });

    Array.from(overviewGrid.children).forEach((card, idx) => {
      card.classList.toggle('is-current', idx + 1 === currentSlide);
    });

    if (updateHash && !document.body.classList.contains('export-all-mode')) {
      history.replaceState(null, '', `#slide-${meta.num}`);
    }
  }

  function buildPipsAndOverview() {
    SLIDE_META.forEach((meta, idx) => {
      const slideNum = idx + 1;

      const pip = document.createElement('button');
      pip.type = 'button';
      pip.className = 'slide-pip';
      pip.title = `Slide ${meta.num}: ${meta.title}`;
      pip.setAttribute('aria-label', `Go to Slide ${meta.num}`);
      pip.addEventListener('click', () => goToSlide(slideNum));
      pipsContainer.appendChild(pip);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'overview-card';
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
          <span class="mono" style="font-size:11px;color:var(--accent-amber);letter-spacing:0.1em;">SLIDE ${meta.num}</span>
          <span class="mono" style="font-size:10px;color:var(--ink-aluminium);">${meta.code}</span>
        </div>
        <div style="font-family:var(--font-display);font-size:17px;font-weight:700;line-height:1.25;">${meta.title}</div>
      `;
      card.addEventListener('click', () => {
        closeOverview();
        goToSlide(slideNum);
      });
      overviewGrid.appendChild(card);
    });
  }

  function openOverview() {
    overviewModal.classList.add('is-open');
  }

  function closeOverview() {
    overviewModal.classList.remove('is-open');
  }

  function toggleOverview() {
    overviewModal.classList.toggle('is-open');
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // ------------------------------------------------------------------------
  // Interactive Slide Controls
  // ------------------------------------------------------------------------
  function initSlide04PathToggle() {
    const btns = document.querySelectorAll('[data-sos-path]');
    const cardA = document.getElementById('sos-card-a');
    const cardB = document.getElementById('sos-card-b');
    const cadSignal = document.getElementById('cad-sos-signal-label');
    const cadPathA = document.getElementById('cad-path-a-group');
    const cadPathB = document.getElementById('cad-path-b-group');
    const cadTraceA = document.getElementById('cad-trace-a');
    const cadTraceB = document.getElementById('cad-trace-b');

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const path = btn.getAttribute('data-sos-path');
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (cardA && cardB) {
          cardA.classList.toggle('is-highlighted', path === 'A');
          cardB.classList.toggle('is-highlighted', path === 'B');
        }
        if (cadSignal) {
          cadSignal.textContent =
            path === 'A'
              ? 'ACTIVE TELEMETRY: PATH A // HTTPS → HERO BACKEND (:5001)'
              : 'ACTIVE TELEMETRY: PATH B // NATIVE SMS → HERO RECEIVER (/receiver) → BACKEND / SUPABASE';
        }
        if (cadPathA && cadPathB) {
          cadPathA.style.opacity = path === 'A' ? '1' : '0.25';
          cadPathB.style.opacity = path === 'B' ? '1' : '0.25';
        }
        if (cadTraceA && cadTraceB) {
          cadTraceA.style.opacity = path === 'A' ? '1' : '0.18';
          cadTraceB.style.opacity = path === 'B' ? '1' : '0.18';
        }
      });
    });
  }

  function initSlide05Stepper() {
    const tabs = document.querySelectorAll('[data-lifecycle]');
    const tagEl = document.getElementById('stepper-tag');
    const titleEl = document.getElementById('stepper-title');
    const bodyEl = document.getElementById('stepper-body');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-lifecycle');
        const info = LIFECYCLE_STAGES[key];
        if (!info) return;
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        tagEl.textContent = info.tag;
        titleEl.textContent = info.title;
        bodyEl.textContent = info.body;
      });
    });
  }

  function initSlide08CadSwitcher() {
    const btns = document.querySelectorAll('[data-cad-view]');
    const unitsGrid = document.getElementById('s08-units-grid');
    if (!unitsGrid) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-cad-view');
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        unitsGrid.setAttribute('data-view', mode);
      });
    });
  }

  function initSlide09SecurityFilter() {
    const btns = document.querySelectorAll('[data-sec-filter]');
    const implCol = document.getElementById('sec-col-implemented');
    const propCol = document.getElementById('sec-col-proposed');
    if (!implCol || !propCol) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-sec-filter');
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        implCol.classList.toggle('is-dimmed', mode === 'proposed');
        propCol.classList.toggle('is-dimmed', mode === 'implemented');
      });
    });
  }

  function initSlide10AuditFilter() {
    const btns = document.querySelectorAll('[data-audit-filter]');
    const rows = document.querySelectorAll('#s10-findings .finding-row');

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-audit-filter');
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        rows.forEach((row) => {
          const status = row.getAttribute('data-status');
          const show = filter === 'all' || status === filter;
          row.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  // ------------------------------------------------------------------------
  // Keyboard, Wheel & URL Parameters
  // ------------------------------------------------------------------------
  function bindEvents() {
    window.addEventListener('resize', scaleStage);

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    if (overviewBtn) overviewBtn.addEventListener('click', toggleOverview);
    if (closeOverviewBtn) closeOverviewBtn.addEventListener('click', closeOverview);
    if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overviewModal.classList.contains('is-open')) {
        closeOverview();
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        toggleOverview();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }
      if (overviewModal.classList.contains('is-open')) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goToSlide(currentSlide + 1);
      } else if (e.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON' || activeTag === 'A' || activeTag === 'INPUT') {
          return;
        }
        e.preventDefault();
        goToSlide(currentSlide + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(currentSlide - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(1);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(TOTAL_SLIDES);
      } else if (/^[1-9]$/.test(e.key)) {
        goToSlide(Number(e.key));
      } else if (e.key === '0') {
        goToSlide(10);
      }
    });

    window.addEventListener(
      'wheel',
      (e) => {
        if (document.body.classList.contains('export-all-mode')) return;
        if (overviewModal.classList.contains('is-open')) return;
        if (wheelLock || Math.abs(e.deltaY) < 28) return;
        wheelLock = true;
        if (e.deltaY > 0) goToSlide(currentSlide + 1);
        else goToSlide(currentSlide - 1);
        setTimeout(() => {
          wheelLock = false;
        }, 420);
      },
      { passive: true }
    );
  }

  function init() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('export') === 'all') {
      document.body.classList.add('export-all-mode');
    }

    buildPipsAndOverview();
    initSlide04PathToggle();
    initSlide05Stepper();
    initSlide08CadSwitcher();
    initSlide09SecurityFilter();
    initSlide10AuditFilter();
    bindEvents();
    scaleStage();

    let startSlide = 1;
    const querySlide = params.get('slide');
    const hashMatch = window.location.hash.match(/slide-(\d+)/i);
    if (querySlide) startSlide = Number(querySlide);
    else if (hashMatch) startSlide = Number(hashMatch[1]);

    goToSlide(startSlide, false);
  }

  init();
})();
