import { prepareImage } from './media-loading.js?v=5';

export const on = value => value != null && value.enabled !== false;

export const el = (tag, className, parent) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (parent) parent.append(node);
  return node;
};

export const css = (node, values = {}) => {
  for (const [key, value] of Object.entries(values)) {
    if (value != null) node.style.setProperty(key, String(value));
  }
  return node;
};

export function type(node, config = {}) {
  for (const key of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textTransform', 'textDecoration', 'textAlign', 'color', 'opacity']) {
    if (config[key] != null) node.style[key] = config[key];
  }
  return node;
}

export function words(config, tag = 'p', parent, className = '') {
  if (!on(config)) return null;
  const node = el(tag, className, parent);
  node.textContent = config.text ?? '';
  return type(node, config);
}

export function gradient(colors, angle = 135) {
  const list = Array.isArray(colors) ? colors.filter(Boolean) : [colors || 'transparent'];
  return list.length > 1 ? `linear-gradient(${angle}deg, ${list.join(', ')})` : list[0] || 'transparent';
}

export function paint(parent, config) {
  if (!on(config)) return;
  parent.style.background = gradient(config.background, config.backgroundAngle);
  if (on(config.image) && config.image.src) {
    const image = el('img', 'surface-image', parent);
    prepareImage(image, config.image.src, { hero: parent.classList.contains('hero') || parent.classList.contains('project-intro-art') });
    image.alt = config.image.alt || '';
    image.style.objectFit = config.image.fit || 'cover';
    image.style.objectPosition = config.image.position || 'center';
    image.style.opacity = config.image.opacity ?? 1;
    image.addEventListener('error', () => image.remove());
  }
  if (on(config.overlay)) {
    css(el('div', 'surface-overlay', parent), {
      background: gradient(config.overlay.background, config.overlay.backgroundAngle),
      opacity: config.overlay.opacity ?? 1,
    });
  }
}

const paths = {
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  linkedin: '<path d="M5 9v11M5 4v.1M10 20V9m0 5c0-6 9-6 9 0v6"/>',
  artstation: '<path d="m9 3 11 18H5l-3-5h10L6 6m9-3 7 12h-5"/>',
  blender: '<ellipse cx="14" cy="13" rx="7" ry="6"/><circle cx="14" cy="13" r="2.5"/><path d="m3 4 8 4M1 9h8M2 17l7-7"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 5 10 8L22 5"/>',
  arrowRight: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  sketchfab: '<path d="M12 2.8 4 7.4v9.2l8 4.6 8-4.6V7.4L12 2.8Zm0 2.3 5.8 3.3L12 11.7 6.2 8.4 12 5.1Zm-6 5 5.1 2.9v5.9L6 16v-5.9Zm12 0V16l-5.1 2.9V13l5.1-2.9Z"/>',
  external: '<path d="M14 5h5v5M10 14 19 5M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
};

export function icon(name, size = 20, color = 'currentColor') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', color);
  svg.setAttribute('stroke-width', '1.65');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (paths[name]) svg.innerHTML = paths[name];
  else {
    const letters = { photoshop: 'Ps', maya: 'M', zbrush: 'Z', substance: 'Pt', unreal: 'UE', unity: 'Un' };
    const t = document.createElementNS(svg.namespaceURI, 'text');
    t.setAttribute('x', '12'); t.setAttribute('y', '16.5'); t.setAttribute('text-anchor', 'middle');
    t.setAttribute('fill', color); t.setAttribute('stroke', 'none'); t.setAttribute('font-size', '13.5'); t.setAttribute('font-weight', '600');
    t.textContent = letters[name] || String(name || '•').slice(0, 2);
    svg.append(t);
  }
  return svg;
}

export function iconList(config, parent) {
  if (!on(config)) return;
  const labeled = Boolean(config.showLabels);
  const list = el('div', labeled ? 'icon-list icon-list-labeled' : 'icon-list', parent);
  list.style.gap = `${config.gap ?? 10}px`;
  for (const item of (config.items || []).filter(on)) {
    const c = { ...config, ...item };
    const a = el(item.href ? 'a' : 'span', labeled ? 'tool-pill' : 'icon-tile', list);
    a.title = item.label;
    a.setAttribute('aria-label', item.label);
    if (item.href) {
      a.href = item.href;
      if (!/^mailto:/i.test(item.href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    }
    if (labeled) {
      css(a, {
        color: c.iconColor,
        background: c.backgroundColor,
        'border-radius': `${c.borderRadius}px`,
        border: `${c.borderWidth}px solid ${c.borderColor}`,
        '--hover-bg': c.hoverBackground,
        '--hover-color': c.hoverColor,
      });
      const badge = el('span', 'tool-pill-icon', a);
      badge.append(icon(item.icon, c.iconSize));
      const lbl = el('span', 'tool-pill-label', a);
      lbl.textContent = item.label;
    } else {
      css(a, {
        width: `${c.size}px`,
        height: `${c.size}px`,
        color: c.iconColor,
        background: c.backgroundColor,
        'border-radius': `${c.borderRadius}px`,
        border: `${c.borderWidth}px solid ${c.borderColor}`,
        '--hover-bg': c.hoverBackground,
        '--hover-color': c.hoverColor,
      });
      if (item.src) {
        const image = el('img', '', a); image.src = item.src; image.alt = ''; image.width = c.iconSize; image.height = c.iconSize;
      } else a.append(icon(item.icon, c.iconSize));
    }
  }
  return list;
}

export function buttonStyle(node, config) {
  css(node, {
    background: config.backgroundColor,
    color: config.color,
    border: `${config.borderWidth ?? 1}px solid ${config.borderColor || 'transparent'}`,
    'border-radius': `${config.borderRadius ?? 0}px`,
    padding: config.padding,
    '--hover-bg': config.hoverBackground,
    '--hover-color': config.hoverColor,
  });
}

export function observeReveals(root = document) {
  const nodes = root.querySelectorAll('.reveal');
  if (!nodes.length) return;
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    nodes.forEach(n => n.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
  nodes.forEach(n => io.observe(n));
}
