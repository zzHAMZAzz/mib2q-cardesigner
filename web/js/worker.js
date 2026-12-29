// What takes long, off the page's thread, so that the page answers while it is calculated: checksums, the chosen wheels for
// the preview (which the graphics card paints), and building the files. (On the MMI's page Safari runs JavaScript without
// its compiler, many times slower than elsewhere.)
import { baseCar, bodyTexture, bootFile, buildFile, menuFile, ownMenuPart, ownMenuPictures, paintRegions } from './build.js';
import { LETTERS, PAGES, menusPack, unpackFiles } from './menus.js';
import { MODELS } from './models.js';
import { sha256 } from './pack.js';

const originals = {};
let wheels, fixed;

/** the meshes with the chosen wheels and bumpers, the body texture with them, and what its texels are */
function prepare({ car, opts }) {
  const carmenu = originals['CARMENU_' + car], base = baseCar(carmenu, MODELS[car], opts, (id) => originals['CARMENU_' + id], wheels);
  self.postMessage({ ready: car, tires: base.car.mesh('Tires'), glass: base.car.mesh('Glas'), exterior: base.car.mesh('Exterior'), body: bodyTexture(base.car, base.atlas || undefined), region: paintRegions(base.car) });
}

/** one of buildParts: a file of the car, 'boot', 'background' (of Audi's menus) or a letter: one design of the own menus */
async function task({ car, opts, name }) {
  const model = MODELS[car], log = (text) => self.postMessage({ log: text });
  if (LETTERS.includes(name) || name === PAGES) return ownMenuPart(originals, model, wheels, opts, name);
  if (name === 'boot') { log('boot animation'); return bootFile(originals, model, wheels, opts); }
  if (name === 'background') return menuFile(originals, opts);
  return buildFile(originals, model, wheels, opts, name, log);
}

/** looks from the page of the test versions: the MMI keeps and shows what the car says about its lamps (OwnLights) */
const TEST = /\/develop\//.test(self.location.pathname) ? { 'record.txt': new TextEncoder().encode('1\n') } : {};
/** the finished parts of the own menus as one file */
const pack = ({ parts, design, screen }) => menusPack(parts, design, { ...unpackFiles(fixed), ...TEST }, screen);

self.onmessage = async ({ data: m }) => {
  try {
    if (m.wheels) wheels = m.wheels;
    if (m.menus) fixed = m.menus;
    if (m.add) Object.assign(originals, m.add);
    if (m.hash) self.postMessage({ hashed: m.id, sha: await sha256(m.hash) });
    if (m.prepare) prepare(m.prepare);
    if (m.design) self.postMessage({ designed: m.design, ...ownMenuPictures(originals, MODELS[m.design.car], wheels, m.design.opts) });
    if (m.task) self.postMessage({ done: m.task.name, result: await task(m.task) });
    if (m.pack) self.postMessage({ done: 'pack', result: pack(m.pack) });
  } catch (err) {
    self.postMessage({ error: String(err && err.message ? err.message : err), of: m.task || m.pack ? 'build' : m.design ? 'design' : 'preview' });
  }
};
