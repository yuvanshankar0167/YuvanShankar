import { readdir, access, readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { youtubeId, vimeoId, isDirectVideo, sketchfabId } from '../dist/js/media.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const errors = [];
const warnings = [];
const configs = {};
async function asset(value, where) {
  if (!value || /^(https?:|mailto:|data:|#)/i.test(value)) return;
  try { await access(resolve(dist, value)); }
  catch { errors.push(`${where}: missing local file ${value}`); }
}
async function walk(value, path = '') {
  if (!value || typeof value !== 'object' || value.enabled === false) return;
  if (Array.isArray(value)) { await Promise.all(value.map((v, i) => walk(v, `${path}[${i}]`))); return; }
  for (const [key, item] of Object.entries(value)) {
    if (['src', 'heroImage', 'poster', 'fallbackUrl'].includes(key)) await asset(item, `${path}.${key}`);
    if (key === 'url' && typeof item === 'string' && item.startsWith('assets/')) await asset(item, `${path}.${key}`);
    if (key === 'href' && typeof item === 'string' && item.startsWith('assets/')) await asset(item, `${path}.${key}`);
    if (typeof item === 'object') await walk(item, `${path}.${key}`);
  }
}
for (const name of await readdir(resolve(dist, 'config'))) {
  if (!name.endsWith('.js')) continue;
  try {
    const module = await import(pathToFileURL(resolve(dist, 'config', name)).href);
    if (module.default) { configs[name] = module.default; await walk(module.default, name); }
  } catch (e) { errors.push(`${name}: ${e.message}`); }
}
for (const name of await readdir(resolve(dist, 'js'))) {
  if (!name.endsWith('.js')) continue;
  const result = spawnSync(process.execPath, ['--check', resolve(dist, 'js', name)], { encoding: 'utf8' });
  if (result.status !== 0) errors.push(`${name}: ${result.stderr || result.error?.message}`);
}
const projects = configs['project-data.js'] || [];
const ids = new Set();
for (const project of projects.filter(p => p.enabled !== false)) {
  if (!/^[a-z0-9-]+$/.test(project.id) || ids.has(project.id)) errors.push(`Project ID must be unique and lowercase URL-safe: ${project.id}`);
  ids.add(project.id);
  const categories = new Map();
  for (const cat of project.categories || []) {
    if (categories.has(cat.id)) errors.push(`${project.id}: duplicate category ${cat.id}`);
    categories.set(cat.id, new Set((cat.subcategories || []).map(s => s.id)));
    if (categories.get(cat.id).size !== (cat.subcategories || []).length) errors.push(`${project.id}: duplicate subcategory in ${cat.id}`);
  }
  const mediaIds = new Set();
  for (const media of (project.media || []).filter(m => m.enabled !== false)) {
    if (!media.id || mediaIds.has(media.id)) errors.push(`${project.id}: missing/duplicate media ID ${media.id}`);
    mediaIds.add(media.id);
    if (media.category && !categories.has(media.category)) warnings.push(`${project.id}/${media.id}: unknown category ${media.category}; displayed ungrouped`);
    if (media.subcategory && !categories.get(media.category)?.has(media.subcategory)) warnings.push(`${project.id}/${media.id}: unknown subcategory ${media.subcategory}; displayed ungrouped`);
    if (!['image', 'model', 'video', 'sketchfab', 'text'].includes(media.type)) errors.push(`${project.id}/${media.id}: unknown media type ${media.type}`);
    if (media.type === 'model' && !media.src) warnings.push(`${project.id}/${media.id}: add your Marmoset .mview file to src; the model slot is not configured yet.`);
    if (media.type === 'model' && media.src && !/\.(?:mview|fbx)(?:[?#]|$)/i.test(media.src)) errors.push(`${project.id}/${media.id}: model media requires a .fbx or Marmoset .mview file.`);
    if (media.type === 'video' && !(media.url || media.src)) warnings.push(`${project.id}/${media.id}: add your video link in url to enable the video showcase.`);
    if (media.type === 'video' && (media.url || media.src) && !youtubeId(media.url || media.src) && !vimeoId(media.url || media.src) && !isDirectVideo(media.url || media.src) && !/^https?:\/\//i.test(media.url || media.src)) errors.push(`${project.id}/${media.id}: video media needs a valid YouTube, Vimeo, HTTPS link, or .mp4/.webm path.`);
    if (media.type === 'sketchfab' && !media.url && !media.modelId) warnings.push(`${project.id}/${media.id}: add your Sketchfab model link in url to enable the live 3D embed.`);
    if (media.type === 'sketchfab' && (media.url || media.modelId) && !sketchfabId(media.url || media.modelId) && !/^https?:\/\/(?:www\.)?(?:sketchfab\.com|skfb\.ly)\//i.test(media.url || '')) errors.push(`${project.id}/${media.id}: Sketchfab item needs a valid Sketchfab URL or 32-character model ID.`);
  }
}
const form = configs['contact.js']?.form;
if (form?.enabled !== false && form?.mode === 'endpoint' && !/^https:\/\//.test(form.endpoint)) warnings.push('Contact endpoint mode needs a public HTTPS endpoint.');
for (const file of ['index.html', 'project.html', 'marmoset.html', 'css/styles.css', 'js/media.js', 'js/marmoset-host.js', 'assets/favicon.svg']) await asset(file, 'Required');
console.log(`Checked ${Object.keys(configs).length} config modules, application syntax, ${ids.size} projects, and enabled local asset paths.`);
for (const warning of warnings) console.warn('Warning:', warning);
for (const error of errors) console.error('Error:', error);
if (errors.length) process.exitCode = 1;
else console.log('All checks passed.');
