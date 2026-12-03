import settings from '../config/performance.js?v=5';

export function prepareImage(image, src, { hero = false } = {}) {
  if (settings.enabled !== false) {
    if (settings.images.asyncDecode) image.decoding = 'async';
    image.loading = hero || !settings.images.lazyBelowFold ? 'eager' : 'lazy';
    image.fetchPriority = hero && settings.images.prioritizeHero ? 'high' : 'auto';
    const size = settings.images.dimensions[src];
    if (size) { image.width = size[0]; image.height = size[1]; }
  }
  image.src = src;
}

export function nearViewport(element, callback) {
  if (settings.enabled === false || !settings.embeds.lazy || !('IntersectionObserver' in window)) {
    callback();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, { rootMargin: settings.embeds.preloadMargin });
  observer.observe(element);
}

export function saveBandwidth() {
  const connection = navigator.connection;
  return settings.enabled !== false && settings.embeds.respectDataSaver && (connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType));
}
