/* ==========================================================================
   IZICO — Sydney builder site
   Lenis smooth scroll + GSAP scroll-driven animations.
   Professional, builder-industry tone — clean reveals, hero parallax, sticky header.
========================================================================== */

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* Lenis smooth scroll                                                */
/* ------------------------------------------------------------------ */
let lenis;
function initLenis() {
  if (reduceMotion) return;
  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80, duration: 1.3 });
        closeMenu();
      }
    });
  });
}

/* ------------------------------------------------------------------ */
/* Preloader                                                          */
/* ------------------------------------------------------------------ */
function preloader() {
  return new Promise((resolve) => {
    const pre = $('#preloader');
    if (!pre) return resolve();

    const logo  = $('.preloader__logo', pre);
    const bar   = $('.preloader__bar span', pre);
    const meta  = $('.preloader__meta', pre);
    const count = $('#preloaderCount');

    document.body.classList.add('is-locked');

    const tl = gsap.timeline({
      onComplete: () => {
        document.body.classList.remove('is-locked');
        pre.style.display = 'none';
        resolve();
      },
    });

    tl.to(logo, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
      .to(meta, { opacity: 1, duration: 0.4 }, '-=0.3')
      .to(bar, { width: '100%', duration: 1.4, ease: 'power2.inOut' }, '-=0.2')
      .to({ v: 0 }, {
        v: 100,
        duration: 1.4,
        ease: 'power2.inOut',
        onUpdate() { if (count) count.textContent = `${Math.round(this.targets()[0].v)}%`; },
      }, '<')
      .to(pre, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '+=0.2');
  });
}

/* ------------------------------------------------------------------ */
/* Header behaviour                                                   */
/* ------------------------------------------------------------------ */
function initHeader() {
  const header = $('#header');
  if (!header) return;

  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      header.classList.toggle('is-scrolled', y > 20);
      if (y > 300 && y > lastY + 6) {
        header.classList.add('is-hidden');
      } else if (y < lastY - 6) {
        header.classList.remove('is-hidden');
      }
      lastY = y;
    },
  });
}

/* ------------------------------------------------------------------ */
/* Mobile menu                                                        */
/* ------------------------------------------------------------------ */
function initMenu() {
  const btn  = $('#menuToggle');
  const menu = $('#mobileMenu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('is-locked', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  });
}
function closeMenu() {
  const btn = $('#menuToggle');
  const menu = $('#mobileMenu');
  if (menu && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
    btn?.classList.remove('is-open');
    btn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    if (lenis) lenis.start();
  }
}

/* ------------------------------------------------------------------ */
/* Hero reveal + parallax                                             */
/* ------------------------------------------------------------------ */
function initHero() {
  const hero = $('.hero');
  if (!hero) return;

  // Pre-state for a clip-path wipe reveal on the title
  gsap.set('.hero__title', { clipPath: 'inset(0 100% 0 0)' });

  const tl = gsap.timeline({ delay: 0.15 });
  tl.from('.hero__eyebrow', { x: -30, opacity: 0, duration: 0.8, ease: 'power3.out' })
    .to('.hero__title',    { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'power4.inOut' }, '-=0.5')
    .from('.hero__lede',   { opacity: 0, y: 24, duration: 0.9, ease: 'power3.out' }, '-=0.7')
    .from('.hero__cta .btn',  { opacity: 0, y: 16, duration: 0.7, ease: 'power3.out', stagger: 0.1 }, '-=0.6')
    .from('.hero__trust',     { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out' }, '-=0.5')
    .from('.hero__trust li',  { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out', stagger: 0.07 }, '-=0.75')
    .from('.hero__progress',  { opacity: 0, x: 20, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .from('.hero__scroll',    { opacity: 0, y: -10, duration: 0.5 }, '-=0.3');

  // Hero parallax — drift the whole bg layer on scroll
  const bg = $('.hero__bg');
  if (bg) {
    gsap.to(bg, {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  }

  // Hero slide rotation (3 photos, 6s each, cross-fade)
  initHeroSlides();
}

function initHeroSlides() {
  const slides = $$('.hero__slide');
  const dots   = $$('.hero__progress span');
  if (slides.length < 2) return;

  let i = 0;
  const advance = () => {
    slides[i].classList.remove('is-active');
    dots[i]?.classList.remove('is-active');
    i = (i + 1) % slides.length;
    slides[i].classList.add('is-active');
    dots[i]?.classList.add('is-active');
    // Restart the Ken Burns + progress fill by retriggering animations
    const img = slides[i].querySelector('img');
    if (img) {
      img.style.animation = 'none';
      // force reflow
      void img.offsetWidth;
      img.style.animation = '';
    }
    if (dots[i]) {
      const after = dots[i];
      after.classList.remove('is-active');
      void after.offsetWidth;
      after.classList.add('is-active');
    }
  };
  setInterval(advance, 6000);
}

/* ------------------------------------------------------------------ */
/* Reveal-on-scroll for sections                                      */
/* ------------------------------------------------------------------ */
function initReveals() {
  const targets = [
    { sel: '.section-head', y: 30, stagger: 0 },
    { sel: '.service-card', y: 40, stagger: 0.1 },
    { sel: '.about__media', y: 40, stagger: 0 },
    { sel: '.about__content > *', y: 28, stagger: 0.08 },
    { sel: '.detail__media', y: 40, stagger: 0 },
    { sel: '.detail__content > *', y: 28, stagger: 0.07 },
    { sel: '.roof-card', y: 40, stagger: 0.1 },
    { sel: '.tile', y: 30, stagger: 0.05 },
    { sel: '.cta-band__inner > *', y: 24, stagger: 0.1 },
    { sel: '.contact__intro > *', y: 24, stagger: 0.07 },
    { sel: '.contact__form', y: 40, stagger: 0 },
    { sel: '.footer__top > *', y: 24, stagger: 0.08 },
  ];

  targets.forEach(({ sel, y, stagger }) => {
    $$(sel).forEach((el, i, arr) => {
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          delay: stagger * (i % 4),
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  });
}

/* ------------------------------------------------------------------ */
/* Image parallax in detail/about media                               */
/* ------------------------------------------------------------------ */
function initImageParallax() {
  $$('.about__media-main, .detail__media img').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });
}

/* ------------------------------------------------------------------ */
/* Hero stats counters                                                */
/* ------------------------------------------------------------------ */
function initCounters() {
  $$('.hero__trust .num').forEach((el) => {
    const txt = el.textContent.trim();
    const m = txt.match(/(\d+)/);
    if (!m) return;
    const target = parseInt(m[1], 10);
    const small = el.querySelector('small');
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 95%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            const n = Math.round(obj.v);
            const suffix = txt.includes('%') ? '%' : '';
            el.textContent = n + suffix;
            if (small) el.appendChild(small);
          },
        });
      },
    });
  });
}

/* ------------------------------------------------------------------ */
/* Work grid filter                                                   */
/* ------------------------------------------------------------------ */
function initWork() {
  const filters = $$('.filter');
  const tiles   = $$('.tile');

  filters.forEach((f) => {
    f.addEventListener('click', () => {
      filters.forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-selected','false'); });
      f.classList.add('is-active'); f.setAttribute('aria-selected','true');

      const cat = f.dataset.filter;
      tiles.forEach((tile) => {
        const show = cat === 'all' || tile.dataset.cat === cat;
        if (show) {
          tile.classList.remove('is-hidden');
          gsap.fromTo(tile, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
        } else {
          gsap.to(tile, {
            opacity: 0, y: -10, duration: 0.3, ease: 'power3.in',
            onComplete: () => tile.classList.add('is-hidden'),
          });
        }
      });
      ScrollTrigger.refresh();
    });
  });
}

/* ------------------------------------------------------------------ */
/* Form (front-end stub)                                              */
/* ------------------------------------------------------------------ */
function initForm() {
  const form = $('#contactForm');
  if (!form) return;
  const note = $('#formNote');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = data.get('name');
    const email = data.get('email');
    const service = data.get('service');
    if (!name || !email || !service) {
      note.textContent = 'Please complete your name, email and service.';
      note.classList.remove('is-success');
      return;
    }
    note.textContent = `Thank you ${String(name).split(' ')[0]} — we'll be in touch within one working day.`;
    note.classList.add('is-success');
    form.reset();
  });
}

/* ------------------------------------------------------------------ */
/* Year                                                               */
/* ------------------------------------------------------------------ */
function initYear() {
  const y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
}

/* ------------------------------------------------------------------ */
/* Lazy-load non-hero images                                          */
/* ------------------------------------------------------------------ */
function initLazyImages() {
  $$('img').forEach((img) => {
    // Skip the very first hero image (above the fold) and logos
    if (img.closest('.hero__bg, .page-hero__bg, .header__logo, .preloader, .topbar')) return;
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
  });
}

/* ------------------------------------------------------------------ */
/* Boot                                                               */
/* ------------------------------------------------------------------ */
async function boot() {
  initYear();
  initLazyImages();
  initLenis();
  initMenu();
  initHeader();

  // Preloader runs only on the homepage, only once per session.
  const isHome = document.body.dataset.page === 'home';
  const seen = sessionStorage.getItem('izico-preloader-seen');
  const pre = document.getElementById('preloader');

  if (isHome && !seen && pre) {
    sessionStorage.setItem('izico-preloader-seen', '1');
    await preloader();
  } else if (pre) {
    pre.remove();
    document.body.classList.remove('is-locked');
  }

  initHero();
  initReveals();
  initImageParallax();
  initCounters();
  initWork();
  initForm();

  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
