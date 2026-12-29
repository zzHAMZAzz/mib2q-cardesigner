// The page: load the originals, preview while choosing, build the SD card package.
import { isDeep, LIGHT_STYLES, litLook, buildParts, capTable, darkPaint, redOnly, DEFAULTS, driveShine, floorHere, lamps, MENU, optionsFor, rimsFor, startShine, doorPicture, FRAME, lowerUnits, materials, pageFor, paintTable, pictures, reflections, stockTint, swapGlass } from './build.js';
import { BOOT, bootFrames, bootLook, readAnimation } from './boot.js';
import { carPicture, flat, multiplied, viewsFor } from './carpics.js';
import { APP, cardNews, cardVersion, findUpdate, IN_CAR, install, original, restore, ownCard, update as updateCard, updateFromApp, watchPin } from './car.js';
import { CarFile } from './kzb.js';
import { DESIGNS, PAGES, LETTERS, lettering, placedFor, unpackFiles } from './menus.js';
import { makeParts, Pace, workers } from './pool.js';
import { MODELS } from './models.js';
import { customScript, makeZip } from './pack.js';
import { carPages, driveModes } from './pages.js';
import { Progress } from './progress.js';
import { greyOf } from './raster.js';
import { driveFloor, Preview } from './render.js';
import { clearFiles, loadFile, saveFile } from './store.js';
import { BUMPERS } from './bumpers.js';
import { EXTRAS, keepsChrome } from './extras.js';
import { isBeta, newer } from './versions.js';
import { RIMS } from './rims.js';
import { camber, DONOR, lowest, OWN, rimSize, SIZES } from './wheels.js';

const $ = (id) => document.getElementById(id);
const SWATCHES = [['Black', '#000000'], ['Dark grey', '#3c3f44'], ['Silver', '#a9adb2'], ['White', '#f6f6f4'],
  ['Dark blue', '#14223f'], ['Blue', '#1f4f9a'], ['Red', '#8a0f12'], ['Green', '#1f3a2c']];
const DEFAULT_DESIGN = 'halo';                  // the MMI starts with it the first time, then with the one chosen there
const MIRRORS = { body: 'body colour', alu: 'aluminium', black: 'black', own: 'own colour' };
const PICTURE_NAMES = { MAINWIZARD: 'Main menu', MEKKA_COMPASS: 'Navigation compass', OPS: 'Parking aid', ARA: 'Trailer assist' };
// every file the page knows, by its checksum: the cars' own, their boot animations and the A5's for its wheels. Some are the
// same for several cars (the A5's trailer assist), so a checksum can have several names
const KNOWN = new Map();
for (const [n, s] of [...Object.values(MODELS).flatMap((m) => [...Object.entries(m.sums), ...Object.entries(m.bootSums)]), [DONOR.name, DONOR.sha], [MENU.name, MENU.sha]]) KNOWN.set(s, [...new Set([...(KNOWN.get(s) || []), n])]);

let model, opts, originals = {}, car, pages, drive, preview, hasStock = false, picCache = [];

// ------------------------------------------------------------------ the worker: prepares, builds and checks in the background

const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
const hashes = {};                 // checksums asked for: number -> what waits for it
let hashed = 0, common = null;                   // common: what every worker gets at the start: wheels, bumpers, the own menus' fixed files
worker.onmessage = ({ data: m }) => {
  if (m.hashed) { hashes[m.hashed](m.sha); delete hashes[m.hashed]; }
  else if (m.designed || (m.error && m.of === 'design')) menusReady(m);
  else if (m.ready || (m.error && m.of === 'preview')) shapeReady(m);
};
/** one more worker, for building only */
function helper(m, o) {
  const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  const names = [...m.files, ...m.bootFiles, 'CARMENU_' + m.id, DONOR.name, MENU.name, 'CARMENU_' + RIMS[o.wheels]?.car];          // some rims come from another car's file
  w.postMessage({ ...common, add: Object.fromEntries(names.filter((n) => originals[n]).map((n) => [n, originals[n]])) });
  return w;
}
const made = { of: '', parts: new Map() };        // the finished parts of this look: a build that broke off goes on from there
const checksum = (bytes) => new Promise((ok) => { const id = ++hashed; hashes[id] = ok; worker.postMessage({ hash: bytes, id }); });

const carmenu = () => originals['CARMENU_' + model.id];
/** files that another mod has changed on this MMI (one for the parking camera, for example): they stay as they are, and the look goes
 *  on the other screens. Never the car menu's, which is the 3D car itself */
const left = new Set();
const canStay = (n) => !n.startsWith('CARMENU_') && Object.values(MODELS).some((m) => m.files.includes(n));
const staying = (m) => m.files.filter((n) => !originals[n] && left.has(n));
const complete = (m) => m.files.every((n) => originals[n] || left.has(n));
const stayText = (m) => { const s = staying(m).map((n) => PICTURE_NAMES[n.slice(0, n.lastIndexOf('_'))]); return s.length ? `${s.join(', ')}: changed by another mod on this MMI, stays as it is.` : ''; };

function saveOpts() { localStorage.setItem('a4carmenu.opts', JSON.stringify(opts)); }
function loadOpts() {
  try {
    const kept = JSON.parse(localStorage.getItem('a4carmenu.opts') || '{}'), o = { ...DEFAULTS, ...kept };
    if (kept.wheels && !kept.rimSize) o.rimSize = rimSize({ wheels: kept.wheels });      // from before sizes could be chosen: as it was
    if (!BUMPERS[o.bumpers]) o.bumpers = DEFAULTS.bumpers;
    o.menus = DESIGNS[o.menus] ? DEFAULT_DESIGN : 'off';                      // v1.9-beta1 to 8 let one choose the design here
    if (!MIRRORS[o.mirrors]) o.mirrors = DEFAULTS.mirrors;
    delete o.track; delete o.rims; delete o.rearLights; delete o.finish;  // options of v1.0, v1.1 and v1.5-beta2
    o.light = DEFAULTS.light; o.lightStrength = DEFAULTS.lightStrength;   // v1.5-beta5 let one choose them; not offered for now (docs/how-it-works.md)
    return o;
  } catch { return { ...DEFAULTS }; }
}

// ------------------------------------------------------------------ files

/** the rim size a car starts with: the Q models are larger */
const startSize = () => model.rims?.start || DEFAULTS.rimSize;
/** Audi's rims of the other cars for this one: [[design, the file it comes from, its name], ...]. The A4 gets the A5's with its tyre */
const others = () => [...(model.front ? [] : [['a5', DONOR.name, DONOR.label]]), ...rimsFor(model).map((k) => [k, 'CARMENU_' + RIMS[k].car, RIMS[k].label])];
const rimFile = (key) => others().find(([k]) => k === key)?.[1];

function listFiles(extra = {}) {
  $('fileList').innerHTML = '';
  for (const n of model.files) {
    const li = document.createElement('li');
    li.textContent = n + '.kzb';
    if (originals[n]) li.className = 'ok';
    else if (left.has(n)) li.textContent += ' (another mod\'s, stays as it is)';
    $('fileList').append(li);
  }
  for (const [, n, label] of others()) {
    const li = document.createElement('li');
    li.textContent = `${n}.kzb (optional: ${label} rims)`;
    li.className = originals[n] ? 'ok' : 'optional';
    $('fileList').append(li);
  }
  for (const n of model.bootFiles) {
    const li = document.createElement('li');
    li.textContent = n + '.canim (optional: boot animation)';
    li.className = originals[n] ? 'ok' : 'optional';
    $('fileList').append(li);
  }
  for (const [name, why] of Object.entries(extra)) {
    const li = document.createElement('li');
    li.className = 'bad';
    li.textContent = `${name}: ${why}`;
    $('fileList').append(li);
  }
}

/** once the page is running: which optional files could still be added, and files that were not recognised */
function showMissing(bad = {}) {
  const lines = Object.entries(bad).map(([n, why]) => `${n}: ${why}.`);
  const rims = others().filter(([, n]) => !originals[n]);
  if (rims.length) lines.push(`For the rims of the ${rims.map(([, , l]) => l).join(', ')}: ${rims.map(([, n]) => n + '.kzb').join(', ')}.`);
  const boot = model.bootFiles.filter((n) => !originals[n]);
  if (boot.length) lines.push(`For the boot animation: ${boot.map((n) => n + '.canim').join(' and ')}.`);
  if (!floorHere(originals, model)) lines.push(`For the own menus: ${MENU.name}.png.`);
  $('missing').hidden = IN_CAR || !lines.length;
  $('missingText').textContent = lines.join(' ') + ' Your other files stay loaded.';
}

async function addFiles(items) {
  const bad = {};
  for (const [name, bytes] of items) {
    if (name === 'left_out.txt') {           // from backup mode: what another mod has changed on that MMI
      for (const n of new TextDecoder().decode(bytes).split(/\s+/).filter(canStay)) left.add(n);
      continue;
    }
    const known = KNOWN.get(await checksum(bytes));
    if (!known && IN_CAR && canStay(name)) { left.add(name); continue; }
    if (!known) { bad[name] = 'not an original file of this firmware'; continue; }
    for (const n of known) originals[n] = bytes;
    worker.postMessage({ add: Object.fromEntries(known.map((n) => [n, bytes])) });
    for (const n of known) saveFile(n, bytes).catch(() => {});
  }
  // if this car's files are not all here but another car's are, that is the one
  const other = !IN_CAR && Object.values(MODELS).find(complete);
  if (!complete(model) && other) model = other;
  listFiles(bad);
  showMissing(bad);
  if (car && car.model === model) {        // the A5 file or the boot animations added later: the look itself stays as it is
    syncControls();
    repaint();                             // the pictures and the boot animation follow
    return;
  }
  showModel();
}

function showModelName() {
  $('model').value = model.id;
  $('modelHint').hidden = model.tried;
  $('modelHint').textContent = `The ${model.label} has not been tried in a car yet.`;
}
/** the page for the chosen car: its settings, or the list of files that are still missing */
function showModel() {
  localStorage.setItem('a4carmenu.car', model.id);
  showModelName();
  if (IN_CAR && !complete(model)) { loadFromCar(); listFiles(); }
  if (IN_CAR && complete(model) && loading !== model) $('carState').textContent = stayText(model);         // not the last car's
  if (complete(model)) { start(); return; }
  document.body.classList.remove('loaded');
  $('studio').classList.add('disabled');
  $('share').hidden = $('png').hidden = true;
  car = null;
  syncControls();
}

/** in the car: another car's file only when its rims are chosen (it is large) */
async function rimsFromCar(key) {
  const say = (s) => { $('wheelsHint').textContent = s; };
  const [, name, label] = others().find(([k]) => k === key), m = model;
  say(`Loading the ${label} rims from the MMI …`);
  try {
    const bytes = await original(name + '.kzb', (x) => say(`Loading the ${label} rims from the MMI: ${Math.round(100 * x)} %`));
    if (!bytes) { say(`${name}.kzb is not on the card.`); return; }
    await addFiles([[name, bytes]]);
    if (model !== m || !originals[name]) return;
    opts.wheels = key;
    update();
  } catch (e) { say(`Loading stopped: ${e.message}`); }
}

let loading = null;
/** in the car: this model's files from the SD card, then what the boot animation needs */
async function loadFromCar() {
  if (loading === model) return;
  const m = loading = model, say = (s) => { $('carState').textContent = s; };
  const need = [...m.files.map((n) => [n, '.kzb']), ...m.bootFiles.map((n) => [n, '.canim']), [MENU.name, '.png']].filter(([n]) => !originals[n]);
  if (complete(m)) need.splice(0, need.length, ...need.filter(([n]) => !left.has(n)));          // asked for already
  // sizes in MB: how much of the bar each file is
  const bar = new Progress($('loadBar'), m.files.map((n) => [n, { CARMENU: 6, MAINWIZARD: 1.5, ARA: 1, OPS: 0.7 }[n.split('_')[0]] || 0.2]), (n) => `Loading ${n}.kzb from the MMI`);
  const checks = [];                         // a file is checked while the next one loads
  try {
    for (const [n, end] of need) {
      if (model !== m) { if (loading === m) say(stayText(model)); return; }         // another car was chosen meanwhile, and its files are here already
      say(`Loading from the MMI: ${n}${end}`);
      const own = m.files.includes(n);
      if (own) bar.step(n);
      const bytes = await original(n + end, (x) => { if (own) bar.at(x); });
      if (bytes) checks.push(addFiles([[n, bytes]]));
      else if (m.files.includes(n)) throw new Error(`${n}${end} is not on the card`);
    }
    bar.at(1);
    if (loading === m) say('Checking the files');
    await Promise.all(checks);
    if (loading === m) say(stayText(model));
  } catch (e) {
    say(`Loading stopped: ${e.message}`);
  } finally {
    bar.stop(loading === m);                   // another car's bar may be in its place by now
    if (loading === m) loading = null;
  }
}

async function fromRepo() {
  const items = [];
  const all = Object.values(MODELS);
  for (const n of [...all.flatMap((m) => m.files), DONOR.name]) {
    const r = await fetch(`../files/${n}.orig.kzb`);
    if (r.ok) items.push([n, new Uint8Array(await r.arrayBuffer())]);
  }
  { const r = await fetch(`../files/${MENU.name}.png`); if (r.ok) items.push([MENU.name, new Uint8Array(await r.arrayBuffer())]); }
  for (const n of all.flatMap((m) => m.bootFiles)) {
    const r = await fetch(`../files/${n}.canim`);
    if (r.ok) items.push([n, new Uint8Array(await r.arrayBuffer())]);
  }
  await addFiles(items);
}

// ------------------------------------------------------------------ preview

let cubes = {};                    // the reflection images: only gloss and bumpers change them
const cubesFor = (o) => ({ ...(cubes[o ? `${o.gloss} ${o.bumpers} ${(isDeep(o) || o.lit) && o.lightStyle}` : 'stock'] ||= reflections(car, o)), floor: floor ||= driveFloor() });
let floor;                         // drive select's

let shape = {}, shown = '', making = '';        // the meshes with the chosen wheels and bumpers; which of them the graphics card has, and which the worker is at
const shapeOf = (o) => `${model.id} ${o.wheels} ${o.rimSize} ${o.bumpers} ${o.chromeEmblems} ${o.tailpipes} ${o.quadTailpipes} ${o.blackOptic} ${o.quattro} ${o.noRearBadges} ${o.privacyGlass} ${camber(model, o.lowerCm, o.bumpers) ? o.lowerCm : ''}`;          // how low only matters where the wheels lean
/** asks the worker for the chosen wheels and bumpers, if the preview does not have them yet. One order at a time: a slider gives dozens of them,
 *  and in the car each takes seconds */
function askShape() {
  const want = shapeOf(opts);
  if (!preview.setBody) return;
  $('busy').hidden = shown === want;
  if (shown === want || making) return;
  making = want;
  worker.postMessage({ prepare: { car: model.id, opts: { wheels: opts.wheels, rimSize: opts.rimSize, bumpers: opts.bumpers, lowerCm: opts.lowerCm, chromeEmblems: opts.chromeEmblems, blackOptic: opts.blackOptic, noRearBadges: opts.noRearBadges, quattro: opts.quattro, tailpipes: opts.tailpipes, quadTailpipes: opts.quadTailpipes, privacyGlass: opts.privacyGlass } } });
}
/** the worker's answer. What has been chosen since is next */
function shapeReady({ ready: id, error, tires, glass, exterior, body, region }) {
  const made = making, want = car && shapeOf(opts);
  making = '';
  if (error && made === want) { $('busy').hidden = true; $('caption').textContent = 'No preview: ' + error; return; }
  if (!car) return;                          // another car was chosen, and its files are not here yet
  if (id === model.id && shown !== want) {
    shape = { Tires: tires, Glas: glass, Exterior: exterior }; shown = made;
    if (!comparing) setShape(shape);
    preview.setBody('look', body, region);
    repaint();
  }
  askShape();
}

const setShape = (meshes) => { for (const [name, m] of Object.entries(meshes)) preview.setMesh(name, m); };

let comparing = false, picturesLater = 0;
/** the 3D car in this look at once, the pictures a moment later */
function repaint() {
  if (!car || !shown || comparing) return;
  preview.paint('look', paintTable(opts), opts.blackOptic ? FRAME : 1, capTable(opts));
  preview.setLook({ materials: materials(car, opts), dy: car.rideHeight() - lowerUnits(opts, model), driveRefl: driveShine(car, opts), lights: lamps(car, opts), ...cubesFor(opts) });
  clearTimeout(picturesLater);
  picturesLater = setTimeout(() => { if (comparing) return; showPage(opts); showDrive(); drawPictures(opts); picturesLater = setTimeout(() => { showBoot(opts); showMenus(); }, 250); }, 200);
}

// ------------------------------------------------------------------ the car menu's pages

let pageId = '0_Default_Position';
let overlayCache = {};
/** the interior with its ambient lights on, as Materials/Ambientlight_overlay adds them; here all in red */
const AMBIENT = [1, 0.07, 0.05];
function ambient(off, light) {
  const n = off.width * off.height, data = new Uint8Array(4 * n), c0 = off.channels, c1 = light.channels;
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let c = 0; c < c1; c++) sum += light.data[c1 * i + c];
    for (let c = 0; c < 3; c++) data[4 * i + c] = Math.min(255, off.data[c0 * i] + AMBIENT[c] * sum);
    data[4 * i + 3] = off.data[c0 * i + c0 - 1];
  }
  return { width: off.width, height: off.height, channels: 4, data };
}
function showPage(o) {
  const page = pages.find((p) => p.id === pageId);
  preview.setPage?.(pageFor(page, o, model), page.overlays.filter((l) => !(o && l.retouch)).map(({ img: name, x, y, turn, scale, light }) => {
    let img = overlayCache[name] ||= flat(car.image(name).img);
    if (light) img = overlayCache[light] ||= ambient(img, car.image(light).img);
    return { x, y, turn, scale, img: o && model.doors[name] ? { ...img, data: doorPicture(img, model.doors[name], o) } : img };
  }));
}
function showDrive(stock) {
  const red = stock !== true && darkPaint(opts);
  preview.setDrive?.(drive[$('mode').value].map(([name, x, y, kind]) => {
    let img = overlayCache[name] ||= flat(car.image(name).img);
    if (red && kind === 'top') img = overlayCache[name + ' red'] ||= redOnly(img);
    return { img, x, y, kind };
  }));
}
function setView(v) {
  markSeg('views', v);
  $('page').hidden = v !== 'carMenu';
  $('mode').hidden = v !== 'driveSelect';
  $('caption').textContent = v === 'carMenu'
    ? "The car menu's pages as the MMI builds them; its list of settings is on the left. Drag to turn the car."
    : "The MMI's own 3D model, materials and lights. Drag to turn the car.";
  $('png').hidden = v !== 'orbit' || $('share').hidden;
}

/** pixels of a picture (RGB or RGBA) onto its canvas */
function show(canvas, img, px) {
  const { width, height, channels: ch } = img, kept = multiplied(img);           // the canvas wants colours that are not multiplied with the alpha
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    for (let c = 0; c < 3; c++) rgba[4 * i + c] = kept && px[4 * i + 3] ? (255 * px[ch * i + c]) / px[4 * i + 3] : px[ch * i + c];
    rgba[4 * i + 3] = ch === 4 ? px[4 * i + 3] : 255;
  }
  canvas.getContext('2d').putImageData(new ImageData(rgba, width, height), 0, 0);
}
/** the pictures of the car on the other screens in this look, or Audi's (o: null) */
function drawPictures(o) {
  const take = (look) => look && preview.photographer(car, viewsFor(model, look.bumpers), look.blackOptic && !keepsChrome(model, look));
  const all = (camera, which) => { for (const p of picCache.filter(which)) show(p.canvas, p.img, o ? carPicture(camera, model, p, o.blackOptic) : p.img.data); };
  if (!o || !isDeep(o)) return all(take(o), () => true);
  const small = (p) => p.kind === 'top' || p.kind === 'rear', wear = (look) => preview.setLook({ materials: materials(car, look), ...cubesFor(look) });
  all(take(o), (p) => !small(p));
  wear(litLook(o));                                      // as pictureCamera does for the SD card's files
  all(take(litLook(o)), small);
  wear(o);
}

// ------------------------------------------------------------------ the own menus

let design = Object.keys(DESIGNS)[0];             // the one in the picture, only to look at: which one is on is chosen in the MMI
/** the designs' own typefaces, as the MMI gets them */
function typefaces(pack) {
  const f = new FontFace('Own menus', unpackFiles(pack)['fonts.ttf']); document.fonts.add(f); return f.load();
}
let designing = null, designNext = false;        // the look that the worker draws the main menu for; has it changed since?
/** the main menu in one of the designs. Drawn as for the card, which takes a second or two (in the car minutes: there only the package gets it) */
function showMenus() {
  const on = opts.menus !== 'off' && floorHere(originals, model) && !IN_CAR && !!shown;
  $('menusBox').hidden = !on;
  if (!on) return;
  const there = $('menusBox').dataset.of === lookKey();
  $('menusCaption').textContent = `Main menu, ${DESIGNS[design].label} (${Object.keys(DESIGNS).indexOf(design) + 1} of ${LETTERS.length})${there ? '' : ': drawing …'}`;
  if (designing) { designNext = true; return; }
  if (there) return;
  designing = lookKey(); designNext = false;
  worker.postMessage({ design: { car: model.id, opts: { ...opts, menus: design } } });
}
const lookKey = () => JSON.stringify([model.id, { ...opts, menus: design }]);
function menusReady({ pictures: made, places, error }) {
  const key = designing, [id, look] = JSON.parse(key); designing = null;
  if (designNext) { designNext = false; if (key !== lookKey()) { showMenus(); return; } }          // something else was chosen meanwhile: that one
  if (error) { $('menusCaption').textContent = 'The main menu could not be drawn: ' + error; return; }
  if (id !== model.id || look.menus !== design) return;
  const wide = model.screen?.w || 1024, mid = wide / 2, f = placedFor(wide); $('menusCanvas').width = wide;          // f(1024's, the A3's 800's), the numbers of OwnList and its designs
  const g = $('menusCanvas').getContext('2d'), { letter } = DESIGNS[look.menus];
  const put = (img, x = 0, y = 0, tint = null) => {
    const n = img.width * img.height, rgba = new Uint8ClampedArray(4 * n), ch = img.channels;
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) rgba[4 * i + c] = tint ? tint[c] : img.data[ch * i + c]; rgba[4 * i + 3] = ch === 4 ? img.data[ch * i + 3] : 255; }
    const c = new OffscreenCanvas(img.width, img.height); c.getContext('2d').putImageData(new ImageData(rgba, img.width, img.height), 0, 0); g.drawImage(c, x, y);
  };
  if (letter === 'k') { g.fillStyle = '#000'; g.fillRect(0, 0, wide, 480); } else if (letter !== 'i') put(made[letter + '_menu']);
  if (letter === 'c') put(made.c_lamp_tail, ...places.c_lamp_tail);
  const word = (s, x, y, size, alpha, align = 'left') => { g.globalAlpha = alpha; g.font = `${size}px 'Own menus', Archivo, sans-serif`; s = lettering(s, letter, size < 34); g.textAlign = align; g.fillText(s, x, y); const w = g.measureText(s).width; g.globalAlpha = 1; return w; };
  g.fillStyle = '#fff';
  const [first, ...rest] = ['Car', 'Sound', 'Radio', 'Media', 'Telephone'], red = '#f50537';
  if (letter === 'd') { [first, ...rest].slice(0, 3).forEach((s, i) => { const a = (15 * i * Math.PI) / 180, z = i ? 23 : 46; word(s, f(700, 575) - f(338, 291) * Math.cos(a) - (i ? 14 : 26), 240 + f(338, 291) * Math.sin(a) + z * 0.35, z, [1, 0.7, 0.4][i], 'right'); }); g.fillStyle = red; g.fillRect(f(700, 575) - f(338, 291) + 6, 210, 6, 60); }
  else if (letter === 'f') { g.fillStyle = red; word(first.toUpperCase(), mid, 219, 250, 1, 'center'); put(made.f_car, f(120, 30), 34); g.fillRect(mid - 272, 420, 50, 3); }
  else if (letter === 'g') {
    const large = f(440, 350), slim = (wide - large - 4 * 5) / 4;
    [first, ...rest].forEach((s, i) => {
      const w = i ? slim : large, x = i ? large + 5 + (i - 1) * (slim + 5) : 0;
      g.save(); g.beginPath(); g.rect(x, 0, w, 430); g.clip(); put(made['g_strip' + (i + 1)], x + (w - made.g_strip1.width) / 2); if (i) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, 0, w, 480); } g.restore(); g.fillStyle = '#fff';
      if (i) { g.save(); g.translate(x + w / 2 + 8, 412); g.rotate(-Math.PI / 2); word(s, 0, 0, 23, 0.85); g.restore(); } else word(s, x + 26, 398, 48, 1);
    });
    g.fillStyle = red; g.fillRect(0, 426, large, 4);
  }
  else if (letter === 'h') { put(made.h_view1, wide - made.h_view1.width); word(first, f(68, 48), 256, 46, 1); rest.forEach((s, i) => word(s, f(68, 48), 311 + 48 * i, 26, [0.8, 0.5, 0.26, 0.12][i])); g.fillStyle = red; g.fillRect(0, 206, 5, 68); }
  else if (letter === 'i') halo(g, put, word, made, places, [first, ...rest], wide, f);
  else if (letter === 'j') {          // as OwnList.scan
    const at = (n, tint) => { if (made['j_' + n]) put(made['j_' + n], ...places['j_' + n], tint); }, foot = places.j_foot3[0], colour = [245, 5, 55], x = foot;
    for (const n of ['part1', 'part2', 'part3']) at(n); at('cut3', colour); at('menu_tail'); at('menu_tail2');
    g.fillStyle = 'rgba(140,153,166,.5)'; g.fillRect(foot - 30, 391, wide - 2 * foot + 260, 1); shine(g, foot, 386, 45, 23, colour, 0.5); g.fillStyle = red; g.fillRect(foot - 1.5, 379, 3, 14); g.fillStyle = '#fff';
    let to = x + word(first, x, 432, 38, 1, 'center') / 2 + 40; rest.forEach((s, i) => { to += word(s, to, 432, 20, [0.75, 0.55, 0.4, 0.2][i]) + 40; });
  }
  else if (letter === 'k') {          // as OwnList.tunnel
    const colour = [245, 5, 55]; shine(g, f(560, 442), 182, 190, 115, colour, 0.3);
    for (let i = 8; i >= 0; i--) {
      const s = 9 / (9 + 5 * i), n = s > 0.45 ? 'k_frame' : 'k_small', z = s > 0.45 ? s : s / 0.32, [x, y] = places[n];
      g.save(); g.translate(f(560, 442) + x * z, 182 + y * z); g.scale(z, z); g.globalAlpha = i ? 0.34 * Math.sqrt(s) * Math.min(1, 9 - i) : 1; put(made[n], 0, 0, i ? [184, 204, 220] : colour); g.restore();
    }
    for (let i = 6; i >= 0; i--) for (const [n, z] of [['k_mark1', -0.95], ['k_mark2', 3.35]]) {          // as OwnList.roll, standing still
      const d = 9 + 5 * (i + 0.5), s = (1 / (d - 1) - 1 / (d + 1)) / (1 / 8 - 1 / 10), k = f(780, 640) * (1 / (d + 1) - s / 10), [x, y] = places[n];
      g.save(); g.translate(f(560, 442) + x * s + z * k, 182 + y * s + 1.74 * k); g.scale(s, s); g.globalAlpha = 0.5 * Math.sqrt(9 / d) * Math.min(1, (6.5 - i) / 2); put(made[n]); g.restore();
    }
    put(made.k_car, ...places.k_car); put(made.k_beam, ...places.k_beam, colour); g.fillStyle = '#fff';
    word(first, f(60, 40), 262, 54, 1); rest.slice(0, 3).forEach((s, i) => word(s, f(60, 40), 262 + [54, 90, 118][i], [25, 19, 15][i], [0.66, 0.42, 0.24][i]));
  }
  else if (letter === 'l') {          // as OwnList.above
    const colour = [245, 5, 55]; shine(g, f(830, 645), 230, f(310, 240), 150, colour, 0.15); for (const n of ['l_menu_tail', 'l_menu_low']) if (made[n]) put(made[n], ...places[n]);
    const c = new OffscreenCanvas(wide, 480), k = c.getContext('2d'), { width, height, data } = made.l_grain; const d = new OffscreenCanvas(width, height); d.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0); k.drawImage(d, 0, 0, wide, 480); g.drawImage(c, 0, 0);
    put(made.l_car, ...places.l_car); put(made.l_beam, ...places.l_beam, colour); if (made.l_car_tail) put(made.l_car_tail, ...places.l_car_tail);
    g.fillStyle = red; g.fillRect(f(614, 474), 206, 4, 48); g.fillStyle = '#fff'; word(first, f(640, 500), 250, 58, 1); rest.slice(0, 3).forEach((s, i) => word(s, f(640, 500), [299, 347, 395][i], 26, [0.75, 0.5, 0.26][i]));
  }
  else if (letter === 'b') { word(first, f(68, 48), 257, 50, 1); rest.slice(0, 3).forEach((s, i) => word(s, f(68, 48), [319, 359, 399][i], 25, [0.85, 0.6, 0.4][i])); g.fillStyle = red; g.fillRect(0, 208, 6, 64); }
  else {
    const low = letter !== 'c', y = low ? 402 : 48, size = low ? 40 : 30, w = word(first, mid, y, size, 1, 'center');
    let x = mid + w / 2 + (low ? 44 : 38); rest.forEach((s, i) => { x += word(s, x, y, 23, [0.75, 0.55, 0.4, 0.2][i]) + (low ? 44 : 38); });
    g.fillStyle = red; g.fillRect(mid - w / 2 - 10, y + 13, w + 20, 3);
  }
  $('menusBox').dataset.of = key; showMenus();
}

/** a soft light around x, y */
function shine(g, x, y, w, h, colour, much) {
  const soft = g.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, 1], [0.5, 0.38], [1, 0]].forEach(([at, a]) => soft.addColorStop(at, `rgba(${colour},${a * much})`));
  g.save(); g.translate(x, y); g.scale(w, h); g.fillStyle = soft; g.fillRect(-1, -1, 2, 2); g.restore();
}
/** Halo, as OwnHalo and OwnList in the MMI's part draw it: the ring with its light at the left, its mirror image in the floor, the car, the names */
function halo(g, put, word, made, places, [first, ...rest], width, f) {
  const [X, Y, R, floor] = [width / 2, 196, 180, 336], colour = [245, 5, 55], rgba = (a, c = colour) => `rgba(${c},${a})`, from = (165 * Math.PI) / 180;
  const ring = (y, turn) => {
    const lx = X + 0.6 * R * Math.cos(from), ly = y - turn * 0.6 * R * Math.sin(from), glow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    [[0, 0.31], [0.25, 0.23], [0.5, 0.12], [0.75, 0.03], [1, 0]].forEach(([at, a]) => glow.addColorStop(at, rgba(a)));
    g.save(); g.translate(lx, ly); g.scale(R * 1.8, R * 1.35); g.fillStyle = glow; g.fillRect(-1, -1, 2, 2); g.restore();
    // round the ring, brightest where the light is: how strong it is everywhere, and how much of it only there
    const stroke = (width, all, there, reach, c) => {
      const way = g.createConicGradient(-turn * from, X, y);
      for (let k = 0; k <= 48; k++) way.addColorStop(k / 48, rgba(all + there * Math.exp(-(((Math.PI * Math.min(k, 48 - k)) / 24 / reach) ** 2)), c));
      g.strokeStyle = way; g.lineWidth = width; g.beginPath(); g.arc(X, y, R, 0, 2 * Math.PI); g.stroke();
    };
    for (let w = 72; w > 6; w -= 4) stroke(w, 0.006, 0.012 + 0.035 * (1 - w / 72), 0.95, colour);
    stroke(5, 0.18, 0.8, 0.95, colour); stroke(4, 0, 1, 0.5, [255, 255, 255]);
  };
  g.fillStyle = '#000'; g.fillRect(0, 0, width, 480); ring(Y, 1);
  g.fillStyle = '#000'; g.fillRect(0, floor, width, 480 - floor);
  g.save(); g.beginPath(); g.rect(0, floor, width, 480 - floor); g.clip(); g.globalAlpha = 0.5; ring(2 * floor - Y, -1); g.restore();
  const fade = g.createLinearGradient(0, floor, 0, 451); fade.addColorStop(0, 'rgba(0,0,0,.1)'); fade.addColorStop(1, '#000'); g.fillStyle = fade; g.fillRect(0, floor, width, 480 - floor);
  put(made.i_menu_car, ...places.i_menu_car); put(made.i_menu_beam2, ...places.i_menu_beam2, colour);
  g.letterSpacing = '9px'; const wide = (s, x, size, alpha) => { g.fillStyle = '#fff'; word(s.toUpperCase(), x, size > 20 ? 426 : 421, size, alpha, 'center'); };
  const shine = g.createRadialGradient(0, 0, 0, 0, 0, 1); shine.addColorStop(0, rgba(0.34)); shine.addColorStop(0.5, rgba(0.13)); shine.addColorStop(1, rgba(0)); g.save(); g.translate(X, 414); g.scale(170, 60); g.fillStyle = shine; g.fillRect(-1, -1, 2, 2); g.restore();
  g.save(); g.translate(0, 431); g.scale(1, -0.65); g.translate(0, -426); wide(first, X, 34, 0.2); g.restore();
  wide(first, X, 34, 1); g.letterSpacing = '4px'; rest.slice(0, 2).forEach((s, i) => wide(s, X + [f(270, 210), f(440, 350)][i], 16, [0.6, 0.26][i])); g.letterSpacing = '0px';
}

// ------------------------------------------------------------------ the boot animation

const haveBoot = () => model.bootFiles.length > 0 && model.bootFiles.every((n) => originals[n]);
let bootRun = 0;       // the running playback
/** draws the boot animation; play: from the start, otherwise only its last picture */
function showBoot(o, play = false) {
  const on = haveBoot() && !!BOOT[opts.boot];
  $('bootBox').hidden = !on;
  cancelAnimationFrame(bootRun);
  if (!on) return;
  if (o && !shown) return;         // not ready yet
  const anim = o ? bootLook(originals, model, o.boot, preview.photographer(car, viewsFor(model, o.bumpers), o.blackOptic && !keepsChrome(model, o))) : readAnimation(originals[model.boot[opts.boot]]);
  const { order, duration, alpha } = bootFrames(anim), { w: W, h: H } = anim.images[0], g = $('bootCanvas').getContext('2d');
  Object.assign($('bootCanvas'), { width: W, height: H });        // the A3's screen is narrower
  for (const l of order) {
    l.canvas = new OffscreenCanvas(l.img.w, l.img.h);
    l.canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(l.img.data), l.img.w, l.img.h), 0, 0);
  }
  const draw = (t) => {
    g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (const l of order) { g.globalAlpha = alpha(l, t); g.drawImage(l.canvas, l.x - l.img.w / 2, l.y - l.img.h / 2); }
  };
  if (!play) { draw(duration); return; }
  const t0 = performance.now();
  const step = () => { const t = performance.now() - t0; draw(t); if (t < duration) bootRun = requestAnimationFrame(step); };
  step();
}

let frame = 0;
function update() {
  saveOpts();
  syncControls();
  if (!car) return;
  askShape();
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(repaint);
}

function start() {
  document.body.classList.add('loaded');
  $('forget').hidden = false;
  car = new CarFile(swapGlass(carmenu(), model), model);
  opts = optionsFor(model, opts);
  pages = carPages(car); drive = driveModes(car);
  $('page').replaceChildren(...pages.map(({ id, label }) => new Option(label, id)));
  if (!pages.some((p) => p.id === pageId)) pageId = pages[0].id;
  $('page').value = pageId;
  shown = ''; cubes = {}; hasStock = false; overlayCache = {};
  if (!preview) try {
    preview = new Preview($('gl'));
    // a phone may take the graphics card's memory back while another app is in front
    $('gl').addEventListener('webglcontextlost', (e) => e.preventDefault());
    $('gl').addEventListener('webglcontextrestored', () => { preview.setUp(); if (car) start(); });
  } catch (e) {
    $('gl').replaceWith(Object.assign(document.createElement('p'), { textContent: 'No preview: ' + e.message }));
    preview = { setLook() {}, setView() {}, draw() {} };
  }
  preview.setMeshes?.(Object.fromEntries(['Exterior', 'Glas', 'Interior', 'Tires'].map((m) => [m, car.mesh(m)])));
  const rgb = car.image('ATLAS_RGB').img, sh = car.image(car.exists('/Resource Files/Images/Car_Tex/Schatten.png') ? 'Car_Tex/Schatten.png' : 'Car_Tex/car_Schatten.png').img;
  if (preview.look) preview.look.materials = null;          // nothing is drawn before the paint is there
  preview.setLook({ ...cubesFor(opts), lights: lamps(car, opts), drivePose: car.drivePose(), screen: model.screen, driveRefl: driveShine(car, opts), atlasRGB: { w: rgb.width, h: rgb.height, data: rgb.data }, shadow: { w: sh.width, h: sh.height, data: greyOf(sh) } });
  const pic = (name) => car.image(name).img;
  preview.setScene?.({ grid: car.mesh('newGrid'), reflection: car.mesh('Reflection'), slant: car.slantOf('grid_new'),
    images: { grid: pic('Gridtexture/grid_new.png'), horizon: pic('Gridtexture/horizon_new.png'), shade: pic('Overlays_AU491/WeicheMaske2.png'), shadow: sh, pole: pic('Overlays_AU491/Saule_rechts.png') } });
  showDrive();
  if (!preview.ready) { preview.enableOrbit?.(setView); preview.ready = true; }

  $('pics').innerHTML = '';
  picCache = [];
  for (const name of Object.keys(model.pictures)) {
    if (!originals[model.fileOf[name]]) continue;
    for (const p of pictures(originals[model.fileOf[name]], model, name)) {
      const fig = document.createElement('figure');
      const c = document.createElement('canvas');
      c.width = p.img.width; c.height = p.img.height;
      fig.append(c, Object.assign(document.createElement('figcaption'), { textContent: PICTURE_NAMES[name] }));
      if (p.img.width > 300 && name !== 'MAINWIZARD') fig.className = 'wide';
      $('pics').append(fig);
      picCache.push({ ...p, canvas: c });
    }
  }
  $('stays').hidden = !($('stays').textContent = stayText(model));
  $('studio').classList.remove('disabled');
  $('share').hidden = !preview.snapshot;
  $('png').hidden = !preview.cutout || preview.viewName !== 'orbit';
  setView(preview.viewName || 'driveSelect');
  update();
}

// ------------------------------------------------------------------ controls

function markSeg(id, v) {
  for (const b of $(id).querySelectorAll('button')) {
    b.classList.toggle('on', b.dataset.v === v);
    b.setAttribute(id === 'views' ? 'aria-selected' : 'aria-pressed', String(b.dataset.v === v));
  }
}

function syncControls() {
  $('paint').value = opts.paint;
  const preset = SWATCHES.find(([, hex]) => hex === opts.paint);
  $('paintHex').textContent = preset ? preset[0] : opts.paint.toUpperCase();
  for (const b of $('swatches').children) b.classList.toggle('on', b.dataset.v ? b.dataset.v === opts.paint : !preset);
  $('gloss').value = opts.gloss; $('glossOut').textContent = Math.round(opts.gloss * 100) + ' %';
  $('shine').value = opts.shine ?? startShine(opts.paint); $('shineOut').textContent = Math.round($('shine').value * 100) + ' %';
  $('blackOptic').checked = opts.blackOptic;
  $('deepField').hidden = !isDeep({ ...opts, deepBlack: true });       // a black paint only
  $('deepBlack').checked = opts.deepBlack;
  markSeg('mirrors', opts.mirrors);
  $('mirrorOwn').hidden = opts.mirrors !== 'own'; $('mirrorColour').value = opts.mirrorColour; $('mirrorHex').textContent = opts.mirrors === 'own' ? opts.mirrorColour.toUpperCase() : '';
  $('mirrorOwn').querySelector('.swatch').style.background = opts.mirrorColour;
  const stock = $('wheels').querySelector('[data-v=a4]'), from = rimFile(opts.wheels), haveDonor = !from || !!originals[from];
  stock.textContent = `${model.label.split(' ')[0]} (stock)`;
  for (const b of $('otherRims').querySelectorAll('button')) { const n = rimFile(b.dataset.v); b.hidden = !n; b.disabled = !IN_CAR && !originals[n]; }
  Object.assign($('rimSize'), { min: (model.rims || SIZES).min, max: (model.rims || SIZES).max });
  $('bumpersField').hidden = !model.bumpers;
  for (const b of $('boot').querySelectorAll('button')) { b.hidden = b.dataset.v !== 'off' && !model.boot[b.dataset.v]; if (b.dataset.v !== 'off') b.textContent = model.bootLabels?.[b.dataset.v] || BOOT[b.dataset.v].label; }
  $('bootField').hidden = !model.bootFiles.length; $('boot').classList.toggle('two', Object.keys(model.boot).length > 2);
  if (car && !haveDonor) opts.wheels = 'a4';       // not before the files are loaded
  markSeg('wheels', opts.wheels); markSeg('otherRims', opts.wheels);
  $('wheelsHint').textContent = OWN[opts.wheels]
    ? 'Modelled for this project, on all screens.'
    : RIMS[opts.wheels] || opts.wheels === 'a5' ? `Audi's rim of the ${others().find(([k]) => k === opts.wheels)?.[2]} on your car, on all screens.` : "Audi's design for this car, on all screens.";
  const lack = others().filter(([, n]) => !originals[n]);
  $('otherHint').textContent = IN_CAR ? (lack.length ? "The first time, a car's file is loaded from the MMI (about 6 MB)." : '')
    : lack.length ? `Need the car menu files of those cars (${lack.map(([, n]) => n + '.kzb').join(', ')}): backup mode copies them to a4carmenu_backup/. Older backups do not have them.` : '';
  $('rimSize').value = opts.rimSize; $('rimOut').textContent = `${opts.rimSize}″`;
  if (car && !haveBoot()) opts.boot = 'off';
  markSeg('bumpers', opts.bumpers);
  markSeg('lightStyle', opts.lightStyle);
  $('lightStyleField').hidden = !isDeep(opts);
  $('bumpers').querySelector('[data-v=sfront]').hidden = model.id !== 'AU492';
  $('extrasField').hidden = model.id !== 'AU492';
  $('privacyField').hidden = model.id !== 'AU492';
  for (const k of Object.keys(EXTRAS)) $(k).checked = opts[k];
  $('bumpersHint').textContent = { a4: "Audi's, as in the MMI's 3D model.", sline: "Front, grille and rear of model year 2019, modelled for this project.",
    sfront: "Front and grille of model year 2019; the rear stays Audi's.",
    rs4: 'Honeycomb grille, large intakes, oval tailpipes and wider wheel arches, modelled for this project.' }[opts.bumpers];
  markSeg('boot', opts.boot);
  for (const b of $('boot').querySelectorAll('button')) b.disabled = b.dataset.v !== 'off' && !haveBoot();
  $('bootHint').textContent = !haveBoot()
    ? `Needs ${model.bootFiles.join('.canim and ')}.canim: backup mode copies them to a4carmenu_backup/. Add them above.`
    : opts.boot === 'off' ? "The animation on your MMI stays as it is."
    : "The start-up animation with your paint, trim and ride height. Choose the lettering of your car.";
  const ready = floorHere(originals, model);
  if (car && !ready && !loading) opts.menus = 'off';
  $('menus').checked = opts.menus !== 'off'; $('menus').disabled = !ready;
  $('menusHint').textContent = !ready ? `Needs ${MENU.name}.png: backup mode copies it to a4carmenu_backup/. Add it above.`
    : 'Twelve designs with your car in them, for main menu, settings, drive select, radio and media. Choose one in the MMI: MENU, MMI settings, Design. It stays when you install another look.'
      + (opts.menus === 'off' ? '' : (model.screen ? ' Only for the firmware MHI2_ER_AU37x_P5089 (MU1326), and not yet seen in an A3.' : ' So far they have been seen in one car, an A4 Avant.') + ' Make the rescue card of this version first: older ones do not know these menus.');
  const ground = lowest(model, opts.bumpers).max;
  if (car) opts.lowerCm = Math.min(ground, opts.lowerCm);
  $('lowerCm').max = ground;
  $('lowerCm').value = opts.lowerCm; $('lowerOut').textContent = opts.lowerCm ? `${opts.lowerCm} cm${opts.lowerCm === ground ? ', on the ground' : ''}` : 'stock height';
  $('windowTint').min = stockTint(model);
  $('tintLabel').textContent = opts.privacyGlass && model.id === 'AU492' ? 'Rear window tint' : 'Window tint';
  $('windowTint').value = opts.windowTint; $('tintOut').textContent = opts.windowTint === stockTint(model) ? 'stock' : Math.round(opts.windowTint * 100) + ' %';
  // the sliders' bars, after their values are set
  for (const r of document.querySelectorAll('input[type=range]')) {
    r.style.setProperty('--p', `${(100 * (r.value - r.min)) / (r.max - r.min)}%`);
  }
}

function controls() {
  for (const [label, hex] of SWATCHES) {
    const b = document.createElement('button');
    b.title = label; b.dataset.v = hex; b.style.background = hex;
    b.setAttribute('aria-label', label);
    b.onclick = () => { opts.paint = hex; update(); };
    $('swatches').insertBefore(b, $('swatches').querySelector('.custom'));
  }
  $('paint').oninput = (e) => { opts.paint = e.target.value; update(); };
  for (const id of ['gloss', 'shine', 'rimSize', 'lowerCm', 'windowTint']) {
    $(id).oninput = (e) => { opts[id] = +e.target.value; update(); };
  }
  $('deepBlack').onchange = (e) => { opts.deepBlack = e.target.checked; update(); };
  $('blackOptic').onchange = (e) => { opts.blackOptic = e.target.checked; update(); };
  for (const [v, label] of [['a5', 'A5'], ...Object.entries(RIMS).map(([k, r]) => [k, r.label])]) { const b = document.createElement('button'); b.dataset.v = v; b.textContent = label; $('otherRims').append(b); }
  $('wheels').onclick = $('otherRims').onclick = (e) => {
    const v = e.target.dataset.v;
    if (!v || e.target.disabled) return;
    if (IN_CAR && rimFile(v) && !originals[rimFile(v)]) rimsFromCar(v); else { opts.wheels = v; update(); }
  };
  for (const k of Object.keys(EXTRAS)) $(k).onchange = (e) => {
    opts[k] = e.target.checked;
    // dark at once, so that one sees it; off again: as before
    if (k === 'privacyGlass') { if (opts[k]) { opts.tintBefore = opts.windowTint; opts.windowTint = 0.75; } else opts.windowTint = opts.tintBefore ?? DEFAULTS.windowTint; }
    update();
  };
  $('lightStyle').onclick = (e) => { if (e.target.dataset.v) { opts.lightStyle = e.target.dataset.v; update(); } };
  $('mirrors').onclick = (e) => { if (e.target.dataset.v) { opts.mirrors = e.target.dataset.v; update(); } };
  $('mirrorColour').oninput = (e) => { opts.mirrorColour = e.target.value; update(); };
  $('bumpers').onclick = (e) => { if (e.target.dataset.v) { opts.bumpers = e.target.dataset.v; update(); } };
  $('boot').onclick = (e) => { if (e.target.dataset.v && !e.target.disabled) { opts.boot = e.target.dataset.v; saveOpts(); syncControls(); showBoot(opts, true); } };
  $('menus').onchange = (e) => { opts.menus = e.target.checked ? DEFAULT_DESIGN : 'off'; saveOpts(); syncControls(); showMenus(); };
  $('menusNext').onclick = () => { const all = Object.keys(DESIGNS); design = all[(all.indexOf(design) + 1) % all.length]; showMenus(); };
  $('bootPlay').onclick = () => showBoot(opts, true);
  $('views').onclick = (e) => { if (e.target.dataset.v) { setView(e.target.dataset.v); preview.setView(e.target.dataset.v); } };
  $('model').append(...Object.values(MODELS).map((m) => new Option(m.label, m.id)));
  $('model').onchange = (e) => { model = MODELS[e.target.value]; opts.rimSize = startSize(); listFiles(); showMissing(); showModel(); };
  $('mode').onchange = () => showDrive();
  $('page').onchange = (e) => { pageId = e.target.value; showPage(opts); };
  $('reset').onclick = () => { opts = optionsFor(model, { ...DEFAULTS, rimSize: startSize() }); update(); };
  const cmp = $('compare');
  const swap = (on) => {
    if (!car || on === comparing || !shown) return;
    comparing = on;
    if (on) {
      if (!hasStock) { preview.setBody('stock', car.image('ATLAS').img.data, null); hasStock = true; }
      setShape({ Tires: car.mesh('Tires'), Exterior: car.mesh('Exterior'), Glas: (model.glassSwapped ? new CarFile(carmenu(), model) : car).mesh('Glas') });
      preview.paint('stock', paintTable(opts), 1);
      preview.setLook({ materials: materials(car, null), ...cubesFor(null), driveRefl: driveShine(car, null), lights: lamps(car, null), dy: car.rideHeight() });
      showDrive(true); showPage(null); drawPictures(null); showBoot(null);
    } else { showDrive(); setShape({ ...shape, ...(model.glassSwapped ? { Glas: car.mesh('Glas') } : {}) }); repaint(); }
  };
  cmp.onpointerdown = () => swap(true);
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) cmp.addEventListener(ev, () => swap(false));
  setView('driveSelect');
  window.addEventListener('resize', () => preview?.draw());

  const drop = $('drop');
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = async (e) => {
    e.preventDefault(); drop.classList.remove('over');
    await addFiles(await Promise.all([...e.dataTransfer.files].map(async (f) => [f.name, new Uint8Array(await f.arrayBuffer())])));
  };
  $('pick').onchange = async (e) => {
    const items = await Promise.all([...e.target.files].map(async (f) => [f.name, new Uint8Array(await f.arrayBuffer())]));
    e.target.value = '';                   // the same file can be chosen again
    await addFiles(items);
  };
  // files can also be dropped anywhere on the page, before and after the first ones are loaded
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', async (e) => {
    if (e.defaultPrevented) return;        // dropped on the field
    e.preventDefault();
    await addFiles(await Promise.all([...e.dataTransfer.files].map(async (f) => [f.name, new Uint8Array(await f.arrayBuffer())])));
  });
  $('fromRepo').onclick = fromRepo;
  $('build').onclick = build;
  $('share').onclick = sharePicture;
  $('png').onclick = savePng;
  $('forget').onclick = async () => { await clearFiles().catch(() => {}); location.reload(); };
}

// ------------------------------------------------------------------ a picture to share

/** the preview as it is now, large, with the car's name below: downloaded, or given to the phone's share sheet */
async function sharePicture() {
  const w = 1800, h = 1080, foot = 110, c = Object.assign(document.createElement('canvas'), { width: w, height: h + foot }), g = c.getContext('2d');
  g.fillStyle = '#121317'; g.fillRect(0, 0, w, h + foot);
  preview.snapshot(g, 0, 0, w, h);
  await document.fonts.ready;
  g.textBaseline = 'middle';
  g.fillStyle = '#d9dce1'; g.font = "640 44px 'Archivo', sans-serif"; g.fillText(`Audi ${model.label}`, 48, h + foot / 2);
  g.fillStyle = '#8f949c'; g.font = "480 28px 'Archivo', sans-serif"; g.textAlign = 'right'; g.fillText('wrngwrld.github.io/mmi-car-customizer', w - 48, h + foot / 2);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92)), name = `mmi-${model.key}-${opts.paint.slice(1)}.jpg`;
  const file = new File([blob], name, { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

/** the free view's car alone, large, on a transparent ground: downloaded as PNG */
async function savePng() {
  const { data, width, height } = preview.cutout(4000), c = Object.assign(document.createElement('canvas'), { width, height });
  c.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `mmi-${model.key}-${opts.paint.slice(1)}.png` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// ------------------------------------------------------------------ package

function summary(m, o) {
  return [m.label, `paint ${o.paint}`, `gloss ${o.gloss}`, `reflections ${o.shine ?? startShine(o.paint)}`, ...(isDeep(o) ? ['deep black', (LIGHT_STYLES[o.lightStyle] || LIGHT_STYLES.studio).label] : []), o.blackOptic ? 'black optic' : 'chrome trim',
    ...(o.mirrors === 'body' ? [] : [`mirror caps ${o.mirrors === 'own' ? o.mirrorColour : MIRRORS[o.mirrors]}`]),
    `${OWN[o.wheels] || RIMS[o.wheels]?.label || (o.wheels === 'a4' ? 'stock' : o.wheels.toUpperCase())} rims, ${rimSize(o, m.rims)} inch`, ...(o.bumpers === 'a4' ? [] : [`${BUMPERS[o.bumpers]} bumpers`]), ...Object.keys(EXTRAS).filter((k) => o[k]).map((k) => EXTRAS[k]),
    `${o.lowerCm} cm lower`, `windows ${o.windowTint}`, ...(BOOT[o.boot] ? [`boot animation ${m.bootLabels?.[o.boot] || BOOT[o.boot].label}`] : []), ...(DESIGNS[o.menus] ? ['own menus'] : [])].join(', ');
}

/** the MMI has its order and stops answering: nothing more to do here */
function sentToMmi(title) {
  $('sentTitle').textContent = title;
  $('sent').hidden = false;
  $('build').hidden = true; $('restore').hidden = true; $('buildHint').hidden = true;
  $('sent').scrollIntoView({ block: 'center' });
}
async function putBack() {
  if (!confirm(`Put Audi's original ${model.label} back on all screens? The MMI restarts by itself afterwards.`)) return;
  try { await restore(model.id); sentToMmi("Audi's originals are on their way back"); } catch (e) { alert(e.message); }
}

let looked = 0;
/** a newer release on GitHub? The phone can put it on the card. Test versions only with the switch on (a card with one has it on) */
async function lookForUpdate() {
  if (APP) return offerOwn();
  const kept = localStorage.getItem('a4carmenu.betas'), n = ++looked;
  $('online').textContent = 'Looking for updates …'; $('update').hidden = true;
  const { online, card, latest } = await findUpdate(kept ? kept === 'yes' : isBeta(await cardVersion()));
  if (n !== looked) return;                 // the switch was used meanwhile
  $('betas').checked = kept ? kept === 'yes' : isBeta(card);
  $('online').textContent = `Version on the card: ${card}. ` + (!online ? 'GitHub was not reached to look for updates (no internet on this phone?). Tools can update from a file, too.' : latest ? '' : 'It is up to date.');
  if (!latest) return;
  $('updateText').textContent = `${latest}${isBeta(latest) ? ', a test version,' : ''} is there, this card has ${card}. Your phone downloads it and puts it on the SD card in the car. Your look on the MMI stays as it is.`;
  $('updateNotes').href = `https://github.com/wrngwrld/mmi-car-customizer/releases/tag/${latest}`;
  $('update').hidden = false;
  updateButton(latest, (say) => updateCard(latest, say));
}
/** in the app: the card's next version is in it, no internet needed. It goes along with the next look, or by itself with the button */
async function offerOwn() {
  document.querySelector('.betas').hidden = true;          // the app has that switch itself
  const { card, mine, latest, along } = await cardNews();
  $('online').textContent = !card ? '' : `Version on the card: ${card}. ` + (latest ? `The app brings ${latest} along.` : newer(card, mine) ? `This app has ${mine}: update it on its first screen.` : 'It is up to date.');
  if (!latest) return;
  $('updateText').textContent = along ? `The card gets ${latest} by itself with the next look you install. It has ${card} now.`
    : `This card has ${card}, the app brings ${latest} along. Update the card once: from then on it gets new versions by itself, together with a look.`;
  $('updateNotes').href = `https://github.com/wrngwrld/mmi-car-customizer/releases/tag/${latest}`;
  $('updateGo').textContent = along ? 'Update it now' : 'Update the card'; $('update').hidden = false;
  updateButton(latest, updateFromApp);
}
function updateButton(latest, go) {
  $('updateGo').onclick = async () => {
    $('updateGo').disabled = true;
    try {
      await go((s) => { $('updateGo').textContent = s; });
      $('updateGo').hidden = true;
      $('updateText').textContent = `${latest} is on its way to the card. The MMI then shows a new PIN, and this page asks for it.`;
    } catch (e) {
      $('updateText').textContent = `No update: ${e.message}`;
      $('updateGo').disabled = false; $('updateGo').textContent = 'Try again';
    }
  };
}

/** the finished designs as one file */
const packed = (what) => new Promise((ok, no) => {
  const heard = ({ data: m }) => { if (m.done !== 'pack' && m.of !== 'build') return; worker.removeEventListener('message', heard); if (m.error) no(new Error(m.error)); else ok(m.result); };
  worker.addEventListener('message', heard); worker.postMessage({ pack: what });
});

async function build() {
  if (IN_CAR && !confirm(`Install this look for the ${model.label}? Leave the ignition on until the MMI has restarted.`)) return;
  const log = $('log');
  $('logBox').hidden = false; $('logBox').open = false; log.textContent = '';
  $('build').textContent = 'Building…';
  $('done').hidden = true;
  $('build').disabled = true;
  const say = (s) => { log.textContent += s + '\n'; log.scrollTop = log.scrollHeight; };
  const m = model, o = { ...opts }, { files: screens, designs } = buildParts(m, o, (n) => !!originals[n]);      // another car may be chosen while this one is built
  const all = [...screens, ...designs], work = all.reduce((n, [, t]) => n + t, 0), count = Math.min(all.length, workers());
  const bar = new Progress($('buildBar'), [['build', work], ...(IN_CAR ? [['send', 0.25 * work]] : [])], (s) => (s === 'send' ? 'Sending to the MMI' : 'Building'));
  try {
    say('Building …');
    if (made.of !== lookKey()) { made.of = lookKey(); made.parts = new Map(); }
    const pace = new Pace(all, made.parts, count), kept = made.parts;
    bar.step('build'); bar.follow(() => pace.at());
    const got = await makeParts({ files: screens, designs, first: worker, more: () => helper(m, o), count, kept, order: (name) => ({ task: { car: m.id, opts: o, name } }),
      news({ log: text, began, ended }) { if (text) say('  ' + text); if (began) pace.began(began); if (ended) pace.finished(ended); } });
    const built = Object.fromEntries(Object.entries(m.fileOf).filter(([f]) => got[f]).map(([f, n]) => [n, got[f]])), boot = got.boot || null, menu = got.background || null;
    const own = designs.length ? await packed({ parts: [...LETTERS, PAGES].map((l) => got[l]), design: o.menus, screen: m.screen?.w }) : null, sum = async (b) => (b ? checksum(b) : '');
    const shas = {};
    for (const n of Object.keys(built)) shas[n] = await sum(built[n]);
    const bootSha = await sum(boot), menuSha = await sum(menu), ownSha = await sum(own);
    const names = m.files.filter((n) => built[n]);
    for (const n of names) {
      if (built[n].length !== originals[n].length) throw new Error(n + ': size changed');
      say(`${shas[n]}  ${n}.mod.kzb`);
    }
    if (boot) say(`${bootSha}  boot.canim`);
    if (menu) say(`${menuSha}  menu_background.mod.png`);
    if (own) say(`${ownSha}  own_menus.pack`);
    if (IN_CAR) {
      const files = [...names.map((n) => [n + '.mod.kzb', built[n], shas[n]]), ...(boot ? [['boot.canim', boot, bootSha]] : []), ...(menu ? [['menu_background.mod.png', menu, menuSha]] : []), ...(own ? [['own_menus.pack', own, ownSha]] : [])];
      say('Sending to the MMI …');
      bar.step('send');
      await install(m.id, files, m.files.filter((n) => !built[n]), (n, all) => bar.at(n / all));
      sentToMmi('Your look is on its way');
      say('Sent.');
      return;
    }
    const get = async (p) => { if (APP) return (await ownCard()).scripts[p]; const r = await fetch('../sd_package/mod/' + p); if (!r.ok) throw new Error('cannot read sd_package/mod/' + p); return r.text(); };
    const zip = makeZip({
      commandSh: await get('command.sh'), customSh: customScript(await get('custom.sh'), m.id, shas, summary(m, o), bootSha, menuSha, ownSha),
      sha256Py: await get('a4carmenu/sha256.py'), originals, built, boot, menu, own, optionsJson: JSON.stringify(o, null, 1),
    });
    const url = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
    const a = $('download');
    if (a.href) URL.revokeObjectURL(a.href);                   // the package before
    a.href = url;
    a.download = `a4carmenu-${m.key}-${o.paint.slice(1)}-${new Date().toISOString().slice(0, 10)}.zip`;
    $('zipInfo').textContent = `${a.download} (${(zip.length / 1e6).toFixed(1)} MB): ${summary(m, o)}.`;
    $('done').hidden = false;
    $('logBox').open = false;
    say('Done.');
  } catch (e) {
    say('FAILED: ' + e.message);
    $('logBox').open = true;
  } finally {
    bar.stop();
    $('build').disabled = false;
    $('build').textContent = IN_CAR ? 'Install on the MMI' : 'Build package again';
  }
}

// ------------------------------------------------------------------ start

(async () => {
  model = MODELS[localStorage.getItem('a4carmenu.car')] || MODELS.AU492;
  const [own, sline, sfront, rs4] = await Promise.all(['wheels', 'sline', 'sfront', 'rs4'].map(async (n) => (await fetch(`data/${n}.json`)).json()));
  common = { wheels: { ...own, sline, sfront, rs4 }, menus: new Uint8Array(await (await fetch('data/menus.pack')).arrayBuffer()) };
  worker.postMessage(common); if (!IN_CAR) await typefaces(common.menus).catch(() => {});
  opts = loadOpts();
  controls();
  syncControls();
  listFiles();
  showModelName();
  if (IN_CAR) {
    $('build').textContent = 'Install on the MMI';
    $('restore').onclick = putBack;
    $('betas').onchange = (e) => { localStorage.setItem('a4carmenu.betas', e.target.checked ? 'yes' : 'no'); lookForUpdate(); };
    lookForUpdate();
  } else fetch('../files/CARMENU_AU492.orig.kzb', { method: 'HEAD' }).then((r) => { $('fromRepo').hidden = !r.ok; }).catch(() => {});
  const stored = await Promise.all([...new Set([...KNOWN.values()].flat())].map(async (n) => [n, await loadFile(n).catch(() => null)]));
  const have = stored.filter(([, b]) => b);
  if (have.length) await addFiles(have);
  if (IN_CAR) { watchPin(); if (!complete(model)) showModel(); else loadFromCar(); }
  if (new URLSearchParams(location.search).has('repo')) await fromRepo();
  window.a4 = { clearFiles, get preview() { return preview; } };          // for the console: a4.clearFiles() forgets the stored originals
})();
