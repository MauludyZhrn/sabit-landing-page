// ============================================================================
// SABIT MOTION DESIGN SYSTEM & ARCHITECTURE (V3)
// Precision Observatory Motion Engine
//   - Lenis: Buttery smooth scroll synchronized with GSAP ScrollTrigger ticker
//   - GSAP + ScrollTrigger: Word-by-word heading reveals, celestial parallax,
//     SVG geometry & roadmap connectors, screenshot hotspots, workflow track
//   - Motion (motion): Card entrance animations (inView + stagger) & spring hover/press
//   - WCAG 2.2.2 compliant Pause/Play control + prefers-reduced-motion respect
// ============================================================================

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate, hover, inView, press, stagger } from 'motion';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// ---------------------------------------------------------------------------
// 1. Motion Design Tokens & Configuration
// ---------------------------------------------------------------------------
export const MOTION_TOKENS = {
  // Scientific Editorial Easings
  easeEditorial: [0.16, 1, 0.3, 1] as const,
  easeGentle: 'power2.out',
  easeDramatic: 'power3.out',
  easeSpring: 'back.out(1.8)',
  easeLinear: 'none',

  // Restrained Durations (seconds)
  durMicro: 0.22,
  durFast: 0.35,
  durStandard: 0.65,
  durCinematic: 0.95,

  // Stagger Intervals
  staggerWord: 0.055,
  staggerTight: 0.06,
  staggerCard: 0.075,
  staggerStandard: 0.10,

  // Responsive Breakpoints
  mediaDesktop: '(min-width: 1024px)',
  mediaTablet: '(min-width: 768px) and (max-width: 1023px)',
  mediaMobile: '(max-width: 767px)',
} as const;

export interface MotionSystemController {
  toggleMotion: () => boolean;
  isMotionPaused: () => boolean;
  scrollTo: (target: HTMLElement | string, offset?: number) => void;
  refresh: () => void;
  destroy: () => void;
}

// ---------------------------------------------------------------------------
// 2. Primary Motion System Initializer
// ---------------------------------------------------------------------------
export function initMotionSystem(): MotionSystemController {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let userPaused = prefersReduced;
  let mm: gsap.MatchMedia | null = null;
  let lenis: Lenis | null = null;
  let lenisTickerFn: ((time: number) => void) | null = null;
  const motionCleanups: Array<() => void> = [];

  // A. Initialize Lenis Smooth Scroll (synced with GSAP ScrollTrigger)
  if (!prefersReduced) {
    lenis = new Lenis({
      lerp: 0.095,
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.5,
      autoRaf: false,
    });

    lenis.on('scroll', () => {
      ScrollTrigger.update();
    });

    lenisTickerFn = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(lenisTickerFn);
    gsap.ticker.lagSmoothing(0);
  }

  // B. Global Chrome & Navigation Interactions (Always active regardless of motion preference)
  initScrollProgressBar(lenis);
  initHeaderScrollState(lenis);
  initActiveNavObserver();
  initMobileDrawer(
    () => lenis?.stop(),
    () => lenis?.start()
  );
  initEvidenceTabs(
    () => userPaused,
    () => {
      lenis?.resize();
      ScrollTrigger.refresh();
    }
  );
  initScreenshotHotspots();

  // C. Progressive Animations (Skip when user prefers reduced motion)
  if (!prefersReduced) {
    // 1. GSAP + ScrollTrigger Word-by-Word Heading Reveals (All Viewports)
    initWordByWordTitles();

    // 2. Motion Library: Card Entrances (inView) & Spring Hover/Press
    motionCleanups.push(...initMotionCards(() => userPaused));

    mm = gsap.matchMedia();

    // -------------------------------------------------------------------------
    // DESKTOP EXPERIENCE (>= 1024px)
    // -------------------------------------------------------------------------
    mm.add(MOTION_TOKENS.mediaDesktop, () => {
      // Hero Cinematic Stagger (Title words animated inside heroTl)
      const heroTitleWords = document.querySelectorAll<HTMLElement>('.hero-title .word-reveal-inner');
      const heroTl = gsap.timeline({ defaults: { ease: MOTION_TOKENS.easeDramatic } });

      heroTl.from('.hero-eyebrow', { opacity: 0.3, y: -10, duration: MOTION_TOKENS.durFast });

      if (heroTitleWords.length > 0) {
        heroTl.fromTo(
          heroTitleWords,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION_TOKENS.durStandard,
            stagger: MOTION_TOKENS.staggerWord,
            ease: MOTION_TOKENS.easeDramatic,
            clearProps: 'transform,opacity',
          },
          '-=0.18'
        );
      } else {
        heroTl.from('.hero-title', { opacity: 0.3, y: 18, duration: MOTION_TOKENS.durStandard }, '-=0.2');
      }

      heroTl
        .from('.hero-lead', { opacity: 0.3, y: 12, duration: MOTION_TOKENS.durStandard }, '-=0.32')
        .from('.hero-actions .btn-primary, .hero-actions .btn-secondary-dark, .hero-actions .hero-action-tertiary', {
          opacity: 0.4,
          y: 10,
          duration: MOTION_TOKENS.durFast,
          stagger: MOTION_TOKENS.staggerTight,
        }, '-=0.25')
        .from('.hero-badges-capsule .badge-item', {
          opacity: 0.4,
          y: 8,
          duration: MOTION_TOKENS.durFast,
          stagger: MOTION_TOKENS.staggerTight,
        }, '-=0.2')
        .from('.hero-visual-stage', {
          opacity: 0.85,
          scale: 0.96,
          duration: MOTION_TOKENS.durStandard,
          ease: MOTION_TOKENS.easeGentle,
        }, '-=0.4');

      // Hero Celestial Parallax Scrub
      gsap.to('.hero-visual-stage', {
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.0,
        },
        y: 45,
        ease: MOTION_TOKENS.easeLinear,
      });

      gsap.to('.hero-celestial-grid', {
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.0,
        },
        y: -30,
        ease: MOTION_TOKENS.easeLinear,
      });

      // Evidence Section: Active Screenshot Stage Reveal, Sequential Hotspots & 3D Tilt
      const primaryStage = document.querySelector<HTMLElement>('#panel-standby .screenshot-stage');
      if (primaryStage) {
        const evidenceTl = gsap.timeline({
          scrollTrigger: {
            trigger: primaryStage,
            start: 'top 84%',
            once: true,
          },
        });

        evidenceTl
          .from(primaryStage, {
            opacity: 0.82,
            y: 26,
            scale: 0.985,
            duration: MOTION_TOKENS.durCinematic,
            ease: MOTION_TOKENS.easeGentle,
            onComplete: () => {
              primaryStage.classList.add('stage-lit');
            },
          })
          .fromTo(
            '#panel-standby .ui-hotspot',
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.45,
              stagger: 0.08,
              ease: MOTION_TOKENS.easeSpring,
            },
            '-=0.35'
          );

        initScreenshot3DTilt();
      }

      // Workflow: Horizontal Progress Track & Sequential Stage Nodes
      const workflowTimeline = document.querySelector<HTMLElement>('.workflow-timeline');
      const desktopFill = document.querySelector<HTMLElement>('.workflow-desktop-fill');
      const steps = gsap.utils.toArray<HTMLElement>('.workflow-step');
      const desktopNodes = gsap.utils.toArray<HTMLElement>('.workflow-desktop-nodes .workflow-node');

      if (workflowTimeline && desktopFill) {
        let lastActiveIdx = -1;
        ScrollTrigger.create({
          trigger: workflowTimeline,
          start: 'top 75%',
          end: 'bottom 60%',
          scrub: 0.5,
          onUpdate: (self) => {
            const p = self.progress;
            desktopFill.style.width = `${Math.max(15, p * 100)}%`;

            const activeIdx = Math.min(Math.floor(p * steps.length), steps.length - 1);
            if (activeIdx !== lastActiveIdx) {
              lastActiveIdx = activeIdx;
              steps.forEach((step, idx) => {
                step.classList.toggle('active', idx === activeIdx);
                step.classList.toggle('completed', idx < activeIdx);
              });

              desktopNodes.forEach((node, idx) => {
                node.classList.toggle('active', idx === activeIdx);
                node.classList.toggle('completed', idx < activeIdx);
              });
            }
          },
        });
      }

      // Roadmap: Branching SVG Connector Line & Junction Nodes
      const roadmapBox = document.querySelector<HTMLElement>('.roadmap-timeline-box');
      const connectorLines = document.querySelectorAll<SVGGeometryElement>(
        '.roadmap-stem-line, .roadmap-spine-line, .roadmap-branch-line'
      );
      const connectorCircles = document.querySelectorAll<SVGElement>('.roadmap-node-circle');

      if (roadmapBox) {
        connectorLines.forEach(line => {
          try {
            const len = line.getTotalLength();
            line.style.strokeDasharray = `${len}`;
            line.style.strokeDashoffset = `${len}`;
          } catch {
            line.style.strokeDashoffset = '0';
          }
        });

        const roadmapTl = gsap.timeline({
          scrollTrigger: {
            trigger: roadmapBox,
            start: 'top 82%',
            once: true,
          },
        });

        connectorLines.forEach((line, idx) => {
          roadmapTl.to(
            line,
            {
              strokeDashoffset: 0,
              duration: 0.4,
              ease: 'power1.out',
            },
            idx === 0 ? 0.15 : '-=0.22'
          );
        });

        if (connectorCircles.length) {
          roadmapTl.fromTo(
            connectorCircles,
            { scale: 0, transformOrigin: 'center center' },
            { scale: 1, duration: 0.35, stagger: 0.05, ease: MOTION_TOKENS.easeSpring },
            '-=0.25'
          );
        }
      }
    });

    // -------------------------------------------------------------------------
    // TABLET EXPERIENCE (768px – 1023px)
    // -------------------------------------------------------------------------
    mm.add(MOTION_TOKENS.mediaTablet, () => {
      const heroTitleWords = document.querySelectorAll<HTMLElement>('.hero-title .word-reveal-inner');
      if (heroTitleWords.length > 0) {
        gsap.fromTo(
          heroTitleWords,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION_TOKENS.durStandard,
            stagger: MOTION_TOKENS.staggerWord,
            ease: MOTION_TOKENS.easeDramatic,
            clearProps: 'transform,opacity',
          }
        );
      }

      gsap.from('.hero-eyebrow, .hero-lead, .hero-actions, .hero-badges-capsule', {
        opacity: 0.8,
        y: 14,
        duration: MOTION_TOKENS.durStandard,
        stagger: MOTION_TOKENS.staggerTight,
        ease: MOTION_TOKENS.easeGentle,
      });

      gsap.from('#panel-standby .screenshot-stage', {
        opacity: 0.85,
        y: 20,
        duration: MOTION_TOKENS.durStandard,
        scrollTrigger: {
          trigger: '#panel-standby .screenshot-stage',
          start: 'top 85%',
          once: true,
        },
      });
    });

    // -------------------------------------------------------------------------
    // MOBILE EXPERIENCE (<= 767px)
    // -------------------------------------------------------------------------
    mm.add(MOTION_TOKENS.mediaMobile, () => {
      const heroTitleWords = document.querySelectorAll<HTMLElement>('.hero-title .word-reveal-inner');
      if (heroTitleWords.length > 0) {
        gsap.fromTo(
          heroTitleWords,
          { yPercent: 90, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION_TOKENS.durFast + 0.15,
            stagger: 0.045,
            ease: MOTION_TOKENS.easeDramatic,
            clearProps: 'transform,opacity',
          }
        );
      }

      const mobileTrack = document.querySelector<HTMLElement>('.workflow-timeline');
      const mobileFill = document.querySelector<HTMLElement>('.workflow-progress-fill');
      if (mobileTrack && mobileFill) {
        gsap.fromTo(
          mobileFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: mobileTrack,
              start: 'top 80%',
              end: 'bottom 60%',
              scrub: 0.5,
            },
          }
        );
      }
    });

    window.addEventListener('load', () => {
      lenis?.resize();
      ScrollTrigger.refresh();
    });
  }

  // D. WCAG 2.2.2 Motion Pause/Play Toggle Button
  const motionToggleBtn = document.querySelector<HTMLButtonElement>('#motion-toggle-btn');
  const motionStatusText = document.querySelector<HTMLElement>('#motion-status-text');

  function updateMotionState(paused: boolean): void {
    userPaused = paused;
    document.documentElement.classList.toggle('motion-paused', paused);

    if (paused) {
      gsap.globalTimeline.pause();
      // Keep all word-reveal headings visible when paused
      document.querySelectorAll<HTMLElement>('.word-reveal-inner').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    } else {
      gsap.globalTimeline.play();
    }

    if (motionToggleBtn && motionStatusText) {
      motionStatusText.textContent = paused ? 'Putar Animasi' : 'Jeda Animasi';
      motionToggleBtn.setAttribute(
        'aria-label',
        paused ? 'Nyalakan animasi rotasi 3D dan diagram' : 'Jeda animasi rotasi 3D dan diagram'
      );
      const iconPlay = motionToggleBtn.querySelector('.icon-play');
      const iconPause = motionToggleBtn.querySelector('.icon-pause');
      if (iconPlay && iconPause) {
        iconPlay.classList.toggle('hidden', !paused);
        iconPause.classList.toggle('hidden', paused);
      }
    }
  }

  if (motionToggleBtn) {
    motionToggleBtn.addEventListener('click', () => {
      updateMotionState(!userPaused);
      window.dispatchEvent(new CustomEvent('sabit-motion-toggle', { detail: { paused: userPaused } }));
    });
  }

  return {
    toggleMotion: () => {
      updateMotionState(!userPaused);
      return userPaused;
    },
    isMotionPaused: () => userPaused,
    scrollTo: (target: HTMLElement | string, offset = -72) => {
      if (lenis && !userPaused) {
        lenis.scrollTo(target, { offset, duration: 1.15 });
      } else {
        const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        el?.scrollIntoView({ behavior: prefersReduced || userPaused ? 'auto' : 'smooth' });
      }
    },
    refresh: () => {
      lenis?.resize();
      ScrollTrigger.refresh();
    },
    destroy: () => {
      motionCleanups.forEach(fn => fn());
      if (lenisTickerFn) gsap.ticker.remove(lenisTickerFn);
      lenis?.destroy();
      mm?.revert();
      ScrollTrigger.getAll().forEach(t => t.kill());
    },
  };
}

// ---------------------------------------------------------------------------
// 3. GSAP + ScrollTrigger: Word-by-Word Heading Reveals
// ---------------------------------------------------------------------------
function splitHeadingIntoWords(heading: HTMLElement): HTMLElement[] {
  if (heading.dataset.wordsSplit === 'true') {
    return Array.from(heading.querySelectorAll<HTMLElement>('.word-reveal-inner'));
  }

  const rawText = heading.textContent?.replace(/\s+/g, ' ').trim();
  if (!rawText) return [];

  // Keep accessible full string on heading so screen readers read naturally
  heading.setAttribute('aria-label', rawText);
  heading.dataset.wordsSplit = 'true';

  const words = rawText.split(' ');
  const fragment = document.createDocumentFragment();
  const inners: HTMLElement[] = [];

  words.forEach((word, idx) => {
    const mask = document.createElement('span');
    mask.className = 'word-reveal-mask';
    mask.setAttribute('aria-hidden', 'true');

    const inner = document.createElement('span');
    inner.className = 'word-reveal-inner';
    inner.textContent = word;

    mask.appendChild(inner);
    fragment.appendChild(mask);
    inners.push(inner);

    if (idx < words.length - 1) {
      fragment.appendChild(document.createTextNode(' '));
    }
  });

  heading.textContent = '';
  heading.appendChild(fragment);
  return inners;
}

function initWordByWordTitles(): void {
  // Split Hero Title (animated by hero timeline in matchMedia)
  const heroTitle = document.querySelector<HTMLElement>('.hero-title');
  if (heroTitle) {
    splitHeadingIntoWords(heroTitle);
  }

  // Split & ScrollTrigger-animate every section heading word-by-word
  const scrollHeadings = document.querySelectorAll<HTMLElement>('.section-title, .oc-details-title');
  scrollHeadings.forEach(heading => {
    const words = splitHeadingIntoWords(heading);
    if (words.length === 0) return;

    const headerWrapper = heading.closest('.section-header, .oc-details-header');
    const eyebrow = headerWrapper?.querySelector<HTMLElement>('.section-eyebrow');
    const desc = headerWrapper?.querySelector<HTMLElement>('.section-desc, .oc-details-desc');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: headerWrapper || heading,
        start: 'top 86%',
        once: true,
      },
    });

    if (eyebrow) {
      tl.from(eyebrow, {
        opacity: 0,
        y: 10,
        duration: 0.4,
        ease: MOTION_TOKENS.easeGentle,
        clearProps: 'transform,opacity',
      });
    }

    tl.fromTo(
      words,
      { yPercent: 112, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: MOTION_TOKENS.durStandard,
        stagger: MOTION_TOKENS.staggerWord,
        ease: MOTION_TOKENS.easeDramatic,
        clearProps: 'transform,opacity',
      },
      eyebrow ? '-=0.22' : 0
    );

    if (desc) {
      tl.from(
        desc,
        {
          opacity: 0,
          y: 12,
          duration: 0.5,
          ease: MOTION_TOKENS.easeGentle,
          clearProps: 'transform,opacity',
        },
        '-=0.32'
      );
    }
  });
}

// ---------------------------------------------------------------------------
// 4. Motion Library: Card Entrance (inView + stagger) & Spring Hover/Press
// ---------------------------------------------------------------------------
function initMotionCards(isPaused: () => boolean): Array<() => void> {
  const cleanups: Array<() => void> = [];

  // A. Staggered Card Group Entrances via Motion inView() + animate()
  const cardGroups: Array<{ container: string; items: string; staggerDelay?: number }> = [
    { container: '.criteria-list', items: '.criteria-item', staggerDelay: 0.085 },
    { container: '#panel-standby .inspector-cards-grid', items: '.inspector-card', staggerDelay: 0.065 },
    { container: '.oc-detail-grid', items: '.oc-detail-card', staggerDelay: 0.095 },
    { container: '.workflow-timeline', items: '.workflow-step', staggerDelay: 0.085 },
    { container: '.roadmap-timeline-box', items: '.roadmap-baseline-card', staggerDelay: 0.05 },
    { container: '.roadmap-grid', items: '.roadmap-item-card', staggerDelay: 0.085 },
    { container: '.tech-feature-list', items: '.tech-item', staggerDelay: 0.085 },
    { container: '.tech-grid', items: '.download-box', staggerDelay: 0.05 },
    { container: '.developer-section', items: '.developer-card', staggerDelay: 0.05 },
  ];

  cardGroups.forEach(({ container, items, staggerDelay = MOTION_TOKENS.staggerCard }) => {
    const containerEl = document.querySelector<HTMLElement>(container);
    if (!containerEl) return;

    const stopInView = inView(
      containerEl,
      () => {
        if (isPaused()) return;
        const targets = containerEl.querySelectorAll<HTMLElement>(items);
        if (!targets.length) return;

        animate(
          targets,
          {
            opacity: [0, 1],
            y: [22, 0],
            scale: [0.985, 1],
          },
          {
            duration: 0.56,
            delay: stagger(staggerDelay),
            ease: MOTION_TOKENS.easeEditorial,
          }
        );
      },
      { amount: 0.12 }
    );

    cleanups.push(stopInView);
  });

  // B. Spring Card Hover & Press Interactions via Motion hover() + press()
  const supportsFineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (supportsFineHover) {
    const hoverCards = document.querySelectorAll<HTMLElement>(
      '.criteria-item, .inspector-card, .oc-detail-card, .workflow-step, .roadmap-item-card, .roadmap-baseline-card, .tech-item, .developer-card'
    );

    hoverCards.forEach(card => {
      const stopHover = hover(card, () => {
        if (isPaused()) return;
        animate(
          card,
          { y: -4, scale: 1.008 },
          { type: 'spring', stiffness: 380, damping: 26 }
        );
        return () => {
          animate(
            card,
            { y: 0, scale: 1 },
            { type: 'spring', stiffness: 340, damping: 28 }
          );
        };
      });
      cleanups.push(stopHover);
    });

    const clickableCards = document.querySelectorAll<HTMLElement>(
      '.criteria-item, .inspector-card, .oc-detail-card'
    );
    clickableCards.forEach(card => {
      const stopPress = press(card, () => {
        if (isPaused()) return;
        animate(card, { scale: 0.992 }, { duration: 0.12 });
        return () => {
          animate(card, { scale: 1 }, { type: 'spring', stiffness: 420, damping: 26 });
        };
      });
      cleanups.push(stopPress);
    });
  }

  return cleanups;
}

// ---------------------------------------------------------------------------
// 5. Accessible Evidence Tab Switcher (Standby vs Simulasi Deteksi AI)
// ---------------------------------------------------------------------------
function initEvidenceTabs(isPaused: () => boolean, onSwitchLayout: () => void): void {
  const tablist = document.querySelector<HTMLElement>('.evidence-tablist');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('.evidence-panel'));
  if (!tabs.length || !panels.length) return;

  function selectTab(selectedTab: HTMLButtonElement, moveFocus = false): void {
    const targetPanelId = selectedTab.getAttribute('data-panel');
    if (!targetPanelId) return;

    tabs.forEach(tab => {
      const isSelected = tab === selectedTab;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach(panel => {
      const isMatch = panel.id === targetPanelId;
      if (isMatch) {
        panel.removeAttribute('hidden');
        if (!isPaused()) {
          const inner = panel.querySelector<HTMLElement>('.evidence-panel-inner');
          const cards = panel.querySelectorAll<HTMLElement>('.inspector-card');
          if (inner) {
            animate(
              inner,
              { opacity: [0.35, 1], y: [10, 0] },
              { duration: 0.34, ease: MOTION_TOKENS.easeEditorial }
            );
          }
          if (cards.length) {
            animate(
              cards,
              { opacity: [0, 1], y: [14, 0] },
              { duration: 0.42, delay: stagger(0.05), ease: MOTION_TOKENS.easeEditorial }
            );
          }
        }
      } else {
        panel.setAttribute('hidden', 'until-found');
      }
    });

    if (moveFocus) {
      selectedTab.focus();
    }

    selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    window.requestAnimationFrame(onSwitchLayout);
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTab(tab, false));

    tab.addEventListener('keydown', (e: KeyboardEvent) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;

      if (nextIdx !== -1) {
        e.preventDefault();
        selectTab(tabs[nextIdx], true);
      }
    });
  });

  // Sync tab selection if browser Find-in-Page matches hidden="until-found" panel
  panels.forEach(panel => {
    panel.addEventListener('beforematch', () => {
      const matchingTab = tabs.find(t => t.getAttribute('data-panel') === panel.id);
      if (matchingTab) selectTab(matchingTab, false);
    });
  });
}

// ---------------------------------------------------------------------------
// 6. Scroll Progress Bar (Throttled with Window Dimensions Cache)
// ---------------------------------------------------------------------------
function initScrollProgressBar(lenis: Lenis | null): void {
  const progressBar = document.querySelector<HTMLElement>('#scroll-progress-bar');
  if (!progressBar) return;

  let ticking = false;
  let cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  const recomputeHeight = () => {
    cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };
  window.addEventListener('resize', recomputeHeight, { passive: true });
  window.addEventListener('load', recomputeHeight, { passive: true });

  const updateProgress = (scrollTop?: number) => {
    const currentScroll = scrollTop ?? (window.scrollY || document.documentElement.scrollTop);
    const progress = Math.min(100, Math.max(0, (currentScroll / cachedDocHeight) * 100));
    progressBar.style.width = `${progress}%`;
    ticking = false;
  };

  if (lenis) {
    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      updateProgress(scroll);
    });
  } else {
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => updateProgress());
          ticking = true;
        }
      },
      { passive: true }
    );
  }
}

// ---------------------------------------------------------------------------
// 7. Sticky Header Elevation Observer
// ---------------------------------------------------------------------------
function initHeaderScrollState(lenis: Lenis | null): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return;

  let isScrolled = false;

  const checkScroll = (scrollTop?: number) => {
    const scrolled = (scrollTop ?? window.scrollY) > 30;
    if (scrolled !== isScrolled) {
      isScrolled = scrolled;
      header.classList.toggle('header-scrolled', isScrolled);
    }
  };

  if (lenis) {
    lenis.on('scroll', ({ scroll }: { scroll: number }) => checkScroll(scroll));
  } else {
    window.addEventListener('scroll', () => checkScroll(), { passive: true });
  }
  checkScroll();
}

// ---------------------------------------------------------------------------
// 8. Active Navigation Link Indicator via IntersectionObserver
// ---------------------------------------------------------------------------
function initActiveNavObserver(): void {
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.site-nav .nav-link, .mobile-nav-link');
  const sections = document.querySelectorAll<HTMLElement>('section[id]');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            const href = link.getAttribute('href');
            const isCurrent = href === `#${id}`;
            link.classList.toggle('active', isCurrent);
            if (isCurrent) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      });
    },
    {
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0,
    }
  );

  sections.forEach(sec => observer.observe(sec));
}

// ---------------------------------------------------------------------------
// 9. Mobile Navigation Drawer (Hamburger + Slide-over + Lenis Lock)
// ---------------------------------------------------------------------------
function initMobileDrawer(onOpen?: () => void, onClose?: () => void): void {
  const toggleBtn = document.querySelector<HTMLButtonElement>('#mobile-menu-toggle');
  const drawer = document.querySelector<HTMLElement>('#mobile-nav-drawer');
  const closeBtn = document.querySelector<HTMLButtonElement>('#mobile-nav-close');
  const overlay = document.querySelector<HTMLElement>('.mobile-nav-overlay');
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.mobile-nav-link, .mobile-nav-footer a');

  if (!toggleBtn || !drawer) return;

  function openDrawer(): void {
    drawer?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
    toggleBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-locked');
    onOpen?.();
    closeBtn?.focus();
  }

  function closeDrawer(): void {
    drawer?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
    toggleBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-locked');
    onClose?.();
    toggleBtn?.focus();
  }

  toggleBtn.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  overlay?.addEventListener('click', closeDrawer);

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });
}

// ---------------------------------------------------------------------------
// 10. Application Showcase Interactive Hotspots & Scoped Bidirectional Sync
// ---------------------------------------------------------------------------
function initScreenshotHotspots(): void {
  const panels = document.querySelectorAll<HTMLElement>('.evidence-panel');
  const scopeContainers: Array<HTMLElement | Document> = panels.length ? Array.from(panels) : [document];

  scopeContainers.forEach(scope => {
    const hotspots = scope.querySelectorAll<HTMLButtonElement>('.ui-hotspot');
    const detailCards = scope.querySelectorAll<HTMLElement>('.inspector-card');

    function activateSubsystem(targetId: string | null): void {
      if (!targetId) return;

      hotspots.forEach(h => {
        const isMatch = h.getAttribute('data-target') === targetId;
        h.classList.toggle('active', isMatch);
        h.setAttribute('aria-expanded', isMatch ? 'true' : 'false');
      });

      detailCards.forEach(card => {
        const isMatch = card.getAttribute('id') === targetId;
        card.classList.toggle('active', isMatch);
        card.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        if (isMatch) {
          card.focus?.({ preventScroll: true });
          animate(
            card,
            { scale: [0.985, 1] },
            { type: 'spring', stiffness: 420, damping: 28 }
          );

          if (window.innerWidth < 768) {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      });
    }

    hotspots.forEach(hotspot => {
      hotspot.addEventListener('click', () => {
        activateSubsystem(hotspot.getAttribute('data-target'));
      });

      hotspot.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateSubsystem(hotspot.getAttribute('data-target'));
        }
      });
    });

    detailCards.forEach(card => {
      card.addEventListener('click', () => {
        activateSubsystem(card.getAttribute('id'));
      });

      card.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateSubsystem(card.getAttribute('id'));
        }
      });
    });
  });
}

// ---------------------------------------------------------------------------
// 11. 3D Perspective Tilt on Desktop Screenshot Windows (RAF-Throttled)
// ---------------------------------------------------------------------------
function initScreenshot3DTilt(): void {
  const stages = document.querySelectorAll<HTMLElement>('.screenshot-stage');
  if (!stages.length || window.innerWidth < 1024) return;

  stages.forEach(stage => {
    let ticking = false;
    let cachedRect: DOMRect | null = null;

    stage.addEventListener(
      'mouseenter',
      () => {
        cachedRect = stage.getBoundingClientRect();
      },
      { passive: true }
    );

    stage.addEventListener(
      'mousemove',
      (e: MouseEvent) => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            if (!cachedRect) cachedRect = stage.getBoundingClientRect();
            const x = e.clientX - cachedRect.left;
            const y = e.clientY - cachedRect.top;
            const rotX = (y / cachedRect.height - 0.5) * -3.5;
            const rotY = (x / cachedRect.width - 0.5) * 4.0;

            gsap.to(stage, {
              rotateX: rotX,
              rotateY: rotY,
              duration: 0.45,
              ease: 'power1.out',
              transformPerspective: 1200,
              overwrite: 'auto',
            });
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    stage.addEventListener('mouseleave', () => {
      cachedRect = null;
      ticking = false;
      gsap.to(stage, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: MOTION_TOKENS.easeGentle,
        overwrite: 'auto',
      });
    });
  });
}
