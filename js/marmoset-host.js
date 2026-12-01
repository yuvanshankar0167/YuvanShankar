// An isolated frame gives each model independent native Marmoset global options.
const status = document.getElementById('status');
let viewer;
let config;
function message(text) {
  status.hidden = text?.enabled === false;
  status.textContent = text?.text || '';
  for (const key of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textTransform', 'textDecoration', 'textAlign', 'color', 'opacity']) {
    if (text?.[key] != null) status.style[key] = text[key];
  }
}
try {
  config = JSON.parse(decodeURIComponent(location.hash.slice(1)));
  if (!/^https?:$/.test(new URL(config.src).protocol)) throw new Error('Invalid scene URL');
  const c = config.options;
  if (!/^https?:$/.test(new URL(c.scriptURL).protocol)) throw new Error('Invalid library URL');
  document.body.style.background = config.background;
  document.body.style.fontFamily = config.fontFamily;
  for (const font of (config.fonts || []).filter(font => font.enabled !== false)) {
    const face = new FontFace(font.family, `url("${font.src}")`, { weight: font.weight || '400', style: font.style || 'normal', display: 'swap' });
    document.fonts.add(face); face.load().catch(() => {});
  }
  message(config.loading);
  const script = document.createElement('script');
  script.src = c.scriptURL; script.async = true;
  script.onerror = () => message(config.error);
  script.onload = () => {
    try {
      const api = window.marmoset;
      if (!api?.embed) throw new Error('Marmoset unavailable');
      api.transparentBackground = !!c.transparentBackground;
      api.noUserInterface = !!c.noUserInterface;
      if (c.hostURL) api.hostURL = c.hostURL;
      if (c.hostImage) api.hostImage = c.hostImage;
      if (c.dataLocale) api.dataLocale = c.dataLocale;
      viewer = api.embed(config.src, {
        width: c.width,
        height: c.height,
        autoStart: !!c.autoStart,
        fullFrame: !!c.fullFrame,
        pagePreset: !!c.pagePreset,
        ...(c.thumbnailURL ? { thumbnailURL: c.thumbnailURL } : {}),
      });
      status.hidden = true;
    } catch { message(config.error); }
  };
  document.head.append(script);
} catch {
  message(config?.error || { text: 'The Marmoset viewer configuration is invalid.' });
}
window.addEventListener('pagehide', () => viewer?.unload?.());
