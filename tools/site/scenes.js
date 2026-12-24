#!/usr/bin/env node
/* TheDayZero · draws the still ink scenes in assets/scene/*.svg.
   Run from the repo root after changing a scene:  node tools/site/scenes.js
   Everything is drawn here (no stock art), so the scenes can be edited like code. */
'use strict';
const fs = require('fs'), path = require('path');
const F = require('../../assets/tdz-figure.js');
const OUT = path.join(__dirname, '../../assets/scene');
const INK = '#111';
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r = (a, b) => a + (b - a) * rnd(), n = x => Math.round(x * 10) / 10;
const P = (d, x) => `<path d="${d}"${x || ''}/>`;
const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const W = 'white';

function man(pose, x, ground, s, flip){
  s = s || 1; const p = F.POSE[pose];
  return `<path transform="translate(${n(x)} ${n(ground - F.footY(p) * s)}) scale(${flip ? -s : s} ${s})" d="${F.man(p)}"/>`;
}
function manAt(pose, x, hipY, s, flip){ return `<path transform="translate(${x} ${hipY}) scale(${flip ? -s : s} ${s})" d="${F.man(F.POSE[pose])}"/>`; }

function grass(x0, x1, y, k, hmax){
  let d = '';
  for (let x = x0; x < x1; x += r(3, 9) / k){
    const h = r(3, hmax || 13) * (rnd() < .12 ? 1.8 : 1), b = r(-6, 6), w = r(1.1, 2.4);
    d += `M${n(x - w)} ${y + 1}Q${n(x + b * .3)} ${n(y - h * .6)} ${n(x + b)} ${n(y - h)}Q${n(x + b * .4 + w)} ${n(y - h * .5)} ${n(x + w)} ${y + 1}Z`;
  }
  return P(d);
}
// uneven top edge, for soil
function soil(x0, x1, y, h, amp){
  let d = `M${x0} ${y}`;
  for (let x = x0; x <= x1; x += r(10, 26)) d += `L${n(x)} ${n(y + r(-amp, amp))}`;
  return P(d + `L${x1} ${y}V${y + h}H${x0}Z`);
}
function tree(x, y, h){
  const tw = h * .035; let s = '';
  s += P(`M${n(x - tw * 1.8)} ${y}Q${n(x - tw)} ${n(y - h * .2)} ${n(x - tw * .8)} ${n(y - h * .5)}L${n(x + tw * .8)} ${n(y - h * .5)}Q${n(x + tw)} ${n(y - h * .18)} ${n(x + tw * 2)} ${y}Z`);
  let b = '';
  const tips = [];
  for (let i = 0; i < 9; i++){
    const a = -Math.PI / 2 + (i - 4) * .3 + r(-.08, .08), L = h * r(.26, .4), sx = x + r(-tw, tw) * .5, sy = y - h * r(.36, .5);
    const ex = sx + Math.cos(a) * L * 1.15, ey = sy + Math.sin(a) * L; tips.push([ex, ey]);
    b += `M${n(sx)} ${n(sy)}Q${n(sx + (ex - sx) * .3)} ${n(sy + (ey - sy) * .7)} ${n(ex)} ${n(ey)}`;
  }
  s += line(b, n(h * .014));
  // leaves: many small leaf shapes in flat, layered pads, so light shows between them
  let d = '';
  tips.forEach(([tx, ty]) => {
    const pads = 3;
    for (let k = 0; k < pads; k++){
      const cx = tx + r(-h * .09, h * .09), cy = ty + r(-h * .06, h * .05), rx = h * r(.07, .13), ry = h * r(.025, .045);
      for (let i = 0; i < 26; i++){
        const t = r(0, 6.283), q = Math.sqrt(rnd()), lx = cx + Math.cos(t) * rx * q, ly = cy + Math.sin(t) * ry * q, l = h * r(.014, .027), a = r(0, 3.14);
        const ax = Math.cos(a) * l, ay = Math.sin(a) * l;
        d += `M${n(lx - ax)} ${n(ly - ay)}Q${n(lx - ay * .7)} ${n(ly + ax * .7)} ${n(lx + ax)} ${n(ly + ay)}Q${n(lx + ay * .7)} ${n(ly - ax * .7)} ${n(lx - ax)} ${n(ly - ay)}Z`;
      }
    }
  });
  return s + P(d);
}
function bush(x, y, w){ let d = ''; for (let i = 0; i < 60; i++){ const t = r(3.14, 6.283), q = Math.sqrt(rnd()), cx = x + Math.cos(t) * w * q, cy = y + Math.sin(t) * w * .5 * q, l = w * r(.05, .11); d += `M${n(cx - l)} ${n(cy)}a${n(l)} ${n(l * .7)} 0 1 0 ${n(l * 2)} 0a${n(l)} ${n(l * .7)} 0 1 0 ${n(-l * 2)} 0Z`; } return P(d); }
function lamp(x, y, h){
  return P(`M${x - 9} ${y}h18l-3-9h-12zM${x - 2.4} ${y - 8}h4.8V${n(y - h + 26)}h-4.8zM${x - 7} ${n(y - h + 26)}h14v-4h-14z`) +
    P(`M${x - 8} ${n(y - h + 22)}L${x - 12} ${n(y - h)}H${x + 12}L${x + 8} ${n(y - h + 22)}Z`) + P(`M${x - 5.4} ${n(y - h + 18)}L${x - 8} ${n(y - h + 4)}H${x + 8}L${x + 5.4} ${n(y - h + 18)}Z`, ` fill="${W}"`) +
    P(`M${x - 14} ${n(y - h)}h28l-10-10h-8z`);
}
// a small helper robot, standing on `ground`; dir 1 faces right
function bot(x, ground, dir){ const g = ground, d = dir * 3; return P(`M${x - 17} ${g - 30}h34q4 0 4 4v18q0 4-4 4h-34q-4 0-4-4v-18q0-4 4-4zM${x - 13} ${g - 5}h8v5h-8zM${x + 5} ${g - 5}h8v5h-8zM${x - 20} ${g - 60}h40q6 0 6 6v16q0 6-6 6h-40q-6 0-6-6v-16q0-6 6-6zM${x - 1.5} ${g - 70}h3v11h-3z`) + `<circle cx="${x}" cy="${g - 72}" r="4"/><circle cx="${x - 9 + d}" cy="${g - 46}" r="4" fill="#fff"/><circle cx="${x + 9 + d}" cy="${g - 46}" r="4" fill="#fff"/>` + line(`M${x + dir * 20} ${g - 22}l${dir * 14} -8`, 5); }
function bench(x, y, w){ return P(`M${x} ${y - 44}h${w}v7h-${w}zM${x} ${y - 78}h${w}v7h-${w}zM${x} ${y - 64}h${w}v7h-${w}zM${x + 10} ${y - 78}h6V${y}h-6zM${x + w - 16} ${y - 78}h6V${y}h-6zM${x + 20} ${y - 40}l12 40h-6l-12-40zM${x + w - 24} ${y - 40}l12 40h-6l-12-40z`); }
const fade = (id, w, h, y0) => `<linearGradient id="${id}" x1="0" y1="${y0}" x2="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`;
function edgeFade(id, w, k){ return `<linearGradient id="${id}"><stop offset="0" stop-color="#000"/><stop offset="${k}" stop-color="#fff"/><stop offset="${1 - k}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`; }
function save(name, w, h, body, defs){
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="${INK}"><defs>${defs || ''}</defs>${body}</svg>\n`;
  fs.writeFileSync(path.join(OUT, name + '.svg'), s); console.log(name, (s.length / 1024).toFixed(1) + ' KB');
}
// ground strip with a feathered underside and soft ends
function ground(w, h, y, id){
  return { defs: fade(id + 'v', w, h, y + 4) + edgeFade(id + 'h', w, .22) + `<mask id="${id}a"><rect width="${w}" height="${h}" fill="url(#${id}h)"/></mask><mask id="${id}b"><rect width="${w}" height="${h}" fill="url(#${id}v)"/></mask>`,
    svg: `<g mask="url(#${id}a)"><g mask="url(#${id}b)">${soil(0, w, y, h - y, 2.5)}</g>${grass(0, w, y + 1, 1)}</g>` };
}

/* ---------- 1. hero: at the desk, before the sun is up (the sun is a CSS disc behind this) ---------- */
{
  const w = 760, h = 520, y = 470, g = ground(w, h, y, 'h'); let b = '';
  b += tree(92, y, 250);
  // stool, person, desk, laptop
  b += P(`M268 ${y - 78}h76v9h-76zM280 ${y - 70}h7l-6 70h-7zM326 ${y - 70}h7l8 70h-7zM282 ${y - 32}h50v5h-50z`);
  b += manAt('sit', 306, y - 92, 1.08);
  b += P(`M378 ${y - 118}h222v10h-222zM392 ${y - 109}h9l-7 109h-9zM576 ${y - 109}h9l9 109h-9z`);
  b += P(`M398 ${y - 123}h66l4 5h-72zM462 ${y - 122}L489 ${y - 172}h5L468 ${y - 120}z`);                     // laptop
  b += P(`M520 ${y - 118}h26v-20h-26zM546 ${y - 134}h7q5 0 5 6t-6 6h-6v-3h5q3 0 3-3t-3-3h-5z`);                 // mug
  b += line(`M528 ${y - 144}q-5 -8 1 -14t0 -13M538 ${y - 144}q-5 -8 1 -14t0 -13`, 1.8);
  b += P(`M560 ${y - 124}h34v6h-34zM563 ${y - 130}h30v6h-30zM560 ${y - 136}h32v6h-32z`);                       // books
  b += lamp(672, y, 196) + bush(636, y + 1, 20) + bush(196, y + 1, 26);
  save('hero', w, h, g.svg + b, g.defs);
}
/* ---------- 2. waiting: on a bench under a tree ---------- */
{
  const w = 760, h = 420, y = 370, g = ground(w, h, y, 'w'); let b = '';
  b += tree(500, y, 330) + bench(250, y, 170) + manAt('think', 318, y - 55, .98) + bush(664, y + 1, 28) + bush(120, y + 1, 20) + lamp(150, y, 190);
  save('waiting', w, h, g.svg + b, g.defs);
}
/* ---------- 3. the walk: four stations on one road, 4300 units long ---------- */
{
  const w = 4300, h = 446, y = 390; let b = '';
  const defs = fade('kv', w, h, y + 6) + `<linearGradient id="kh"><stop offset="0" stop-color="#000"/><stop offset=".03" stop-color="#fff"/><stop offset=".97" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="ka"><rect width="${w}" height="${h}" fill="url(#kh)"/></mask><mask id="kb"><rect width="${w}" height="${h}" fill="url(#kv)"/></mask>`;
  const base = `<g mask="url(#ka)"><g mask="url(#kb)">${soil(0, w, y, h - y, 2)}</g>${grass(0, w, y + 1, .8, 11)}</g>`;
  b += tree(190, y, 200) + bush(300, y + 1, 22);
  // station 1 (x≈640): the signpost, too many ideas
  { const x = 640;
    b += P(`M${x - 5} ${y}h10V${y - 250}h-10zM${x - 9} ${y - 250}h18l-9-12z`);
    [[-1, 226, 128, 'SHOP'], [1, 190, 142, 'BOOKINGS'], [-1, 152, 118, 'APP'], [1, 116, 132, 'COURSE']].forEach(([s, up, L, t]) => {
      const a = x + s * 5, e = x + s * L;
      b += P(`M${a - s * 22} ${y - up - 14}H${e - s * 16}L${e} ${y - up}L${e - s * 16} ${y - up + 14}H${a - s * 22}Z`);
      b += `<text x="${(a + e - s * 26) / 2}" y="${y - up + 5.4}" fill="#fff" font-family="Georgia,serif" font-size="15" letter-spacing="2" text-anchor="middle">${t}</text>`;
    });
    b += bush(x - 40, y + 1, 18) + bush(x + 34, y + 1, 14); }
  b += lamp(905, y, 190) + tree(1080, y, 250) + bush(1180, y + 1, 26);
  // station 2 (x≈1480): prompts and co-work, a desk with the AI answering
  { const x = 1470;
    b += P(`M${x - 38} ${y - 78}h76v9h-76zM${x - 26} ${y - 70}h7l-6 70h-7zM${x + 20} ${y - 70}h7l8 70h-7zM${x - 24} ${y - 32}h50v5h-50z`) + manAt('sit', x, y - 92, 1.08);
    b += P(`M${x + 72} ${y - 118}h206v10h-206zM${x + 86} ${y - 109}h9l-7 109h-9zM${x + 254} ${y - 109}h9l9 109h-9z`) + P(`M${x + 92} ${y - 123}h66l4 5h-72zM${x + 156} ${y - 122}L${x + 183} ${y - 172}h5L${x + 162} ${y - 120}z`);
    b += bot(x + 236, y - 118, -1);
    // what is asked, and what comes back
    b += P(`M${x - 40} ${y - 318}h150q12 0 12 12v56q0 12-12 12h-92l-20 24v-24h-38q-12 0-12-12v-56q0-12 12-12z`) + P(`M${x - 28} ${y - 298}h118v6h-118zM${x - 28} ${y - 281}h96v6h-96zM${x - 28} ${y - 264}h60v6h-60z`, ' fill="#fff"');
    b += `<path d="M${x + 152} ${y - 268}h128q12 0 12 12v46q0 12-12 12h-30l-18 22v-22h-80q-12 0-12-12v-46q0-12 12-12z" fill="#fff" stroke="#111" stroke-width="3"/>` + P(`M${x + 160} ${y - 248}h96v5h-96zM${x + 160} ${y - 234}h110v5h-110zM${x + 160} ${y - 220}h54v5h-54z`); }
  b += tree(1880, y, 220) + bush(1960, y + 1, 24) + lamp(2060, y, 190);
  // station 3 (x≈2320): the app going up, built by agents
  { const x = 2240, pw = 150, ph = 286, t = y - ph;
    b += `<rect x="${x}" y="${t}" width="${pw}" height="${ph}" rx="20"/><rect x="${x + 9}" y="${t + 10}" width="${pw - 18}" height="${ph - 20}" rx="12" fill="#fff"/><rect x="${x + 52}" y="${t + 16}" width="46" height="9" rx="4.5"/>`;
    b += `<rect x="${x + 22}" y="${t + 40}" width="74" height="13"/><rect x="${x + 22}" y="${t + 61}" width="106" height="4"/><rect x="${x + 22}" y="${t + 71}" width="88" height="4"/><rect x="${x + 22}" y="${t + 90}" width="106" height="64" rx="4"/>` + P(`M${x + 30} ${t + 148}l26-34 18 22 12-14 24 26z`, ' fill="#fff"') + `<circle cx="${x + 106}" cy="${t + 106}" r="6" fill="#fff"/>`;
    b += `<g fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"><rect x="${x + 22}" y="${t + 168}" width="48" height="40"/><rect x="${x + 80}" y="${t + 168}" width="48" height="40"/><rect x="${x + 22}" y="${t + 220}" width="106" height="24" rx="12"/></g>`;
    const s0 = x + pw + 12, s1 = s0 + 92; // scaffold to the right
    b += line(`M${s0} ${y}V${t - 20}M${s1} ${y}V${t - 20}M${s0 - 8} ${y - 92}H${s1 + 8}M${s0 - 8} ${y - 190}H${s1 + 8}M${s0} ${y}L${s1} ${y - 92}M${s1} ${y - 92}L${s0} ${y - 190}M${s0} ${y - 190}L${s1} ${t}`, 4);
    b += P(`M${s0 - 12} ${y - 97}h${116}v7h-116zM${s0 - 12} ${y - 195}h116v7h-116z`);
    b += bot(s0 + 46, y - 195, 1) + bot(s0 + 40, y - 97, -1);
    // ladder on the left
    b += line(`M${x - 58} ${y}L${x - 14} ${t + 40}M${x - 36} ${y}L${x + 6} ${t + 40}`, 4); let rg = ''; for (let i = 1; i < 13; i++){ const k = i / 13; rg += `M${n(x - 58 + 44 * k)} ${n(y - (ph - 40) * k)}h22`; } b += line(rg, 3);
  }
  b += lamp(2640, y, 190) + tree(2790, y, 250) + bush(2880, y + 1, 22);
  // station 4 (x≈3160): open for sales, with people coming in
  { const x = 3060, sw = 270, sh = 190, t = y - sh;
    b += P(`M${x} ${t}h${sw}v${sh}h-${sw}z`) + P(`M${x - 12} ${t - 44}h${sw + 24}v48h-${sw + 24}z`) + P(`M${x - 18} ${t - 52}h${sw + 36}v9h-${sw + 36}z`);
    b += `<text x="${x + sw / 2}" y="${t - 12}" fill="#fff" font-family="Didot,'Bodoni MT',Georgia,serif" font-size="30" letter-spacing="5" text-anchor="middle">DAY ZERO</text>`;
    let aw = '', aw2 = ''; const k = 10, cw = (sw + 24) / k; for (let i = 0; i < k; i++){ const ax = x - 12 + i * cw; const q = `M${n(ax)} ${t + 4}h${n(cw)}v26a${n(cw / 2)} ${n(cw / 2.4)} 0 0 1 ${n(-cw)} 0z`; if (i % 2) aw += q; else aw2 += q; }
    b += P(aw2, ' fill="#fff" stroke="#111" stroke-width="2"') + P(aw);
    b += `<rect x="${x + 18}" y="${t + 60}" width="140" height="84" fill="#fff"/>` + line(`M${x + 88} ${t + 60}v84M${x + 18} ${t + 116}h140`, 3) + `<rect x="${x + 182}" y="${t + 56}" width="66" height="${sh - 56}" fill="#fff"/><rect x="${x + 189}" y="${t + 63}" width="52" height="${sh - 63}"/><rect x="${x + 197}" y="${t + 72}" width="36" height="58" fill="#fff"/><circle cx="${x + 235}" cy="${t + 142}" r="3" fill="#fff"/>`;
    b += P(`M${x + 32} ${t + 116}v-26h16v26zM${x + 56} ${t + 116}v-14h20v14zM${x + 102} ${t + 116}v-32h12v32zM${x + 122} ${t + 116}v-20h22v20z`);
    // the board outside: a scan-to-pay stand
    const qx = x + sw + 40; b += P(`M${qx} ${y - 92}h64v72h-64zM${qx + 6} ${y - 22}h6l-8 22h-6zM${qx + 52} ${y - 22}h6l8 22h-6z`) + `<rect x="${qx + 8}" y="${y - 84}" width="48" height="48" fill="#fff"/>`;
    let q = ''; [[0, 0], [30, 0], [0, 30]].forEach(([a, c]) => { q += `M${qx + 11 + a} ${y - 81 + c}h12v12h-12zm3 3v6h6v-6z`; }); for (let i = 0; i < 26; i++){ const a = Math.floor(r(0, 14)), c = Math.floor(r(0, 14)); if ((a < 5 && c < 5) || (a > 8 && c < 5) || (a < 5 && c > 8)) continue; q += `M${qx + 11 + a * 3} ${y - 81 + c * 3}h3v3h-3z`; } b += P(q, ' fill-rule="evenodd"');
    b += bush(x - 34, y + 1, 22); }
  { [[3476, 'phone', .98], [3524, 'cheer', 1.02], [3576, 'stand', .94], [3626, 'wave', 1]].forEach(([x, p, s]) => { b += man(p, x, y, s, true); }); }
  b += lamp(3730, y, 190) + tree(3860, y, 240) + bush(3960, y + 1, 26) + tree(4110, y, 200);
  save('walk', w, h, base + b, defs);
}
/* ---------- 4. one to one: two desks, one call ---------- */
{
  const w = 1240, h = 440, y = 390, g = ground(w, h, y, 'p'); let b = '';
  const desk = '<g>' + P(`M-38 ${y - 78}h76v9h-76zM-26 ${y - 70}h7l-6 70h-7zM20 ${y - 70}h7l8 70h-7zM-24 ${y - 32}h50v5h-50z`) + manAt('sit', 0, y - 92, 1.08) +
    P(`M72 ${y - 118}h206v10h-206zM86 ${y - 109}h9l-7 109h-9zM254 ${y - 109}h9l9 109h-9z`) + P(`M92 ${y - 123}h66l4 5h-72zM156 ${y - 122}L183 ${y - 172}h5L162 ${y - 120}z`) + '</g>';
  b += `<g transform="translate(250 0)">${desk}` + P(`M214 ${y - 118}h26v-20h-26zM240 ${y - 134}h7q5 0 5 6t-6 6h-6v-3h5q3 0 3-3t-3-3h-5z`) + '</g>';
  b += `<g transform="translate(990 0) scale(-1 1)">${desk}` + P(`M210 ${y - 124}h34v6h-34zM213 ${y - 130}h30v6h-30zM210 ${y - 136}h32v6h-32z`) + '</g>';
  b += tree(110, y, 250) + tree(1140, y, 210) + bush(620, y + 1, 20) + bush(180, y + 1, 22);
  save('pair', w, h, g.svg + b, g.defs);
}
/* ---------- 5. closing: setting off over the hill, towards the sun ---------- */
{
  const w = 1600, h = 420, top = 210; let d = `M0 380`; const Y = x => 372 - 160 * Math.exp(-Math.pow((x - 800) / 420, 2));
  for (let x = 0; x <= w; x += 14) d += `L${x} ${n(Y(x) + r(-1.6, 1.6))}`;
  d += `V${h}H0Z`; let g = '';
  for (let x = 40; x < w - 40; x += r(4, 11)){ const y = Y(x) + 2, hh = r(4, 15), b2 = r(-6, 6); g += `M${n(x - 1.6)} ${n(y)}Q${n(x + b2 * .3)} ${n(y - hh * .6)} ${n(x + b2)} ${n(y - hh)}Q${n(x + b2 * .4 + 1.6)} ${n(y - hh * .5)} ${n(x + 1.6)} ${n(y)}Z`; }
  let b = tree(430, Y(430) + 4, 150) + tree(1210, Y(1210) + 4, 190) + bush(1080, Y(1080) + 4, 26);
  const p = F.walk(1.1); b += `<path transform="translate(790 ${n(Y(790) - F.footY(p) + 3)})" d="${F.man(p)}"/>`;
  const defs = fade('ev', w, h, 300) + edgeFade('eh', w, .12) + `<mask id="ea"><rect width="${w}" height="${h}" fill="url(#eh)"/></mask><mask id="eb"><rect width="${w}" height="${h}" fill="url(#ev)"/></mask>`;
  save('hill', w, h, `<g mask="url(#ea)"><g mask="url(#eb)">${P(d)}</g>${P(g)}</g>${b}`, defs);
}
