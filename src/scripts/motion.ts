// Site motion. One script, run once per page. Everything sits inside a
// prefers-reduced-motion: no-preference media query, so with reduced motion
// the page is the plain layout and native scroll. Colour and type are never
// animated into anything new: motion only moves, masks and draws what the
// static design already has.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const q = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) =>
  root.querySelector<T>(s);
const qa = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(s));

const EASE = 'power4.out';
const once = (trigger: Element | string, start = 'top 85%') => ({ trigger, start, once: true });

// Split text is re-measured whenever the font or width changes (autoSplit),
// and the tween is rebuilt from onSplit so it never animates stale lines.
// Line masks get room below in CSS (.ln-mask) so descenders stay whole.
// Once a reveal has played, a later re-split (resize, font swap) leaves the
// new pieces at rest instead of hiding them again.
function split(el: Element | null, type: 'chars' | 'lines', vars: gsap.TweenVars) {
  if (!el) return;
  let done = false;
  SplitText.create(el, {
    type: type === 'chars' ? 'lines,chars' : 'lines',
    mask: 'lines',
    linesClass: 'ln',
    autoSplit: true,
    // Headings take the aria-label SplitText adds; paragraphs may not be
    // named, so their words stay readable as they are.
    aria: type === 'chars' ? 'auto' : 'none',
    onSplit: (s) => {
      if (done) return;
      return gsap.from(type === 'chars' ? s.chars : s.lines, { ...vars, onComplete: () => { done = true; } });
    },
  });
}

const chars = (el: Element | null, vars: gsap.TweenVars = {}) =>
  split(el, 'chars', { yPercent: 115, duration: 0.9, stagger: 0.03, ease: EASE, ...vars });

const lines = (el: Element | null, vars: gsap.TweenVars = {}) =>
  split(el, 'lines', { yPercent: 105, duration: 0.85, stagger: 0.08, ease: EASE, ...vars });

// Short pieces (labels, links, list items) lift and fade in.
function lift(targets: gsap.TweenTarget, vars: gsap.TweenVars = {}) {
  gsap.from(targets, { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out', ...vars });
}

// Load entrances (hero, contact and 404 headings) are hidden by CSS until
// this runs. If it runs late, after the CSS fallback has shown them, they
// stay put rather than vanish into their masks.
const late = () => performance.now() > 2200;

function hero() {
  gsap.set('.hero', { autoAlpha: 1 });
  if (late()) return;
  qa('.hero-line > span').forEach((line, i) => chars(line, { duration: 1, stagger: 0.04, delay: i * 0.12 }));
  lines(q('.hero-intro > p:first-child'), { duration: 0.8, stagger: 0.07, delay: 0.45 });
  lift('.hero-location, .hero-link', { delay: 0.7 });
  gsap.fromTo('.hero-detail span', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, delay: 0.5, ease: 'power3.inOut' });
  gsap.from('.hero-detail p, .contrib-readout, .contrib-foot, .hero-signal-figure, .hero-signal-side', { autoAlpha: 0, duration: 0.6, stagger: 0.06, delay: 0.8 });

  // Leaving the hero, the name drifts up slower than the page.
  gsap.to('.hero h1', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

function headings() {
  qa('.section-heading').forEach((head) => {
    chars(q('.rise', head), { scrollTrigger: once(head) });
    lift(q(':scope > p', head), { delay: 0.25, scrollTrigger: once(head) });
  });
  // Page titles on contact and 404 play on load.
  const title = q('main h1:has(> .rise) .rise');
  if (title) {
    gsap.set('.contact-page', { autoAlpha: 1 });
    if (late()) return;
    chars(title, { delay: 0.1 });
    lift('.contact-page-heading > p', { delay: 0.45 });
  }
}

function projects() {
  qa('.project').forEach((p) => {
    const st = () => once(p, 'top 70%');
    chars(q('.project-name h3', p), { duration: 0.85, scrollTrigger: st() });
    lift(qa('.project-name > :not(h3), .project-links', p), { delay: 0.2, scrollTrigger: st() });
    qa('.project-description p', p).forEach((para, i) =>
      lines(para, { duration: 0.8, stagger: 0.05, delay: 0.15 + i * 0.2, scrollTrigger: st() }),
    );
    lift(qa('.project-stack', p), { delay: 0.35, scrollTrigger: st() });
    lift(qa('.project-details li', p), { delay: 0.45, scrollTrigger: st() });
  });

  const outro = q('.work-outro');
  if (outro) {
    lines(q('p', outro), { scrollTrigger: once(outro) });
    lift(q('.large-link', outro), { y: 30, duration: 0.8, delay: 0.2, scrollTrigger: once(outro) });
  }
}

function research() {
  qa('.research-paper').forEach((paper) => {
    lift(q('.date', paper), { y: 0, scrollTrigger: once(paper) });
    lines(q('h3', paper), { delay: 0.05, scrollTrigger: once(paper) });
    lift(qa('h3 ~ p, .text-link', paper), { delay: 0.35, scrollTrigger: once(paper) });
  });
  lift('.research-profiles > *', { scrollTrigger: once('.research-profiles', 'top 92%') });
}

function about() {
  const copy = q('.display-copy');
  lines(copy, { duration: 1, stagger: 0.1, scrollTrigger: once(copy ?? 'body', 'top 80%') });
  const body = q('.about-copy > p:not(.display-copy)');
  lines(body, { duration: 0.8, stagger: 0.05, scrollTrigger: once(body ?? 'body') });
  // The grey block slides out from its left edge as it scrolls into place.
  gsap.fromTo('.about-accent', { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.about-accent', start: 'top 95%', end: 'top 60%', scrub: 0.6 } });

  chars(q('.experience > h3'), { scrollTrigger: once('.experience') });
  qa('.experience-list article').forEach((role) => {
    const st = () => once(role, 'top 80%');
    lift(q('.date', role), { x: -12, y: 0, scrollTrigger: st() });
    chars(q('h4', role), { duration: 0.7, stagger: 0.018, delay: 0.05, scrollTrigger: st() });
    lift(qa('div > p', role), { delay: 0.25, scrollTrigger: st() });
  });

  const set = q('.working-set');
  if (!set) return;
  chars(q('h3', set), { scrollTrigger: once(set) });
  lift(qa('header > :not(h3)', set), { delay: 0.2, scrollTrigger: once(set) });

}

// The tools start as one pile in the middle of the field and are dealt out to
// their places as you scroll. --dx/--dy/--dr feed CSS translate and rotate, so
// the hover scale on transform keeps working. Only where the field is laid
// out as a field; on narrow screens the tools are a list and just lift in.
function stackDeal(wide: boolean) {
  const stage = q('[data-stack-stage]');
  const marks = qa('.stack-mark', stage ?? document);
  if (!stage || !marks.length) return;
  if (wide) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top 85%', end: 'center 55%', scrub: 0.8, invalidateOnRefresh: true } });
    marks.forEach((m, i) => {
      tl.fromTo(
        m,
        {
          '--dx': () => `${stage.clientWidth / 2 - m.offsetLeft}px`,
          '--dy': () => `${stage.clientHeight / 2 - m.offsetTop}px`,
          '--dr': `${(i % 2 ? 1 : -1) * (8 + (i % 4) * 4)}deg`,
          autoAlpha: 0,
        },
        { '--dx': '0px', '--dy': '0px', '--dr': '0deg', autoAlpha: 1, ease: 'power2.out', duration: 1 },
        i * 0.04,
      );
    });
  } else {
    lift(marks, { stagger: 0.04, scrollTrigger: once(stage) });
  }
}

function contact() {
  const home = q('.home-contact-copy');
  if (home) {
    lines(q('p', home), { scrollTrigger: once(home) });
    lift(q('.large-link', home), { y: 30, duration: 0.8, delay: 0.25, scrollTrigger: once(home) });
  }
  // Field labels and the send row follow the underlines drawn in CSS.
  if (q('.contact-form') && !late()) {
    lift('.contact-form label > span:first-child', { delay: 0.35, stagger: 0.09 });
    lift('.form-action > *', { delay: 0.7 });
  }
  lift('.site-footer > *', { y: 20, stagger: 0.1, scrollTrigger: once('.site-footer', 'top 95%') });
}

const reduced = '(prefers-reduced-motion: reduce)';

function start() {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // lerp below the 0.1 default: the stacked project cards read as rushed
    // when the viewport catches up to the wheel too quickly.
    const lenis = new Lenis({ anchors: true, lerp: 0.075, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (q('.hero')) hero();
    headings();
    projects();
    research();
    about();
    contact();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  });
  // Separate, so crossing the breakpoint rebuilds only the deal.
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 62rem)', () => stackDeal(true));
  mm.add('(prefers-reduced-motion: no-preference) and (max-width: 61.99rem)', () => stackDeal(false));
}

// Lines are measured, so nothing is split until the self-hosted font is in.
// fonts.ready alone can resolve before the face has even been requested.
// Not awaited at the top level, so the rest of the layout script runs now.
if (!matchMedia(reduced).matches) {
  Promise.all([document.fonts.load('600 1em "Inter Tight"'), document.fonts.load('400 1em "Inter Tight"')])
    .catch(() => {})
    .then(() => document.fonts.ready)
    .then(start);
} else {
  start();
}
