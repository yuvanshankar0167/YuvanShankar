import defaults from '../config/project-page.js?v=5';
import projects from '../config/project-data.js?v=5';
import { el, on, words, paint, css, gradient, icon } from './ui.js?v=5';
import { prepareImage } from './media-loading.js?v=5';
import { renderMarmoset, renderSketchfab, renderVideo } from './media.js?v=5';

export function merge(base, overrides = {}) {
  const result = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    result[key] = value && typeof value === 'object' && !Array.isArray(value) ? merge(base?.[key] || {}, value) : value;
  }
  return result;
}

function createLightbox(images) {
  if (!images.length) return () => {};
  const dialog = el('div', 'lightbox', document.body);
  dialog.hidden = true;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'Full-screen render preview');

  const topbar = el('div', 'lightbox-top', dialog);
  const counter = el('span', 'lightbox-counter', topbar);
  const closeBtn = el('button', 'lightbox-close', topbar);
  closeBtn.type = 'button';
  closeBtn.textContent = 'Close (Esc)';

  const body = el('div', 'lightbox-stage', dialog);
  const prevBtn = el('button', 'lightbox-nav lightbox-prev', body);
  prevBtn.type = 'button';
  prevBtn.setAttribute('aria-label', 'Previous render');
  prevBtn.textContent = '‹';

  const img = el('img', 'lightbox-img', body);

  const nextBtn = el('button', 'lightbox-nav lightbox-next', body);
  nextBtn.type = 'button';
  nextBtn.setAttribute('aria-label', 'Next render');
  nextBtn.textContent = '›';

  const meta = el('div', 'lightbox-meta', dialog);
  const titleEl = el('p', 'lightbox-title', meta);
  const capEl = el('p', 'lightbox-caption', meta);

  let current = 0;

  function show(idx) {
    current = (idx + images.length) % images.length;
    const item = images[current];
    img.src = item.src;
    img.alt = item.alt || '';
    titleEl.textContent = item.title?.text || '';
    capEl.textContent = item.caption?.text || '';
    counter.textContent = `${current + 1} / ${images.length}`;
    dialog.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function close() {
    dialog.hidden = true;
    document.body.style.overflow = '';
  }

  prevBtn.addEventListener('click', () => show(current - 1));
  nextBtn.addEventListener('click', () => show(current + 1));
  closeBtn.addEventListener('click', close);
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target === body) close(); });
  document.addEventListener('keydown', e => {
    if (dialog.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
  });

  return show;
}

export async function renderProject(main, site) {
  const activeProjects = projects.filter(on);
  const idParam = new URLSearchParams(location.search).get('id');
  const projectIndex = activeProjects.findIndex(p => p.id === idParam);
  const project = projectIndex >= 0 ? activeProjects[projectIndex] : null;

  if (!project) {
    const empty = el('section', 'section not-found', main);
    words(defaults.notFound.title, 'h1', empty);
    words(defaults.notFound.description, 'p', empty);
    const back = words(defaults.back, 'a', empty, 'back-link');
    if (back) back.href = 'index.html#projects';
    return;
  }

  const c = merge(defaults, project.page);
  if (!on(c)) return;

  document.title = `${project.name} — ${site.metadata.title.split(' — ')[0]}`;
  document.querySelector('meta[name="description"]').content = project.description;

  if (on(c.intro)) {
    const intro = el('section', 'project-intro', main);
    css(intro, { '--left-width': `${c.intro.leftPercent}%`, 'min-height': c.intro.minHeight });
    const left = el('div', 'project-intro-copy surface', intro);
    paint(left, c.intro.left);
    const backTop = words(c.back, 'a', left, 'back-link-inline');
    if (backTop) backTop.href = 'index.html#projects';
    words({ ...c.intro.eyebrow, text: project.discipline, ...project.introEyebrow }, 'p', left);
    words({ ...c.intro.title, text: project.name, ...project.introTitle }, 'h1', left);
    words({ ...c.intro.description, text: project.description, ...project.introDescription }, 'p', left);
    words({ ...c.intro.metadata, text: project.metadata, ...project.introMetadata }, 'p', left);

    const right = el('div', 'project-intro-art surface', intro);
    paint(right, merge(c.intro.right, { image: { src: c.intro.right.image.src || project.heroImage, alt: project.thumbnail.alt } }));
    if (on(c.intro.separator)) {
      const blend = el('div', 'intro-blend', right);
      css(blend, {
        width: c.intro.separator.width,
        background: gradient(c.intro.separator.background, c.intro.separator.backgroundAngle),
        opacity: c.intro.separator.opacity,
      });
    }
  }

  const categories = (project.categories || []).filter(on);
  const categorized = on(c.categoryNav);
  const groupId = (category, sub) => `category-${category}${sub ? '-' + sub : ''}`;

  if (categorized && categories.length && on(c.content)) {
    const nav = el('nav', 'project-category-nav', main);
    nav.setAttribute('aria-label', 'Project sections');
    nav.style.setProperty('--category-alignment', c.categoryNav.alignLeft ? 'flex-start' : 'center');
    css(nav, {
      background: gradient(c.categoryNav.background, c.categoryNav.backgroundAngle),
      borderTop: `${c.categoryNav.borderWidth}px solid ${c.categoryNav.borderColor}`,
      borderBottom: `${c.categoryNav.borderWidth}px solid ${c.categoryNav.borderColor}`,
      padding: c.categoryNav.padding,
      gap: c.categoryNav.gap,
      '--active-color': c.categoryNav.activeColor,
      '--submenu-bg': c.categoryNav.submenuBackground,
    });
    const navInner = el('div', 'project-category-nav-inner', nav);
    for (const category of categories) {
      const group = el('div', 'category-group', navInner);
      const a = words({ ...c.categoryNav.text, ...category.label }, 'a', group);
      if (a) a.href = `#${groupId(category.id)}`;
    }
    new ResizeObserver(() => document.documentElement.style.setProperty('--project-nav-height', `${nav.offsetHeight}px`)).observe(nav);
    document.documentElement.classList.add('project-document');
  }

  if (!on(c.content)) return;

  const content = el('div', 'project-content', main);
  css(content, { background: gradient(c.content.background, c.content.backgroundAngle), padding: c.content.padding });
  const inside = el('div', 'project-content-inner', content);
  css(inside, { 'max-width': c.content.maxWidth, gap: c.content.gap });

  const media = (project.media || []).filter(on);
  const imageItems = media.filter(m => m.type === 'image');
  const openLightbox = createLightbox(imageItems);
  const imageIndexMap = new Map(imageItems.map((m, idx) => [m.id, idx]));

  const rendered = new Set();

  function renderGroupItems(parent, list) {
    // Group consecutive non-featured images into a clean 2-column editorial gallery grid
    let galleryGrid = null;
    for (const item of list) {
      rendered.add(item.id);
      if (item.type === 'image' && !item.featured) {
        if (!galleryGrid) galleryGrid = el('div', 'render-gallery-grid', parent);
        renderMedia(galleryGrid, item, c.content, openLightbox, imageIndexMap);
      } else {
        galleryGrid = null;
        renderMedia(parent, item, c.content, openLightbox, imageIndexMap);
      }
    }
  }

  if (categorized) {
    for (const category of categories) {
      const group = el('section', 'media-category reveal', inside);
      group.id = groupId(category.id);
      words({ ...c.content.categoryTitle, ...category.label, ...category.title }, 'h2', group);
      renderGroupItems(group, media.filter(item => item.category === category.id && !item.subcategory));
      for (const child of (category.subcategories || []).filter(on)) {
        const sub = el('section', 'media-subcategory', group);
        sub.id = groupId(category.id, child.id);
        words({ ...c.content.subcategoryTitle, ...child.label, ...child.title }, 'h3', sub);
        renderGroupItems(sub, media.filter(item => item.category === category.id && item.subcategory === child.id));
      }
    }
    const leftovers = media.filter(item => !rendered.has(item.id));
    if (leftovers.length) renderGroupItems(inside, leftovers);
  } else {
    renderGroupItems(inside, media);
  }

  // Previous / Next Project navigation at bottom of project page
  if (activeProjects.length > 1) {
    const prevProj = activeProjects[(projectIndex - 1 + activeProjects.length) % activeProjects.length];
    const nextProj = activeProjects[(projectIndex + 1) % activeProjects.length];
    const pager = el('nav', 'project-pager reveal', inside);
    pager.setAttribute('aria-label', 'Adjacent projects');

    const prevCard = el('a', 'pager-card', pager);
    prevCard.href = `project.html?id=${encodeURIComponent(prevProj.id)}`;
    el('span', 'pager-label', prevCard).textContent = '← Previous Project';
    el('span', 'pager-title', prevCard).textContent = prevProj.name;

    const nextCard = el('a', 'pager-card pager-card-next', pager);
    nextCard.href = `project.html?id=${encodeURIComponent(nextProj.id)}`;
    el('span', 'pager-label', nextCard).textContent = 'Next Project →';
    el('span', 'pager-title', nextCard).textContent = nextProj.name;
  }
}

function renderMedia(parent, item, defaults, openLightbox, imageIndexMap) {
  const figure = el('figure', item.featured ? 'media-item media-item-featured' : 'media-item', parent);
  figure.id = `media-${item.id}`;

  if (item.type === 'image') {
    const c = merge(defaults.image, item.image);
    if (on(c)) {
      const btn = el('button', 'render-zoom-trigger', figure);
      btn.type = 'button';
      btn.setAttribute('aria-label', `Enlarge ${item.title?.text || item.alt || 'render'}`);
      const image = el('img', 'project-media-image', btn);
      prepareImage(image, item.src);
      image.alt = item.alt || '';
      css(image, {
        'border-radius': `${c.borderRadius}px`,
        border: `${c.borderWidth}px solid ${c.borderColor}`,
        'object-fit': c.fit,
        'object-position': c.position || 'center',
        'max-height': c.maxHeight,
        'aspect-ratio': c.aspectRatio,
      });
      const zoomHint = el('span', 'render-zoom-badge', btn);
      zoomHint.append(icon('expand', 14));
      btn.addEventListener('click', () => {
        const idx = imageIndexMap.get(item.id);
        if (idx != null) openLightbox(idx);
      });
    }
    if (item.title) words({ ...defaults.mediaTitle, ...item.title }, 'h4', figure, 'media-title');
    if (item.caption) words({ ...defaults.caption, ...item.caption }, 'figcaption', figure);
    return;
  }

  if (item.title) words({ ...defaults.mediaTitle, ...item.title }, 'h4', figure, 'media-title');

  if (item.type === 'model') {
    const c = merge(defaults.viewer, item.viewer);
    if (on(c)) {
      const isFbx = item.format === 'fbx' || /\.fbx(?:[?#]|$)/i.test(item.src || '');
      if (isFbx) renderFBXViewer(figure, item, c);
      else renderMarmoset(figure, item, c);
    }
  } else if (item.type === 'text') {
    const box = el('div', 'media-text-block', figure);
    for (const para of item.paragraphs || []) {
      const cfg = typeof para === 'string' ? { ...defaults.bodyText, text: para } : { ...defaults.bodyText, ...para };
      words(cfg, 'p', box, 'media-text-paragraph');
    }
    if (item.details?.length) {
      const list = el('dl', 'media-detail-list', box);
      for (const entry of item.details) {
        const row = el('div', 'media-detail-row', list);
        words({ ...defaults.detailLabel, text: entry.label }, 'dt', row);
        words({ ...defaults.detailValue, text: entry.value }, 'dd', row);
      }
    }
  } else if (item.type === 'video') {
    const c = merge(defaults.video, item.video);
    if (on(c)) renderVideo(figure, item, c);
  } else if (item.type === 'sketchfab') {
    const c = merge(defaults.viewer, item.viewer);
    if (on(c)) renderSketchfab(figure, item, c);
  }

  if (item.caption) words({ ...defaults.caption, ...item.caption }, 'figcaption', figure);
}
