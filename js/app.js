import site from '../config/site.js?v=5';
import home from '../config/home.js?v=5';
import about from '../config/about.js?v=5';
import projects from '../config/projects.js?v=5';
import contact from '../config/contact.js?v=5';
import { el, on, css, words, paint, iconList, gradient, observeReveals } from './ui.js?v=5';

const app = document.querySelector('#app');
const isProject = /(?:^|\/)project(?:\.html)?$/i.test(location.pathname);
const theme = site.theme;

document.documentElement.lang = site.metadata.language;
document.title = site.metadata.title;
document.querySelector('meta[name="description"]').content = site.metadata.description;

css(document.documentElement, {
  '--font': theme.fontFamily,
  '--text': theme.textColor,
  '--muted': theme.mutedColor,
  '--accent': theme.accentColor,
  '--bg': theme.backgroundColor,
  '--border': theme.borderColor,
  '--focus': theme.focusColor,
  '--max-width': theme.maxWidth,
  '--page-pad': theme.pagePadding,
  '--section-pad': theme.sectionPadding,
  '--nav-height': on(site.navigation) ? `${site.navigation.height}px` : '0px',
  '--duration': `${on(theme.motion) ? theme.motion.duration : 0}ms`,
  'scroll-behavior': theme.smoothScroll ? 'smooth' : 'auto',
});

for (const font of (theme.fonts || []).filter(on)) {
  const face = new FontFace(font.family, `url("${font.src}")`, { weight: font.weight || '400', style: font.style || 'normal', display: 'swap' });
  document.fonts.add(face);
  face.load().catch(() => {});
}

if (site.enabled !== false) {
  const skip = words(site.accessibility.skipLink, 'a', app, 'skip-link');
  if (skip) skip.href = '#main';
  renderNav();
  const main = el('main', '', app);
  main.id = 'main';
  main.tabIndex = -1;
  if (isProject) {
    const { renderProject } = await import('./project-page.js?v=5');
    await renderProject(main, site);
  } else {
    if (on(home)) renderHome(main);
    const { renderProjects, renderAbout, renderContact } = await import('./sections.js?v=5');
    renderProjects(main);
    renderAbout(main, about);
    renderContact(main);
  }
  renderFooter();
  observeReveals(app);
  if (location.hash) {
    requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }));
  }
}

function renderNav() {
  const c = site.navigation;
  if (!on(c)) return;
  const nav = el('header', 'topbar', app);
  css(el('div', 'nav-background', nav), { background: c.background, opacity: c.opacity, 'backdrop-filter': `blur(${c.blur}px)` });
  if (on(c.border)) nav.style.borderBottom = `${c.border.width}px solid ${c.border.color}`;
  const inner = el('div', 'nav-inner', nav);

  if (on(c.name)) {
    const brand = el('a', 'brand', inner);
    brand.href = c.name.href;
    if (on(c.mark)) {
      const mark = el('span', 'brand-mark', brand);
      mark.textContent = c.mark.text;
      css(mark, { color: c.mark.color, 'font-size': `${c.mark.size}px` });
    }
    words(c.name, 'span', brand);
  }

  const links = el('nav', 'nav-links', inner);
  links.setAttribute('aria-label', 'Main navigation');
  links.style.gap = c.gap;
  for (const item of c.links.filter(on)) {
    const sections = { home, about, projects, contact };
    if (sections[item.target] && !on(sections[item.target])) continue;
    const a = words(item.label, 'a', links);
    if (a) a.href = `${isProject ? 'index.html' : ''}#${item.target}`;
  }
}

function renderHome(main) {
  const s = el('section', 'hero surface', main);
  s.id = 'home';
  s.style.minHeight = home.minHeight;
  paint(s, home.surface);
  words(home.cornerNote, 'p', s, 'hero-corner');

  if (on(home.textGroup)) {
    const center = el('div', 'hero-center', s);
    center.style.gap = home.textGroup.gap;
    words(home.textGroup.first, on(home.textGroup.second) ? 'p' : 'h1', center, 'hero-eyebrow');
    words(home.textGroup.second, 'h1', center, 'hero-title');
    if (on(home.textGroup.subtitle)) {
      words(home.textGroup.subtitle, 'p', center, 'hero-subtitle');
    }
    if (on(home.cta)) {
      const actions = el('div', 'hero-actions', center);
      if (on(home.cta.primary)) {
        const pBtn = el('a', 'hero-btn hero-btn-primary', actions);
        pBtn.href = home.cta.primary.href;
        words(home.cta.primary.label, 'span', pBtn);
      }
      if (on(home.cta.secondary)) {
        const sBtn = el('a', 'hero-btn hero-btn-secondary', actions);
        sBtn.href = home.cta.secondary.href;
        if (home.cta.secondary.external) {
          sBtn.target = '_blank';
          sBtn.rel = 'noopener noreferrer';
        }
        words(home.cta.secondary.label, 'span', sBtn);
      }
    }
  }

  const bottom = el('div', 'hero-bottom', s);
  iconList(home.socials, bottom);
  const targetConfig = { home, about, projects, contact }[home.scrollCue.target];
  const cue = (!targetConfig || on(targetConfig)) ? words(home.scrollCue, 'a', bottom, 'scroll-cue') : null;
  if (cue) cue.href = `#${home.scrollCue.target}`;
  const email = words(home.email, 'a', bottom, 'hero-email');
  if (email) email.href = `mailto:${home.email.address}?subject=${encodeURIComponent(home.email.subject)}`;
}

function renderFooter() {
  const c = site.footer;
  if (!on(c)) return;
  const f = el('footer', 'footer', app);
  f.style.background = gradient(c.background, c.backgroundAngle);
  f.style.paddingBlock = c.padding;
  if (on(c.border)) f.style.borderTop = `${c.border.width}px solid ${c.border.color}`;
  const inner = el('div', 'footer-inner', f);
  words({ ...c.copyright, text: c.copyright.text.replace('{year}', new Date().getFullYear()) }, 'p', inner);
  words(c.note, 'p', inner);
  const a = words(c.backToTop, 'a', inner, 'footer-top-link');
  if (a) a.href = '#main';
}
