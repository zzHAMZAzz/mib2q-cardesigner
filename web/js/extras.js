// Extras for the A4 Avant's body: the emblems (rings, A4) in chrome while the rest of the black optic stays black, the quattro lettering
// in front and behind, two chrome tailpipes on the left. All of them are drawn with the paint's material from their own
// patch of the body texture, which the paint does not touch. The mesh keeps its size: room is made by merging triangles
// where the body is nearly flat.
import { unzlibSync } from '../vendor/fflate.js';
import { CarFile, MAT } from './kzb.js';
import { maxFilter, uvMask } from './raster.js';
import { thin } from './thin.js';
import { toHalf } from './wheels.js';

export const EXTRAS = { chromeEmblems: 'chrome emblems', noRearBadges: 'no lettering at the rear', quattro: 'quattro lettering', tailpipes: 'twin tailpipes', bigTopView: 'larger car in the 360° view', privacyGlass: 'dark rear windows' };
export const hasExtras = (model, opts) => model.id === 'AU492' && (opts.quattro || opts.tailpipes || opts.noRearBadges || (opts.chromeEmblems && opts.blackOptic));
/** does the trim's material keep Audi's chrome under the black optic? For the emblems and the tailpipes. All its other
 *  parts then leave it and are drawn black by other materials */
export const keepsChrome = (model, opts) => model.id === 'AU492' && !!opts.blackOptic && !!(opts.chromeEmblems || opts.tailpipes);
const S = 2048, PW = 384, PH = 48, QW = 256, QH = 40;       // the patch: the lettering on the left, beside it chrome from dark to bright and black
const LETTERING = 'eNrlmTtM20AYxzeP2TpVlYoygFSJl0TZDcoS5IUBMrUCCRBlCMFJQC2VQCJAhgxZkCBiQiJjJypAIDFUjFDyDgnP8AwJj+K9PpOm5/gedhwaUf+XOPlfPn+/8/m785lhCmrtcX41iJw9rYxcdTOnj4bS6UwdhO96+GU4PbiK+IEHUdFFzxeDyLMYBcSBAv7C/f39RgdjKHVsiNAL0qHz7u7OU7VEWLY8T7c8IrZT/KzN395OVQ0/KAjBcrwKaOr2Nl8rfuTza9W7+oIoVrtXEa3l8+KFT+dy1qrxc4CR0+5VRNZcLs203NzsMsbkZ3Zvblo+ZLPzCqPewslkqZdXI3xhgp23nEJSIKj1EyMsVo2HyLI0o+ZShGZlsvPZ7Af79fWk/FfTREpQKDUBVSN8YYId7lEQUIFMcGulgnQPmSWcUZM/o/xzxt9Uku3k9bV99OpqVPajJSlgxVIKk8xZwQRJWuDWmJOQPEyWfzMax+U/Lk8XsLsvL90yfIEgjnJjypwVbBiLbn4LqW/m8ABzsnQBu+viwgUP/mTF+NHjXxoBJp3jH5VlkHr1FSMAsLvOz2H+CalVwCYvHrZAGfyo+lcINKGz/iGyLHpNkpfzliJ4c5IB1wDA7jo7g/mlotKtJOsugx8pKVBK5/yHyxLID7z1GqVRsw4cP8wvsjszGSc0pUj9igobqBD/U6B6Xfz4LEWByp+rQTk1YARkoB8AO396ypdUPxvqz7Yy+F8NLq79UAiqgGXy47MU533gedGeF3jQOgCw8ycnvJpzctr5Pz9SCmm5/KR/kfrGBnc94BfZ+ePjZ+IPUieS5+DX4gH2kaOjkWfhdwpV4ddy/QG74/DQofH+pzQqnCArgcbQ9z+nIlu8R+LXcv8DdsfBgUNj/ac0eqrt78Hht3eU5EmVHO8RpxkN9R+wO9Jph8b5n9yoMLdbwfEnavKkmRzrEfk1zP+AfTiVGta4/iM3Kqzt3khf5j8q14Cy5BWhWEIurBp+Des/wG7f37drXP8TG/1Z2zPf1dQ/RKggQ/XIyyz163/Abk8m7Rqf/4iNLPLrQONHhGKpHmWZqfr5D7APJBJjqp//OVqjJDS7WPdpGwnoUHSPtjOq9vl/LJEY6IrHfar2f+R9jmlkggO9nsJ1ZZBwPjUebWdc5f6PLx7vaozFNtXs/ynHHHKTsPS9ajuHEEs4nzqP/mZEzf7fZizWyGxHo+06d2pfqNqj0W2GcUciy8bkX45E3AxjDoXDLiPyu8LhkFn87A+FQvQOePa3Uf8cX8Tul45m9vb2ltr0vKl8eWpbEqFnCl+mf4paneWHiPL5hv4T8bOrgHi62Bt9O7uG004fNBzM/NaOobTFm0vuiIbO3kGDqLezoYj9G5YU7B0=';

/** a place in the body texture that no part of the car uses */
function room(car, region) {
  const used = new Uint8Array(S * S);
  for (const name of ['Exterior', 'Interior', 'Tires', 'Glas']) {
    const m = car.mesh(name);
    uvMask(m, S, (mat) => mat !== MAT.REAR && mat !== MAT.INTERIOR_RGB).forEach((v, i) => { if (v) used[i] = 1; });
  }
  const full = maxFilter(used, S, S, 6);
  for (let y = 1320; y < 1320 + S; y += 8) for (let x = 0; x + PW <= S; x += 8) {
    const at = y % S;
    if (at + PH > S) continue;
    let free = true;
    for (let j = at; j < at + PH && free; j++) for (let i = x; i < x + PW; i++) if (full[j * S + i] || region[j * S + i]) { free = false; break; }
    if (free) return [x, at];
  }
  throw new Error('extras: no room in the body texture');
}

/** {bytes, atlas, region}: the car menu file with the chosen extras. img: its body texture so far; region: what its texels are */
export function addExtras(from, model, img, region, opts) {
  const out = Uint8Array.from(from), dv = new DataView(out.buffer), src = new CarFile(from, model);
  const L = src.meshLayout('Exterior'), m = src.mesh('Exterior'), P = m.positions;
  const sub = (mat) => L.subs.find((s) => s.mat === mat), list = (mat) => m.subs.find((s) => s.mat === mat).indices;
  const tris = (mat) => { const I = list(mat); return Array.from({ length: I.length / 3 }, (_, t) => [t, [I[3 * t], I[3 * t + 1], I[3 * t + 2]]]); };
  const mid = (I, k) => (P[3 * I[0] + k] + P[3 * I[1] + k] + P[3 * I[2] + k]) / 3;
  const [px, py] = room(src, region);

  const vertex = (v, p, n, u, w) => [...p, ...n, u, w].forEach((x, k) => dv.setUint16(L.base + v * L.stride + 2 * k, toHalf(x), true));
  const uvOnly = (v, u, w) => [u, w].forEach((x, k) => dv.setUint16(L.base + v * L.stride + 12 + 2 * k, toHalf(x), true));
  const tri = (mat, t, I) => I.forEach((v, j) => dv.setUint16(sub(mat).off + 6 * t + 2 * j, v, true));
  const texel = (x, y) => [(px + x) / S, 1 - (py + y) / S];
  const chrome = (bright) => texel(QW + 12 + 92 * Math.max(0, Math.min(1, bright)), QH);       // 0 dark .. 1 bright
  const black = texel(PW - 8, QH);

  // The emblems stay Audi's own, in Audi's chrome. With the black optic it is the other way round: all the other trim leaves
  // the trim's material, which then keeps its chrome, and is drawn black with the paint's (and the plastic's)
  const isRing = ([, I]) => Math.abs(mid(I, 2)) < 0.22 && ((mid(I, 0) < -3 && mid(I, 1) > 0.85 && mid(I, 1) < 1.043) || (mid(I, 0) > 3 && mid(I, 1) > 1.2 && mid(I, 1) < 1.5));
  const isA4 = ([, I]) => mid(I, 0) > 3.2 && mid(I, 1) > 1.04 && mid(I, 1) < 1.13 && mid(I, 2) > 0.66 && mid(I, 2) < 0.85;
  if (opts.noRearBadges) for (const [slot, I] of tris(MAT.ALU).filter(isA4)) tri(MAT.ALU, slot, [I[0], I[0], I[0]]);
  const kept = (t) => !!opts.chromeEmblems && (isRing(t) || isA4(t));
  const all_ = keepsChrome(model, opts) ? tris(MAT.ALU).filter((t) => !(opts.noRearBadges && isA4(t))) : [];
  const emblems = new Set(all_.filter(kept).flatMap(([, I]) => I));
  const trim = all_.filter((t) => !kept(t) && !t[1].some((v) => emblems.has(v)));
  // the trim's triangles that are free then: for the tailpipes' chrome
  const open = [...trim.map(([slot]) => slot), ...(keepsChrome(model, opts) && opts.noRearBadges ? tris(MAT.ALU).filter(isA4).map(([slot]) => slot) : [])];

  // where the surface is, looking at the car from the front (side -1) or from behind (1)
  const faces = [MAT.PAINT, MAT.PLASTIC, MAT.PLASTIC_DARK, MAT.ALU].flatMap((mat) => tris(mat).map(([, I]) => I)).filter((I) => Math.abs(mid(I, 0)) > 2.4);
  const surface = (side, y, z) => {
    let best = null;
    for (const I of faces) {
      const [a, b, c] = I.map((i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]]);
      if (a[0] * side < 0) continue;
      const D = (b[2] - a[2]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[2] - a[2]);
      if (Math.abs(D) < 1e-10) continue;
      const u = ((z - a[2]) * (c[1] - a[1]) - (y - a[1]) * (c[2] - a[2])) / D, v = ((b[2] - a[2]) * (y - a[1]) - (b[1] - a[1]) * (z - a[2])) / D;
      if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
      const x = a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]);
      if (best === null || x * side > best * side) best = x;
    }
    if (best === null) throw new Error(`extras: nothing at ${y}, ${z}`);
    return best;
  };

  // the new parts: points [position, normal, uv] and triangles of their numbers
  const points = [], added = [];
  const add = (p, n, uv, facing = n) => points.push([p, n, uv, facing]) - 1;
  const face = (side, a, b, c, to = added) => {                        // turned so that it is seen from outside
    const [p, q, r] = [a, b, c].map((i) => points[i][0]), e = q.map((v, k) => v - p[k]), f = r.map((v, k) => v - p[k]), n = [a, b, c].reduce((s, i) => s.map((v, k) => v + points[i][3][k]), [0, 0, 0]);
    const d = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2];
    to.push(d * side > 0 ? [a, b, c] : [a, c, b]);
  };
  // which way Audi's triangles are wound: from the paint itself
  const winding = (() => {
    let sum = 0;
    for (const [, I] of tris(MAT.PAINT).slice(0, 600)) {
      const [a, b, c] = I.map((i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]]), e = b.map((v, k) => v - a[k]), f = c.map((v, k) => v - a[k]), N = m.normals;
      sum += Math.sign((e[1] * f[2] - e[2] * f[1]) * N[3 * I[0]] + (e[2] * f[0] - e[0] * f[2]) * N[3 * I[0] + 1] + (e[0] * f[1] - e[1] * f[0]) * N[3 * I[0] + 2]);
    }
    return Math.sign(sum) || 1;
  })();

  if (opts.quattro) {
    // in front on the grille, left of the rings as one faces the car; behind on the right below the light
    for (const [side, y, z, w, h] of [[-1, 0.94, -0.429, 0.145, 0.022], ...(opts.noRearBadges ? [] : [[1, 1.085, -0.66, 0.145, 0.022]])]) {      // as large as Audi's, beside the rings' 0.418
      const across = [0, 0.25, 0.5, 0.75, 1].map((t) => z - w / 2 + w * t);
      // flat, and in front of everything behind it: looked at closely, or a thin bar of the grille pokes through
      const front = Math.max(...Array.from({ length: 41 }, (_, i) => z - w / 2 + (w * i) / 40).flatMap((q) => [-2, -1, 0, 1, 2].map((d) => surface(side, y + (d * h) / 4, q) * side))) * side + side * 0.008;
      const depth = across.map(() => front);
      const row = [-h / 2, h / 2].map((d, j) => across.map((q, i) => add([depth[i], y + d, q], [side, 0, 0], texel(1 + (QW - 2) * (side < 0 ? i / 4 : 1 - i / 4), j ? 1 : QH - 1))));
      for (let i = 0; i < 4; i++) { face(winding, row[0][i], row[0][i + 1], row[1][i + 1]); face(winding, row[0][i], row[1][i + 1], row[1][i]); }
    }
  }
  const chromed = [];                                              // triangles for the trim's material, which is Audi's chrome
  if (opts.tailpipes) {
    const N = 16, y = 0.503, r = 0.058;
    // Audi's chrome where there is room in its material (with the black optic), else the patch's
    const shiny = open.length >= 2 * 8 * N ? chromed : added;
    // their ends are cut as the bumper runs: leaning (below further in than above) and turned with the corner of the car, so that they
    // are flush. One cut for both, or they look crooked beside each other. Only the upper halves say how: below the bumper there is nothing
    const zs = [0.62, 0.754], middleZ = (zs[0] + zs[1]) / 2;
    const upper = zs.flatMap((z) => Array.from({ length: 9 }, (_, i) => {
      const t = (2 * Math.PI * i) / N, u = r * Math.sin(t), w = r * Math.cos(t);
      return [u, z + w - middleZ, surface(1, y + u, z + w)];
    }));
    const mean = (of) => upper.reduce((sum, p) => sum + of(p), 0) / upper.length;
    const slope = (k) => { const mk = mean((p) => p[k]), mx = mean((p) => p[2]); return mean((p) => (p[k] - mk) * (p[2] - mx)) / mean((p) => (p[k] - mk) ** 2); };        // height and side: independent
    const lean = Math.max(0.2, Math.min(0.6, slope(0))), turn = Math.max(-0.6, Math.min(0.6, slope(1)));
    const cut = Math.max(...upper.map(([u, w, at]) => at - lean * u - turn * w)) + 0.003;
    for (const z of zs) {
      const x = cut + turn * (z - middleZ);
      const circle = (radius, depth, nx, out, bright) => Array.from({ length: N }, (_, i) => {
        const t = (2 * Math.PI * i) / N, c = Math.cos(t), s = Math.sin(t);
        return add([x + depth + radius * (lean * s + turn * c), y + radius * s, z + radius * c], bright === null || out < 0 ? [nx, out * s, out * c] : [nx, 0.55 + 0.3 * out * s, 0.3 * out * c], bright === null ? black : chrome(bright + 0.35 * s), [nx, out * s - lean * nx, out * c - turn * nx]);
      });
      const join = (a, b, to) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N; face(winding, a[i], a[j], b[j], to); face(winding, a[i], b[j], b[i], to); } };
      // a short polished pipe with a thin rounded lip; one looks into it: its inner wall, then dark
      join(circle(r, -0.06, 0, 1, 0.7), circle(r, -0.004, 0.45, 0.9, 0.9), shiny);
      join(circle(r, -0.004, 0.45, 0.9, 1), circle(r - 0.003, 0, 1, 0, 1), shiny);
      join(circle(r - 0.003, 0, 1, 0, 1), circle(r - 0.007, -0.004, 0.5, -0.86, 0.9), shiny);
      join(circle(r - 0.007, -0.004, 0.25, -0.97, 0.5), circle(r - 0.01, -0.04, 0.25, -0.97, 0.2), shiny);
      const inner = circle(r - 0.01, -0.04, 1, 0, null), middle = add([x - 0.045, y, z], [1, 0, 0], black);
      for (let i = 0; i < N; i++) face(winding, middle, inner[i], inner[(i + 1) % N]);
    }
  }

  // room: merge triangles of the paint, then of the plastic, where they are nearly flat
  const locked = ([x, y]) => (x < -2.55 && y < 0.86) || (x > 2.85 && y < 0.8) || Math.abs(x) > 3.3;
  const room_ = [MAT.PAINT, MAT.PLASTIC].map((mat) => {
    const want = trim.length + added.length;
    const t = thin(m, want + 2, { mat, limit: 6, locked });
    const kept = Array.from({ length: t.indices.length / 3 }, (_, i) => [t.indices[3 * i], t.indices[3 * i + 1], t.indices[3 * i + 2]]);
    return { mat, kept, slots: list(mat).length / 3 };
  });
  const [paint, plastic] = room_, free = (r) => r.slots - r.kept.length;
  if (added.length > free(paint) || added.length + trim.length > free(paint) + free(plastic)) throw new Error(`extras: room for ${free(paint) + free(plastic)} triangles, ${added.length + trim.length} needed`);
  const toPlastic = trim.slice(0, free(plastic)), toPaint = trim.slice(toPlastic.length, toPlastic.length + free(paint) - added.length);
  const used = new Set([...paint.kept.flat(), ...plastic.kept.flat(), ...L.subs.filter((s) => s.mat !== MAT.PAINT && s.mat !== MAT.PLASTIC).flatMap((s) => Array.from(list(s.mat))), ...trim.flatMap(([, I]) => I)]);
  const spare = [];
  for (let v = 0; v < m.count; v++) if (!used.has(v)) spare.push(v);
  if (spare.length < points.length) throw new Error(`extras: room for ${spare.length} points, ${points.length} needed`);
  const at = points.map(([p, n, uv]) => { const v = spare.pop(), l = Math.hypot(...n) || 1; vertex(v, p, n.map((x) => x / l), ...uv); return v; });
  for (const [slot, I] of trim) {
    for (const v of I) uvOnly(v, ...black);
    tri(MAT.ALU, slot, [I[0], I[0], I[0]]);
  }
  chromed.forEach((I, i) => tri(MAT.ALU, open[i], I.map((k) => at[k])));
  for (const [r, more] of [[paint, [...toPaint.map(([, I]) => I), ...added.map((I) => I.map((i) => at[i]))]], [plastic, toPlastic.map(([, I]) => I)]]) {
    const whole = [...r.kept, ...more];
    for (let i = 0; i < r.slots; i++) tri(r.mat, i, whole[i] || [whole[0][0], whole[0][0], whole[0][0]]);
  }

  const data = Uint8Array.from(img.data), what = Uint8Array.from(region), word = unzlibSync(Uint8Array.from(atob(LETTERING), (c) => c.charCodeAt(0)));
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    let v = 4;                                                      // black
    if (x < QW) v = y < QH + 1 ? word[Math.min(y, QH - 1) * QW + x] : 4;
    else if (x < PW - 24) v = Math.round(55 + 200 * Math.max(0, Math.min(1, (x - QW - 12) / 92)));
    data[(py + y) * S + px + x] = v;
    what[(py + y) * S + px + x] = 0;
  }
  return { bytes: out, atlas: { ...img, data }, region: what };
}

/** The car lying in the surround cameras' view from above, BIG times as large: it then covers the black box the camera unit draws around
 *  it. ops: the OPS file, changed in place; car: it as a CarFile. The group holds the car and the open door signs, so they stay together.
 *  Its place is scaled from its own origin, so it moves back by what keeps the car's middle where it was. The upright car not yet tried in a car */
const BIG = 1.12, GROUP = '/Layers/ops_root/ops_liegend/ops_Q7_images';
// the upright car is only made LONG times as long. Its group also holds the parking sensors' arcs, so the car and the open door signs
// are stretched one by one, both about the car's middle
const LONG = 1.08, UPRIGHT = '/Layers/ops_root/ops_splitscreen/ops_car_images';
export function bigTopView(ops, car, picture) {
  const at = (path) => car.record(path, 'LayerRenderTransformation')[0];            // a reference, then scale x y, turn, place x y
  const { width, height } = car.image(picture).img, dv = new DataView(ops.buffer, ops.byteOffset), group = at(GROUP), own = at(GROUP + '/ops_car_image');
  const read = (o, i) => dv.getFloat32(o + 4 * i, true);
  if (read(group, 1) !== 1 || read(group, 2) !== 1) throw new Error('the view from above is changed already');
  const middle = [read(own, 4) + width / 2, read(own, 5) + height / 2];
  [1, 2].forEach((i) => dv.setFloat32(group + 4 * i, BIG, true));
  [4, 5].forEach((i, k) => dv.setFloat32(group + 4 * i, Math.round(read(group, i) + (1 - BIG) * middle[k]), true));

  const car2 = at(UPRIGHT + '/ops_car_image'), doors = at(UPRIGHT + '/topView');
  const centre = read(car2, 5) + car.image(picture.replace('liegend/', '')).img.height / 2;
  for (const node of [car2, doors]) {
    dv.setFloat32(node + 8, LONG, true);
    dv.setFloat32(node + 20, Math.round(centre + LONG * (read(node, 5) - centre)), true);
  }
}

/** Privacy glass: the rear door windows, the small ones behind them and the rear window keep the windows' glass, which the tint sets; the
 *  windscreen and the front windows get the headlights' glass, which is clear. Both lists of triangles lie one after the other in the file,
 *  so only the line between them moves and the file keeps its size. bytes: a car menu file of the A4 Avant; returns a changed copy */
const B_PILLAR = 0.43;                                              // front is x < 0
export function privacyGlass(bytes, model) {
  const out = Uint8Array.from(bytes), car = new CarFile(out, model), m = car.mesh('Glas'), P = m.positions, { subs } = car.meshLayout('Glas');
  const dv = new DataView(out.buffer), [glass, lamps] = [MAT.GLASS, MAT.HEADLIGHT_GLASS].map((mat) => subs.find((s) => s.mat === mat));
  const front = [], rear = [], I = m.subs.find((s) => s.mat === MAT.GLASS).indices;
  for (let t = 0; t < I.length; t += 3) {
    const corners = [I[t], I[t + 1], I[t + 2]];
    (corners.reduce((sum, v) => sum + P[3 * v], 0) / 3 > B_PILLAR ? rear : front).push(...corners);
  }
  const clear = [...front, ...m.subs.find((s) => s.mat === MAT.HEADLIGHT_GLASS).indices], w = glass.width;
  // the two lists directly behind each other, and no padding before or after the moved line
  if (lamps.off !== glass.off + glass.cnt * w + 12 || lamps.width !== w || (rear.length * w) % 4 || (clear.length * w) % 4) throw new Error('privacy glass: the glass is not as expected');
  const set = (at, list) => list.forEach((v, i) => (w === 2 ? dv.setUint16(at + 2 * i, v, true) : dv.setUint32(at + 4 * i, v, true)));
  const header = [0, 8].map((k) => dv.getUint32(lamps.off - 12 + k, true)), next = glass.off + rear.length * w;
  dv.setUint32(glass.off - 8, rear.length, true);
  set(glass.off, rear);
  [header[0], clear.length, header[1]].forEach((v, i) => dv.setUint32(next + 4 * i, v, true));
  set(next + 12, clear);
  return out;
}
