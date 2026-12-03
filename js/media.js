import { el, css, words, on, buttonStyle, icon } from './ui.js?v=4';
import { nearViewport, prepareImage, saveBandwidth } from './media-loading.js?v=4';
import site from '../config/site.js?v=4';

export function youtubeId(value) {
  if (/^[a-zA-Z0-9_-]{11}$/.test(value || '')) return value;
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    let id;
    if (host === 'youtu.be') id = url.pathname.split('/')[1];
    else if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      const parts = url.pathname.split('/');
      id = ['embed', 'shorts', 'live'].includes(parts[1]) ? parts[2] : url.searchParams.get('v');
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}

export function sketchfabId(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (/^[a-fA-F0-9]{32}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host !== 'sketchfab.com' && host !== 'skfb.ly') return null;
    const match = url.pathname.match(/([a-fA-F0-9]{32})(?:\/|$)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function renderSketchfab(parent, item, c) {
  const rawLink = String(item.url || item.modelId || '').trim();
  const id = sketchfabId(rawLink);
  const directUrl = /^https?:\/\/(?:www\.)?(?:sketchfab\.com|skfb\.ly)\//i.test(rawLink)
    ? rawLink
    : (id ? `https://sketchfab.com/models/${id}` : '');

  const holder = el('div', 'model-viewer sketchfab-card', parent);
  css(holder, {
    background: c.backgroundColor,
    border: `${c.borderWidth}px solid ${c.borderColor}`,
    'border-radius': `${c.borderRadius}px`,
  });

  if (id) {
    const stage = el('div', 'sketchfab-stage', holder);
    css(stage, { height: c.height, 'min-height': `${c.minHeight}px` });
    const frame = el('iframe', 'sketchfab-viewer', stage);
    const params = new URLSearchParams({
      ui_theme: 'dark',
      ui_infos: '0',
      ui_watermark_link: '0',
      ui_watermark: '0',
      dnt: '1',
    });
    frame.src = `https://sketchfab.com/models/${id}/embed?${params}`;
    frame.title = item.title?.text || 'Sketchfab 3D Model';
    frame.loading = 'lazy';
    frame.allow = 'autoplay; fullscreen; xr-spatial-tracking';
    frame.allowFullscreen = true;

    const bar = el('div', 'viewer-toolbar', holder);
    const hint = el('span', 'viewer-controls-hint', bar);
    hint.textContent = 'Interactive 3D viewer powered by Sketchfab · Drag to orbit · Scroll to zoom';
    const openLink = el('a', 'viewer-btn sketchfab-link-btn', bar);
    openLink.href = directUrl;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.append(icon('sketchfab', 16));
    const txt = el('span', '', openLink);
    txt.textContent = 'Open on Sketchfab';
    openLink.append(icon('external', 14));
    return;
  }

  const emptyBox = el('div', 'sketchfab-placeholder', holder);
  const badgeIcon = el('span', 'sketchfab-placeholder-icon', emptyBox);
  badgeIcon.append(icon('sketchfab', 34));

  if (directUrl) {
    const heading = el('p', 'sketchfab-placeholder-title', emptyBox);
    heading.textContent = item.title?.text || 'View 3D Model on Sketchfab';
    const sub = el('p', 'sketchfab-placeholder-desc', emptyBox);
    sub.textContent = 'Open this 3D asset directly in Sketchfab to orbit the mesh, inspect topology, and view PBR materials.';
    const btn = el('a', 'sketchfab-cta-btn', emptyBox);
    btn.href = directUrl;
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    const lbl = el('span', '', btn);
    lbl.textContent = 'Open on Sketchfab';
    btn.append(icon('external', 15));
  } else {
    const heading = el('p', 'sketchfab-placeholder-title', emptyBox);
    heading.textContent = 'Sketchfab 3D Link Ready';
    const sub = el('p', 'sketchfab-placeholder-desc', emptyBox);
    sub.textContent = `Paste your Sketchfab model URL in dist/config/project-data.js (inside "${item.id}" → url: 'https://sketchfab.com/3d-models/...') to display the live interactive 3D viewer here.`;
    const btn = el('a', 'sketchfab-cta-btn sketchfab-cta-secondary', emptyBox);
    btn.href = 'https://sketchfab.com/';
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    const lbl = el('span', '', btn);
    lbl.textContent = 'Go to Sketchfab';
    btn.append(icon('external', 15));
  }
}

export function vimeoId(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host !== 'vimeo.com' && host !== 'player.vimeo.com') return null;
    const match = url.pathname.match(/(?:video\/)?(\d{6,12})(?:\/|$)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function isDirectVideo(value) {
  return /\.(?:mp4|webm|mov|m4v|mkv)(?:[?#]|$)/i.test(String(value || '').trim());
}

function videoMimeType(path) {
  const clean = String(path || '').split(/[?#]/)[0].toLowerCase();
  if (clean.endsWith('.mp4') || clean.endsWith('.m4v')) return 'video/mp4';
  if (clean.endsWith('.webm')) return 'video/webm';
  if (clean.endsWith('.mov')) return 'video/quicktime';
  return '';
}

function renderYouTubeEmbed(card, ytId, item, c) {
  card.replaceChildren();
  const holder = el('div', 'youtube-holder', card);
  css(holder, { 'aspect-ratio': c.aspectRatio, background: c.backgroundColor });
  let loaded = false;
  function load(autoplay) {
    if (loaded) return;
    loaded = true;
    holder.replaceChildren();
    const frame = el('iframe', 'youtube-frame', holder);
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(c.player)) if (value != null) params.set(key, String(value));
    params.set('autoplay', autoplay ? '1' : '0');
    if (Number(c.player.loop) === 1 || item.loop) {
      params.set('loop', '1');
      params.set('playlist', ytId);
    }
    frame.src = `https://${c.privacyEnhanced ? 'www.youtube-nocookie.com' : 'www.youtube.com'}/embed/${ytId}?${params}`;
    frame.title = item.title?.text || 'YouTube video';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
  }
  if (c.clickToLoad && on(c.button)) {
    const poster = el('img', 'video-poster', holder);
    prepareImage(poster, item.poster || `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`);
    poster.alt = '';
    const play = el('button', 'button video-play', holder);
    play.type = 'button';
    play.setAttribute('aria-label', `${c.play.text || 'Play video'}: ${item.title?.text || 'YouTube video'}`);
    play.append(icon('play', 16));
    words(c.play, 'span', play);
    buttonStyle(play, c.button);
    play.addEventListener('click', () => load(true));
  } else {
    nearViewport(holder, () => load(false));
  }

  const bar = el('div', 'viewer-toolbar', card);
  const hint = el('span', 'viewer-controls-hint', bar);
  hint.textContent = 'Video showcase · Click play to stream embedded video';
  const openLink = el('a', 'viewer-btn sketchfab-link-btn', bar);
  openLink.href = `https://www.youtube.com/watch?v=${ytId}`;
  openLink.target = '_blank';
  openLink.rel = 'noopener noreferrer';
  openLink.append(icon('play', 14));
  const txt = el('span', '', openLink);
  txt.textContent = c.watch?.text || 'Watch on YouTube';
  openLink.append(icon('external', 14));
}

export function renderVideo(parent, item, c) {
  const rawLink = String(item.url || item.src || '').trim();
  const ytId = youtubeId(rawLink);
  const vmId = vimeoId(rawLink);

  const card = el('div', 'model-viewer video-card', parent);
  css(card, {
    background: c.backgroundColor,
    border: `${c.borderWidth}px solid ${c.borderColor}`,
    'border-radius': `${c.borderRadius}px`,
  });

  if (ytId) {
    renderYouTubeEmbed(card, ytId, item, c);
    return;
  }

  if (vmId) {
    const holder = el('div', 'youtube-holder', card);
    css(holder, { 'aspect-ratio': c.aspectRatio, background: c.backgroundColor });
    const frame = el('iframe', 'youtube-frame', holder);
    frame.src = `https://player.vimeo.com/video/${vmId}?dnt=1`;
    frame.title = item.title?.text || 'Vimeo video';
    frame.loading = 'lazy';
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;

    const bar = el('div', 'viewer-toolbar', card);
    const hint = el('span', 'viewer-controls-hint', bar);
    hint.textContent = 'Video showcase hosted on Vimeo';
    const openLink = el('a', 'viewer-btn sketchfab-link-btn', bar);
    openLink.href = rawLink;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.append(icon('play', 14));
    const txt = el('span', '', openLink);
    txt.textContent = 'Watch on Vimeo';
    openLink.append(icon('external', 14));
    return;
  }

  if (rawLink && isDirectVideo(rawLink)) {
    const holder = el('div', 'youtube-holder', card);
    css(holder, { 'aspect-ratio': c.aspectRatio, background: c.backgroundColor });
    const video = el('video', 'video-native', holder);
    video.controls = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.loop = Boolean(item.loop);
    video.muted = Boolean(item.muted || item.autoplay);
    if (video.muted) video.setAttribute('muted', '');
    video.preload = 'auto';
    if (item.poster) video.poster = item.poster;

    const sources = [rawLink, item.fallbackUrl].filter(Boolean);
    const sourceNodes = [];
    for (const srcUrl of sources) {
      const s = el('source', '', video);
      s.src = srcUrl;
      const mime = videoMimeType(srcUrl);
      if (mime) s.type = mime;
      sourceNodes.push(s);
    }

    // Automatic fallback to YouTube embed if local video files fail to load
    const fallbackYtId = youtubeId(item.externalUrl);
    if (fallbackYtId && sourceNodes.length) {
      sourceNodes[sourceNodes.length - 1].addEventListener('error', () => {
        renderYouTubeEmbed(card, fallbackYtId, item, c);
      }, { once: true });
    }

    video.load();

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (item.autoplay && !reducedMotion && !saveBandwidth()) {
      video.autoplay = true;
      nearViewport(holder, () => {
        video.play().catch(() => {});
      });
    }

    const bar = el('div', 'viewer-toolbar', card);
    const hint = el('span', 'viewer-controls-hint', bar);
    hint.textContent = item.loop
      ? '360° turntable video (H.264 MP4) · Looping playback · Use controls to pause, scrub, or expand fullscreen'
      : 'Video showcase · Use player controls for playback and fullscreen';

    const btnGroup = el('div', 'viewer-buttons', bar);

    const fsBtn = el('button', 'viewer-btn', btnGroup);
    fsBtn.type = 'button';
    fsBtn.append(icon('expand', 14));
    const fsTxt = el('span', '', fsBtn);
    fsTxt.textContent = 'Fullscreen';
    fsBtn.addEventListener('click', () => {
      if (video.paused) video.play().catch(() => {});
      if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });

    const openLink = el('a', 'viewer-btn sketchfab-link-btn', btnGroup);
    openLink.href = rawLink;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.append(icon('play', 14));
    const txt = el('span', '', openLink);
    txt.textContent = 'Open Full Video';
    openLink.append(icon('external', 14));

    if (item.externalUrl && /^https?:\/\//i.test(item.externalUrl)) {
      const extLink = el('a', 'viewer-btn', btnGroup);
      extLink.href = item.externalUrl;
      extLink.target = '_blank';
      extLink.rel = 'noopener noreferrer';
      const extTxt = el('span', '', extLink);
      extTxt.textContent = youtubeId(item.externalUrl) ? 'Watch on YouTube' : 'External Video Link';
      extLink.append(icon('external', 14));
    }
    return;
  }

  const isExternalUrl = /^https?:\/\//i.test(rawLink);
  const box = el('div', 'sketchfab-placeholder video-placeholder', card);
  if (item.poster) {
    const bg = el('img', 'video-placeholder-bg', box);
    prepareImage(bg, item.poster);
    bg.alt = '';
  }
  const inner = el('div', 'video-placeholder-content', box);
  const badgeIcon = el('span', 'sketchfab-placeholder-icon', inner);
  badgeIcon.append(icon('play', 30));

  if (isExternalUrl) {
    const heading = el('p', 'sketchfab-placeholder-title', inner);
    heading.textContent = item.title?.text || 'Watch Video Showcase';
    const sub = el('p', 'sketchfab-placeholder-desc', inner);
    sub.textContent = 'Open the video showcase to inspect the 3D prop turntable, silhouette reads, and weathered PBR materials in motion.';
    const btn = el('a', 'sketchfab-cta-btn', inner);
    btn.href = rawLink;
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    btn.append(icon('play', 15));
    const lbl = el('span', '', btn);
    lbl.textContent = 'Watch Video Showcase';
    btn.append(icon('external', 15));
  } else {
    const heading = el('p', 'sketchfab-placeholder-title', inner);
    heading.textContent = 'Video Showcase Link Ready';
    const sub = el('p', 'sketchfab-placeholder-desc', inner);
    sub.textContent = `Paste your YouTube, Vimeo, Google Drive, ArtStation, or .mp4/.webm video link in config/project-data.js (inside "${item.id}" → url: '...') to display the embedded video player here.`;
  }
}

export function renderMarmoset(parent, item, c) {
  const holder = el('div', 'model-viewer marmoset-holder', parent);
  css(holder, { background: c.backgroundColor, border: `${c.borderWidth}px solid ${c.borderColor}`, 'border-radius': `${c.borderRadius}px`, height: c.height, 'min-height': `${c.minHeight}px` });
  if (!item.src) { words(c.empty, 'p', holder, 'viewer-loading'); return; }
  if (!/\.mview(?:[?#]|$)/i.test(item.src)) { words(c.error, 'p', holder, 'viewer-error'); return; }
  const loading = words(c.loading, 'p', holder, 'viewer-loading');
  nearViewport(holder, () => {
    const options = { ...c.marmoset };
    if (saveBandwidth()) options.autoStart = false;
    for (const key of ['scriptURL', 'thumbnailURL', 'hostURL', 'hostImage', 'dataLocale']) {
      if (options[key]) options[key] = new URL(options[key], document.baseURI).href;
    }
    const payload = { src: new URL(item.src, document.baseURI).href, options, background: c.backgroundColor, error: c.error, loading: c.loading, fontFamily: site.theme.fontFamily, fonts: site.theme.fonts };
    const frame = el('iframe', 'marmoset-frame', holder);
    frame.title = item.title?.text || 'Marmoset 3D viewer';
    frame.allow = 'fullscreen'; frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = `marmoset.html#${encodeURIComponent(JSON.stringify(payload))}`;
    frame.addEventListener('load', () => loading?.remove(), { once: true });
  });
}
