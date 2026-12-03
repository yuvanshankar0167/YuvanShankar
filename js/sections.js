import projects from '../config/projects.js?v=5';
import data from '../config/project-data.js?v=5';
import contact from '../config/contact.js?v=5';
import { prepareImage } from './media-loading.js?v=5';
import { el, on, css, type, words, paint, iconList, icon, buttonStyle, gradient } from './ui.js?v=5';

const mergeText = (base, item) => typeof item === 'string' ? { ...base, text: item } : { ...base, ...item };

function section(parent, id, config) {
  const s = el('section', `${id} section surface`, parent);
  s.id = id;
  s.style.minHeight = config.minHeight;
  paint(s, config.surface);
  const inside = el('div', 'section-inner', s);
  words(config.eyebrow, 'p', inside, 'eyebrow');
  return inside;
}

export function renderAbout(main, c) {
  if (!on(c)) return;
  const inside = section(main, 'about', c);
  const grid = el('div', 'about-grid reveal', inside);
  const tracks = [
    on(c.profile) || on(c.resume) ? c.layout.left : null,
    on(c.introduction) ? c.layout.middle : null,
    on(c.software) || on(c.skills) ? c.layout.right : null,
  ].filter(Boolean);
  css(grid, { '--about-columns': tracks.join(' '), gap: c.layout.gap });

  if (on(c.profile) || on(c.resume)) {
    const left = el('div', 'about-profile', grid);
    if (on(c.profile)) {
      const image = el('img', 'profile-image', left);
      prepareImage(image, c.profile.src);
      image.alt = c.profile.alt;
      css(image, {
        height: c.profile.height,
        'object-fit': c.profile.fit,
        'object-position': c.profile.position,
        border: `${c.profile.borderWidth}px solid ${c.profile.borderColor}`,
        'border-radius': `${c.profile.borderRadius}px`,
      });
    }
    if (on(c.resume)) {
      const button = el('a', 'button resume-button', left);
      button.href = c.resume.href;
      button.download = c.resume.downloadName;
      button.setAttribute('aria-label', c.resume.label.text || 'Download résumé');
      buttonStyle(button, c.resume);
      words(c.resume.label, 'span', button);
      if (on(c.resume.icon)) button.append(icon(c.resume.icon.name, c.resume.icon.size, c.resume.icon.color));
    }
  }

  if (on(c.introduction)) {
    const middle = el('div', 'about-copy', grid);
    words(c.introduction.title, 'h2', middle);
    words(c.introduction.subtitle, 'p', middle, 'about-subtitle');
    for (const p of c.introduction.paragraphs) {
      words(mergeText(c.introduction.paragraphStyle, p), 'p', middle, 'about-paragraph');
    }
  }

  if (on(c.software) || on(c.skills)) {
    const right = el('div', 'about-details', grid);
    if (on(c.software)) {
      const software = el('div', 'software', right);
      words(c.software.title, 'h3', software, 'small-heading');
      iconList(c.software, software);
    }
    if (on(c.skills)) {
      const skills = el('div', 'skills', right);
      words(c.skills.title, 'h3', skills, 'small-heading');
      const items = c.skills.items.filter(item => typeof item === 'string' || on(item));
      const list = el('ul', 'skill-list', skills);
      const cols = c.skills.columns === 'auto' ? (items.length >= c.skills.twoColumnThreshold ? 2 : 1) : c.skills.columns;
      css(list, { 'grid-template-columns': `repeat(${cols}, minmax(0, 1fr))`, gap: c.skills.gap });
      for (const item of items) {
        const li = el('li', '', list);
        if (on(c.skills.bullet)) {
          const b = el('span', 'bullet', li);
          b.textContent = c.skills.bullet.character;
          b.style.color = c.skills.bullet.color;
          b.setAttribute('aria-hidden', 'true');
        }
        words(mergeText(c.skills.itemStyle, item), 'span', li);
      }
    }
  }
}

export function renderProjects(main) {
  const c = projects;
  if (!on(c)) {
    document.querySelector('.nav-links a[href="#projects"]')?.remove();
    return;
  }
  const inside = section(main, 'projects', c);
  const heading = el('div', 'projects-heading reveal', inside);
  words(c.title, 'h2', heading);
  words(c.description, 'p', heading);

  const selected = new Set();
  const initialCategory = new URLSearchParams(location.search).get('category');
  if (initialCategory && c.filter?.categories?.some(cat => on(cat) && cat.id === initialCategory)) {
    selected.add(initialCategory);
  }
  const available = data.filter(on);
  let inputs = [];
  const countNodes = [];

  const isBar = c.filter?.layout === 'bar';

  if (on(c.filter) && isBar) {
    const bar = el('div', 'project-filter-bar reveal', inside);
    css(bar, {
      background: gradient(c.filter.background, c.filter.backgroundAngle),
      border: `${c.filter.borderWidth}px solid ${c.filter.borderColor}`,
      'border-radius': `${c.filter.borderRadius}px`,
      padding: c.filter.padding,
    });
    const pillsWrap = el('div', 'filter-pills', bar);
    pillsWrap.setAttribute('role', 'group');
    pillsWrap.setAttribute('aria-label', 'Filter projects by category');

    const rows = [
      { id: 'all', label: c.filter.all },
      ...c.filter.categories.filter(on).map(item => ({ ...item, label: mergeText(c.filter.categoryStyle, item.label) })),
    ];

    for (const category of rows) {
      if (!on(category.label)) continue;
      const btn = el('button', 'filter-pill', pillsWrap);
      btn.type = 'button';
      btn.dataset.category = category.id;
      btn.setAttribute('aria-pressed', String(category.id === 'all' ? selected.size === 0 : selected.has(category.id)));
      words(category.label, 'span', btn);
      btn.addEventListener('click', () => {
        // Single-select tab behavior: highlight only one active category tab at a time
        if (category.id === 'all') {
          selected.clear();
        } else if (selected.size === 1 && selected.has(category.id)) {
          selected.clear();
        } else {
          selected.clear();
          selected.add(category.id);
        }
        pillsWrap.querySelectorAll('.filter-pill').forEach(p => {
          const id = p.dataset.category;
          const active = id === 'all' ? selected.size === 0 : selected.has(id);
          p.setAttribute('aria-pressed', String(active));
        });
        render();
      });
    }

    const count = words(c.filter.count, 'p', bar, 'filter-bar-count');
    if (count) {
      count.setAttribute('aria-live', 'polite');
      countNodes.push(count);
    }
  }

  const layout = el('div', 'projects-layout', inside);
  if (!isBar) {
    layout.style.setProperty('--filter-width', `${c.filter.width || 220}px`);
    layout.classList.toggle('with-filter', on(c.filter));
  }

  const grid = el('div', 'project-grid', layout);
  css(grid, {
    '--columns': c.grid.columns,
    '--tablet-columns': c.grid.tabletColumns,
    '--mobile-columns': c.grid.mobileColumns,
    gap: c.grid.gap,
  });

  function render() {
    grid.replaceChildren();
    const filtered = available.filter(p => selected.size === 0 || p.tags.some(tag => selected.has(tag)));
    countNodes.forEach(node => { node.textContent = `${filtered.length} / ${available.length} Projects`; });
    if (!on(c.grid)) { grid.hidden = true; return; }
    if (!filtered.length) words(c.empty, 'p', grid, 'empty-state');

    filtered.forEach(project => {
      const card = el('a', 'project-card project-card-editorial', grid);
      card.href = `project.html?id=${encodeURIComponent(project.id)}`;
      card.setAttribute('aria-label', `Inspect ${project.name}`);
      css(card, {
        'border-radius': `${c.grid.borderRadius}px`,
        border: `${c.grid.borderWidth}px solid ${c.grid.borderColor}`,
        '--hover-scale': c.grid.hoverScale,
        '--card-duration': `${on(c.grid.animation) ? c.grid.animation.duration : 0}ms`,
      });

      const mediaBox = el('div', 'card-media', card);
      css(mediaBox, { 'aspect-ratio': c.grid.thumbnailAspectRatio });
      if (on(project.thumbnail)) {
        const img = el('img', '', mediaBox);
        prepareImage(img, project.thumbnail.src);
        img.alt = project.thumbnail.alt;
        img.style.objectFit = c.grid.imageFit;
        img.style.objectPosition = project.thumbnail.position || 'center';
      }
      if (project.badge) {
        const badge = el('span', 'card-badge', mediaBox);
        badge.textContent = project.badge;
      }

      const footer = el('div', 'card-footer', card);
      const copy = el('div', 'card-footer-copy', footer);
      words({ ...c.grid.subtitle, text: project.discipline, ...project.subtitle }, 'p', copy, 'card-discipline');
      words({ ...c.grid.title, text: project.name, ...project.title }, 'h3', copy, 'card-title');
      const cta = el('span', 'card-inspect', footer);
      cta.textContent = 'View Project';
      cta.append(icon('arrowRight', 15));
    });
  }

  if (on(c.filter) && !isBar) {
    const side = el('aside', 'project-filters', layout);
    css(side, {
      background: gradient(c.filter.background, c.filter.backgroundAngle),
      border: `${c.filter.borderWidth}px solid ${c.filter.borderColor}`,
      'border-radius': `${c.filter.borderRadius}px`,
      padding: c.filter.padding,
      gap: c.filter.gap,
    });
    const fieldset = el('fieldset', '', side);
    words(c.filter.title, 'legend', fieldset);
    const rows = [
      { id: 'all', label: c.filter.all },
      ...c.filter.categories.filter(on).map(item => ({ ...item, label: mergeText(c.filter.categoryStyle, item.label) })),
    ];
    for (const category of rows) {
      if (!on(category.label)) continue;
      const row = el('label', 'filter-row', fieldset);
      row.style.gap = c.filter.gap;
      const input = el('input', 'category-checkbox', row);
      input.type = 'checkbox';
      input.value = category.id;
      input.checked = category.id === 'all';
      const box = c.filter.checkbox;
      css(input, {
        width: `${box.size}px`,
        height: `${box.size}px`,
        '--check-accent': box.accentColor,
        '--check-bg': box.background,
        '--check-border': box.borderColor,
        '--check-width': `${box.borderWidth}px`,
        '--check-radius': `${box.borderRadius}px`,
        '--check-color': box.checkColor,
      });
      if (!on(box)) input.classList.add('visually-hidden');
      words(category.label, 'span', row);
      input.addEventListener('change', () => {
        if (category.id === 'all') {
          selected.clear();
        } else if (input.checked) {
          selected.clear();
          selected.add(category.id);
        } else {
          selected.clear();
        }
        inputs.forEach(i => { i.checked = i.value === 'all' ? selected.size === 0 : selected.has(i.value); });
        render();
      });
      inputs.push(input);
    }
    const count = words(c.filter.count, 'p', side, 'filter-count');
    if (count) { count.setAttribute('aria-live', 'polite'); countNodes.push(count); }
  }

  render();
}

export function renderContact(main) {
  const c = contact;
  if (!on(c)) {
    document.querySelector('.nav-links a[href="#contact"]')?.remove();
    return;
  }
  const inside = section(main, 'contact', c);
  const grid = el('div', 'contact-grid reveal', inside);
  const left = el('div', 'contact-copy', grid);
  words(c.title, 'h2', left);
  words(c.description, 'p', left);

  const directLinks = el('div', 'contact-direct-links', left);
  const a = words(c.email, 'a', directLinks, 'contact-email');
  if (a) a.href = `mailto:${c.email.address}`;
  if (on(c.artstation)) {
    const art = el('a', 'contact-social-link', directLinks);
    art.href = c.artstation.href;
    art.target = '_blank';
    art.rel = 'noopener noreferrer';
    art.append(icon('artstation', 18));
    words(c.artstation.label, 'span', art);
  }

  if (!on(c.form)) {
    grid.style.gridTemplateColumns = 'minmax(0, 1fr)';
    return;
  }

  const f = c.form;
  const form = el('form', 'contact-form', grid);
  css(form, {
    background: f.backgroundColor,
    border: `${f.borderWidth}px solid ${f.borderColor}`,
    'border-radius': `${f.borderRadius}px`,
    padding: f.padding,
    gap: f.gap,
    '--placeholder': f.input.placeholderColor,
    '--input-focus': f.input.focusColor,
  });

  for (const field of f.fields.filter(on)) {
    const wrap = el('div', field.fullWidth ? 'form-field full-width' : 'form-field', form);
    const label = words(mergeText(f.labelStyle, field.label), 'label', wrap);
    const input = el(field.type === 'textarea' ? 'textarea' : 'input', '', wrap);
    input.id = `contact-${field.name}`;
    input.name = field.name;
    if (label) label.htmlFor = input.id;
    input.setAttribute('aria-label', field.label?.text || field.name);
    if (field.type !== 'textarea') input.type = field.type;
    else input.rows = field.rows || 5;
    input.required = !!field.required;
    input.placeholder = field.placeholder || '';
    input.maxLength = field.maxLength || 5000;
    if (field.autocomplete) input.autocomplete = field.autocomplete;
    type(input, mergeText(f.inputStyle, field.inputStyle || {}));
    css(input, {
      background: f.input.backgroundColor,
      border: `${f.input.borderWidth}px solid ${f.input.borderColor}`,
      'border-radius': `${f.input.borderRadius}px`,
      padding: f.input.padding,
    });
  }

  const honey = el('input', 'honeypot', form);
  honey.name = 'company_website';
  honey.tabIndex = -1;
  honey.autocomplete = 'off';
  honey.setAttribute('aria-hidden', 'true');

  let submit;
  if (on(f.submit)) {
    submit = el('button', 'button full-width', form);
    submit.type = 'submit';
    submit.setAttribute('aria-label', f.submit.label.text || 'Submit');
    words(f.submit.label, 'span', submit);
    buttonStyle(submit, f.submit);
  }

  words(f.note, 'p', form, 'full-width');
  const status = words(f.status, 'p', form, 'form-status full-width');
  if (status) {
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
  }
  const say = message => { if (status) status.textContent = message; };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (honey.value || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    delete values.company_website;

    if (f.mode === 'gmail' || f.mode === 'mailto') {
      const body = Object.entries(values).map(([key, value]) => `${key}: ${value}`).join('\n\n');
      if (f.mode === 'gmail') {
        const params = new URLSearchParams({ view: 'cm', fs: '1', to: f.recipient, su: f.subject, body });
        say(f.messages.gmail);
        location.assign(`https://mail.google.com/mail/?${params}`);
        return;
      }
      location.href = `mailto:${f.recipient}?subject=${encodeURIComponent(f.subject)}&body=${encodeURIComponent(body)}`;
      say(f.messages.composing);
      return;
    }

    if (!f.endpoint || !/^https:\/\//i.test(f.endpoint)) {
      say(f.messages.missingEndpoint);
      return;
    }
    if (submit) submit.disabled = true;
    say(f.messages.sending);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), f.timeoutMs);
    try {
      const body = f.endpointFormat === 'form' ? new URLSearchParams(values) : JSON.stringify(values);
      const response = await fetch(f.endpoint, {
        method: 'POST',
        body,
        signal: controller.signal,
        headers: { Accept: 'application/json', ...(f.endpointFormat === 'json' ? { 'Content-Type': 'application/json' } : {}) },
      });
      if (!response.ok) throw new Error('Submission failed');
      say(f.messages.success);
      form.reset();
    } catch {
      say(f.messages.error);
    } finally {
      clearTimeout(timer);
      if (submit) submit.disabled = false;
    }
  });
}
