'use strict';
{
// ---------- Småverktøy ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kr = n => n.toLocaleString('nb-NO', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const hele = n => (Math.round(n) + 0).toLocaleString('nb-NO');
const num = t => { const n = parseFloat(t.replace(/\s/g, '').replace(',', '.')); return n >= 0 ? Math.round(n * 100) / 100 : null; };
const liste = x => x == null ? [] : Array.isArray(x) ? x : [x];
const DAG = 864e5;

// ---------- Kategorier (rekkefølgen styrer lista) og ikoner ----------
const CC = {'Frukt og grønt': '#d9a514', 'Brød': '#b97a45', 'Meieri og ost': '#5fa8dc', 'Kjøtt og fisk': '#e0705f', 'Tørrvarer': '#c79a2e', 'Frys': '#58b7cf', 'Drikke': '#e08a2e', 'Snacks': '#9a62b8', 'Husholdning': '#69b34c', 'Hygiene': '#3fb0a5', 'Fastfood': '#d8402f', 'Tobakk og snus': '#6d7480', 'Annet': '#b08a9c'};
const KN = {carton: 'Kartong', bag: 'Pose', box: 'Eske', can: 'Boks', jar: 'Glass', bottle: 'Flaske', tube: 'Tube', fruit: 'Frukt', fish: 'Fisk', roll: 'Rull', burger: 'Burger', snus: 'Snusboks', q: 'Annet'};
const shape={carton:'<path d="M8 14 14 5h14l5 9v31H8z" fill="C"/><path d="M27 14h6v31h-6z" fill="#0002"/><path d="M14 2h14v4H14z" fill="C"/><path d="M12 22h12v11H12z" fill="#fff"/>',
bag:'<path d="M9 8h22l3 37H6z" fill="C"/><path d="M8 3h24v6H8z" fill="C"/><path d="M8 8h24v2H8z" fill="#0003"/><path d="M13 20h14v13H13z" fill="#fff"/>',
box:'<path d="M6 8h23v37H6z" fill="C"/><path d="m29 8 6-4v37l-6 4z" fill="C"/><path d="m29 8 6-4v37l-6 4z" fill="#0003"/><path d="m6 8 6-4h23l-6 4z" fill="#fff8"/><path d="M10 18h15v12H10z" fill="#fff"/>',
can:'<path d="M7 11h26v29q-13 7-26 0z" fill="C"/><ellipse cx="20" cy="11" rx="13" ry="4" fill="#c9c9cf"/><path d="M7 20h26v11q-13 6-26 0z" fill="#fff"/>',
tube:'<path d="M9 4h22l-5 33H14z" fill="C"/><path d="M14 37h12v8H14z" fill="#fff" stroke="#0003"/><path d="M14 14h12l-1 12H15z" fill="#fff"/>',
bottle:'<path d="M16 2h8v8h-8z" fill="#fff" stroke="#0003"/><path d="M14 10h12q6 4 6 11v24H8V21q0-7 6-11z" fill="C"/><path d="M12 24h16v13H12z" fill="#fff"/>',
jar:'<path d="M9 5h22v7H9z" fill="#c9c9cf"/><path d="M10 12h20q4 3 4 8v25H6V20q0-5 4-8z" fill="C"/><path d="M6 23h28v13H6z" fill="#fff"/>',
fruit:'<path d="M20 15q-6-5-12 0-6 7-1 19 6 12 13 8 7 4 13-8 5-12-1-19-6-5-12 0z" fill="C"/><path d="M20 15q0-6 3-10" fill="none" stroke="#7a4a2a" stroke-width="2.5"/><path d="M23 9q6-6 11-3-4 6-11 3z" fill="#5fa04a"/>',
fish:'<path d="M3 25q12-15 25 0l9-8v16l-9-8q-13 15-25 0z" fill="C"/><circle cx="11" cy="23" r="2" fill="#fff"/>',
roll:'<path d="M5 12h30v28H5z" fill="C"/><ellipse cx="20" cy="12" rx="15" ry="6" fill="#fff" stroke="#0003"/><ellipse cx="20" cy="12" rx="5" ry="2" fill="#0005"/>',
burger:'<path d="M5 22q0-13 15-13t15 13z" fill="C"/><path d="M4 23h32l-4 5-5-3-5 4-5-4-5 3-4-1z" fill="#5fa04a"/><path d="M5 28h30v5H5z" fill="#7a3d2a"/><path d="M5 34h30q0 7-6 7H11q-6 0-6-7z" fill="C"/>',
snus:'<ellipse cx="20" cy="30" rx="16" ry="9" fill="C"/><path d="M4 23h32v7H4z" fill="C"/><ellipse cx="20" cy="23" rx="16" ry="9" fill="C" stroke="#fff" stroke-width="1.5"/><ellipse cx="20" cy="23" rx="9" ry="5" fill="#fff"/>',
q:'<path d="M7 7h26v36H7z" fill="C"/><path d="M13 18h14v12H13z" fill="#fff"/>'};
const ikon = (k, g) => `<svg class="pic" viewBox="0 0 40 48" aria-hidden="true">${(shape[k] || shape.q).replaceAll('"C"', `"${CC[g] || CC.Annet}"`)}</svg>`;
const pic = r => r.k === 'img' && r.img ? `<img class="pic" src="${esc(r.img)}" alt="" loading="lazy" data-g="${esc(r.g)}">` : ikon(r.k, r.g);
// Mangler nett eller bilde: vis ikon i stedet
document.addEventListener('error', e => { if (e.target.matches?.('img.pic')) e.target.outerHTML = ikon('q', e.target.dataset.g); }, true);

// Gjetter kategori ut fra ordene hos Kassalapp. Første treff vinner, så rekkefølgen betyr noe.
const ORD = [
  ['Tobakk og snus', /snus|tobakk|sigarett|nikotin/],
  ['Fastfood', /fast ?food|hurtigmat|gatekjøkken|kebab|mcdonald|burger king|big mac/],
  ['Frys', /frys|frossen|frosne|iskrem/],
  ['Hygiene', /hygiene|tann|shampoo|sjampo|dusj|deodorant|hudpleie|hårpleie|bleie|personlig/],
  ['Husholdning', /hushold|rengjør|vaske|oppvask|papir|hus og hjem|såpe/],
  ['Snacks', /snack|sjokolade|godteri|chips|kjeks|nøtter|sukkertøy/],
  ['Drikke', /drikke|brus|kaffe|juice|saft|energidrikk|mineralvann|cola|pepsi|(?<!\p{L})(te|øl|vann)(?!\p{L})/u],
  ['Brød', /brød|bakeri|bakevare|lompe|lefse|rundstykke/],
  ['Kjøtt og fisk', /kjøtt|fisk|sjømat|kylling|pølse|laks|bacon|skinke/],
  ['Meieri og ost', /meieri|melk|yoghurt|smør|fløte|rømme|egg(?!\p{L})|ost(?!\p{L})/u],
  ['Frukt og grønt', /frukt|grønnsak|grønt/],
  ['Tørrvarer', /tørr|pasta|krydder|saus|hermeti|mel(?!\p{L})|ris(?!\p{L})|gryn|middag|baking/u]
];
const gjett = (...tekster) => { for (const t of tekster) { const h = ORD.find(([, re]) => re.test(String(t).toLowerCase())); if (h) return h[0]; } return 'Annet'; };
const IK = {'Frukt og grønt': 'fruit', 'Brød': 'bag', 'Meieri og ost': 'carton', 'Kjøtt og fisk': 'fish', 'Tørrvarer': 'box', 'Frys': 'box', 'Drikke': 'bottle', 'Snacks': 'bag', 'Husholdning': 'bottle', 'Hygiene': 'tube', 'Fastfood': 'burger', 'Tobakk og snus': 'snus', 'Annet': 'q'};

// ---------- Lagring, alt ligger på telefonen ----------
// vare:  {id, n: navn, g: kategori, k: ikon, img, own: din pris uten pant, pant: null = appen gjetter, est: anslag, d: dato for anslaget, at: sist hentet}
// liste: {id, q: antall, d: handlet}
// kv:    kvitteringer {id, t: 'ÅÅÅÅ-MM-DD', b: butikk, sum: betalt totalt, lapp: pantelapp trukket fra, v: [{id, n, g, q, p: pris per stk uten pant, pant: per stk}]}
const LAGER = 'handleapp-data', NLAGER = 'handleapp-kassalapp-nokkel';
const les = k => { try { return localStorage.getItem(k); } catch { return null; } };
const tall = x => typeof x === 'number' && isFinite(x) && x >= 0 ? x : null;
function rens(d) {      // gjør lagrede og importerte data trygge å bruke
  if (!d || !Array.isArray(d.reg) || !Array.isArray(d.list)) return null;
  const reg = [...new Map(d.reg.filter(r => r && r.id && r.n).map(r => [String(r.id), {id: String(r.id), n: String(r.n), g: CC[r.g] ? r.g : 'Annet', k: r.k === 'img' || KN[r.k] ? r.k : 'q', img: /^https:/.test(r.img) ? r.img : null, own: tall(r.own), pant: tall(r.pant), est: tall(r.est), d: tall(r.d), at: tall(r.at)}])).values()];
  const ids = new Set(reg.map(r => r.id));
  const list = [...new Map(d.list.filter(e => e && ids.has(String(e.id))).map(e => [String(e.id), {id: String(e.id), q: Math.max(1, Math.round(e.q) || 1), d: !!e.d}])).values()];
  const kv = [...new Map(liste(d.kv).filter(k => k && k.id && /^\d{4}-\d\d-\d\d$/.test(k.t)).map(k => [String(k.id), {id: String(k.id), t: k.t, b: String(k.b || ''), sum: tall(k.sum), lapp: tall(k.lapp) || 0, v: liste(k.v).filter(x => x && x.n).map(x => ({id: x.id ? String(x.id) : null, n: String(x.n), g: CC[x.g] ? x.g : 'Annet', q: Math.max(1, Math.round(x.q) || 1), p: tall(x.p), pant: tall(x.pant) || 0}))}])).values()];
  return {v: 1, show: d.show !== false, lapp: tall(d.lapp) || 0, reg, list, kv};
}
let S; try { S = rens(JSON.parse(les(LAGER))); } catch {} S ||= {v: 1, show: true, lapp: 0, reg: [], list: [], kv: []};
let nokkel = les(NLAGER) || '', lagret = true;
const save = () => { try { localStorage.setItem(LAGER, JSON.stringify(S)); lagret = true; } catch { if (lagret) toast('Telefonen fikk ikke lagret lista'); lagret = false; } };
navigator.storage?.persist?.().catch(() => {});

const item = id => S.reg.find(r => r.id === id);
const pris = r => r.own ?? r.est;
// Pant: 2 kr til og med 0,5 liter, 3 kr over. Gjettes fra navnet til du har rettet den selv.
function gjettPant(n, g) {
  n = String(n).toLowerCase();
  if (g !== 'Drikke' || /kaffe|juice|saft|sirup|melk|kakao|smoothie|pulver|kartong|bag in box|(?<!\p{L})te(?!\p{L})/u.test(n)) return 0;
  const v = n.match(/(\d+(?:[.,]\d+)?)\s*(liter|l|dl|cl|ml)(?!\p{L}{2})/u), ant = n.match(/(\d+)\s*-?\s*(?:x|×|pk|pack|stk)/) || n.match(/[x×]\s*(\d+)(?![\d.,]*\s*(?:l|dl|cl|ml))/);
  const vol = v ? parseFloat(v[1].replace(',', '.')) / {l: 1, liter: 1, dl: 10, cl: 100, ml: 1000}[v[2]] : /boks/.test(n) ? .5 : 0;
  return vol ? (vol <= .5 ? 2 : 3) * Math.max(1, Math.min(24, ant ? Number(ant[1]) : 1)) : 0;
}
const pant = r => r.pant ?? gjettPant(r.n, r.g);
const medPant = r => pris(r) == null ? 0 : pris(r) + pant(r);
const krk = n => Number.isInteger(n) ? String(n) : kr(n);
const gammel = r => r.own == null && r.est != null && (!r.d || Date.now() - r.d > 60 * DAG);

// ---------- Tegning ----------
let view = 'list';
const tag = (r, q = 1) => !S.show ? '' : pris(r) == null ? '<span class="tag none">uten pris</span>' : `<span class="tag">${kr(pris(r) * q)}</span>`;
const sub = (r, q) => [q > 1 ? q + ' stk' : '', !S.show || pris(r) == null ? '' : r.own != null ? 'din pris' : gammel(r) ? (r.d ? 'gammelt anslag fra ' + new Date(r.d).getFullYear() : 'gammelt anslag') : 'anslag', S.show && pant(r) ? `+ ${krk(pant(r) * (q || 1))} kr pant` : ''].filter(Boolean).join(' · ');
const li = e => { const r = item(e.id), i = esc(r.id); return `<li class="${e.d ? 'done' : ''}"><button class="chk" data-chk="${i}" aria-pressed="${!!e.d}" aria-label="Handlet: ${esc(r.n)}"><i>${e.d ? '<svg viewBox="0 0 16 16"><path d="m2 8 4 4 8-8"/></svg>' : ''}</i></button>${pic(r)}<button class="info" data-ed="${i}"><b>${esc(r.n)}</b><small>${sub(r, e.q)}</small></button><button class="prisb" data-ed="${i}" data-pris aria-label="Endre pris på ${esc(r.n)}">${tag(r, e.q)}</button></li>`; };
const grupper = (a, hent, f) => Object.keys(CC).map(g => { const m = a.filter(x => hent(x).g === g); return m.length ? `<li class="cat">${g}</li>` + m.map(f).join('') : ''; }).join('');

function draw() {
  save();
  const t = S.list.filter(e => !e.d), d = S.list.filter(e => e.d);
  const sum = a => a.reduce((s, e) => s + medPant(item(e.id)) * e.q, 0), pantsum = S.list.reduce((s, e) => { const r = item(e.id); return s + (pris(r) == null ? 0 : pant(r)) * e.q; }, 0), uten = S.list.filter(e => pris(item(e.id)) == null).length;
  $('sum').textContent = S.show ? 'ca. ' + hele(sum(S.list) - S.lapp) + ' kr' : t.length + ' igjen';
  $('cart').textContent = `${d.length} av ${S.list.length} i korga` + (S.show && d.length ? `, å betale ca. ${hele(sum(d) - S.lapp)} kr` : '');
  $('nop').textContent = !S.show ? '' : [pantsum ? `inkl. ${krk(pantsum)} kr pant` : '', uten ? `+ ${uten} uten pris` : ''].filter(Boolean).join(', ');
  $('fill').style.width = (S.list.length ? d.length / S.list.length * 100 : 0) + '%';
  $('todo').innerHTML = grupper(t, e => item(e.id), li) || `<li class="empty">${d.length ? 'Alt er i korga.' : 'Lista er tom. Skann noe som er tomt hjemme.'}</li>`;
  $('lappt').textContent = S.lapp ? '− ' + kr(S.lapp) : 'Legg inn'; $('lappt').className = S.lapp ? 'tag' : 'tag none';
  $('done').innerHTML = d.map(li).join(''); $('donebox').hidden = !d.length;
  $('reg').innerHTML = grupper([...S.reg].sort((a, b) => a.n.localeCompare(b.n, 'nb')), r => r, r => `<li>${pic(r)}<button class="info" data-ed="${esc(r.id)}"><b>${esc(r.n)}</b><small>${sub(r)}</small></button>${tag(r)}<button class="ghost" data-add="${esc(r.id)}" aria-label="Legg ${esc(r.n)} på lista">+</button></li>`) || '<li class="empty">Ingen varer ennå.</li>';
  $('showp').checked = S.show;
  $('nstatus').textContent = nokkel ? 'Nøkkelen er lagret på denne telefonen.' : 'Lim inn nøkkelen for å finne varer når du skanner. Den lagres bare på denne telefonen.';
  $('nslett').hidden = !nokkel;
  forbruk();
  for (const v of ['list', 'reg', 'fb', 'set']) $('v-' + v).hidden = v !== view;
  $('top').hidden = view !== 'list'; $('top2').hidden = view !== 'fb'; $('title').textContent = {list: 'Handlelista', reg: 'Varene mine', fb: 'Forbruk', set: 'Oppsett'}[view];
  for (const b of $('nav').children) b.dataset.v === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
}

// ---------- Melding med angre ----------
let forrige = null, tm;
function toast(t, kopi) { forrige = kopi || null; $('undo').hidden = !kopi; $('tt').textContent = t; $('toast').hidden = false; clearTimeout(tm); tm = setTimeout(() => $('toast').hidden = true, 5000); }
$('undo').onclick = () => { if (forrige) S = JSON.parse(forrige); $('toast').hidden = true; draw(); };
const kopi = () => JSON.stringify(S);

// ---------- Legge til ----------
function put(id) {
  let e = S.list.find(x => x.id === id && !x.d);
  if (e) e.q++; else { S.list = S.list.filter(x => x.id !== id); S.list.unshift(e = {id, q: 1, d: false}); }
  draw(); frisk(id); return e.q;
}
function add(id) { const o = kopi(), q = put(id); toast(item(id).n + (q > 1 ? `: nå ${q} stk` : ' lagt til'), o); }
function typed() {
  const n = $('q').value.trim(); if (!n) return;
  const o = kopi(); let r = S.reg.find(x => x.n.toLowerCase() === n.toLowerCase());
  if (!r) { const g = gjett(n); r = {id: 'm' + Date.now(), n: n[0].toUpperCase() + n.slice(1), g, k: IK[g], img: null, own: null, est: null, d: null, at: null}; S.reg.push(r); }
  $('q').value = ''; sug(); put(r.id); toast(r.n + ' lagt til', o);
}
// Søker i lagrede varer. Alle ordene må finnes i navnet eller kategorien, og treff først i navnet kommer øverst.
const flat = t => t.toLowerCase().replace(/\s+/g, ' ').trim();
function finn(sok) {
  const q = flat(sok), ord = q.split(' '), tett = q.replace(/ /g, '');
  return S.reg.map(r => {
    const n = flat(r.n), g = r.g.toLowerCase();
    const p = n === q ? 0 : n.startsWith(q) ? 1 : ord.every(o => (' ' + n).includes(' ' + o)) ? 2 : ord.every(o => n.includes(o)) || n.replace(/ /g, '').includes(tett) ? 3 : ord.every(o => n.includes(o) || g.includes(o)) ? 4 : 9;
    return {r, p};
  }).filter(x => x.p < 9).sort((a, b) => a.p - b.p || a.r.n.localeCompare(b.r.n, 'nb')).map(x => x.r);
}
function sug() {
  const q = $('q').value.trim(), f = q ? finn(q) : [];
  $('v-list').classList.toggle('sok', !!q);
  $('sug').innerHTML = !q ? '' : f.slice(0, 8).map(r => {
    const l = S.list.find(e => e.id === r.id);
    return `<li><button type="button" class="treff" data-add="${esc(r.id)}">${pic(r)}<span class="info"><b>${esc(r.n)}</b><small>${l ? (l.d ? 'ligger i korga' : `på lista, ${l.q} stk`) : sub(r) || esc(r.g)}</small></span>${tag(r)}<i class="pluss">+</i></button></li>`;
  }).join('') + (f.length > 8 ? `<li><small>${f.length - 8} til. Skriv litt mer for å finne den.</small></li>` : '')
    + (f.some(r => flat(r.n) === flat(q)) ? '' : `<li><button type="button" class="ghost ny" data-new>Legg til «${esc(q)}» som ny vare</button></li>`);
}
$('q').oninput = sug; // Enter lager bare ny vare når ingenting ligner. Ellers lukkes tastaturet, så du kan velge fra treffene.
$('addf').onsubmit = e => { e.preventDefault(); const q = $('q').value, f = finn(q); if (!q.trim()) return; if (!f.length || flat(f[0].n) === flat(q)) typed(); else $('q').blur(); };

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.v) { view = D.v; draw(); document.querySelector('main').scrollTop = 0; }
  if (D.chk) { const x = S.list.find(l => l.id === D.chk), o = kopi(); x.d = !x.d; draw(); toast(item(x.id).n + (x.d ? ' er i korga' : ' er tilbake på lista'), o); }
  if (D.add) { $('q').value = ''; sug(); add(D.add); }
  if ('new' in D) typed();
  if (D.ed) { openEd(D.ed); if ('pris' in D) $('ep').focus(); }
  if (D.pant) $('epa').value = D.pant;
  if (D.dag) { dag = dag === D.dag ? null : D.dag; forbruk(); }
  if (D.kv) { const k = S.kv.find(x => x.id === D.kv); if (k) aapneKv(k); }
  if (D.butikk) { $('kb').value = D.butikk; butikker(); }
});
$('clear').onclick = () => { const o = kopi(); S.list = S.list.filter(e => !e.d); draw(); toast('Handlede varer er tømt', o); };

// ---------- Pantelapp ----------
$('lappb').onclick = () => { $('ld').value = S.lapp ? kr(S.lapp) : ''; $('lslett').hidden = !S.lapp; $('lapp').showModal(); $('ld').focus(); };
const settLapp = (n, t) => { const o = kopi(); S.lapp = n; $('lapp').close(); draw(); toast(t, o); };
$('lf').onsubmit = e => { e.preventDefault(); const n = num($('ld').value) || 0; if (n === S.lapp) return $('lapp').close(); settLapp(n, n ? `Trekker fra ${kr(n)} kr` : 'Pantelappen er fjernet'); };
$('lslett').onclick = () => settLapp(0, 'Pantelappen er fjernet'); $('lx').onclick = () => $('lapp').close();

// ---------- Kategori- og ikonvelger ----------
const chosen = p => document.querySelector(`input[name=${p}k]:checked`)?.value || 'q';
function icons(p, k, g, img) {
  const en = (v, navn, bilde) => `<label><input type="radio" name="${p}k" value="${v}" aria-label="${navn}"${v === k ? ' checked' : ''}>${bilde}</label>`;
  $(p + 'k').innerHTML = (img ? en('img', 'Bilde', pic({k: 'img', img, g})) : '') + Object.keys(KN).map(x => en(x, KN[x], ikon(x, g))).join('');
}
for (const p of ['u', 'e']) {
  $(p + 'g').innerHTML = Object.keys(CC).map(g => `<option>${g}</option>`).join('');
  $(p + 'g').onchange = () => { icons(p, chosen(p), $(p + 'g').value, p === 'e' ? cur?.img : null); if (p === 'e') visPant(); };
}

// ---------- Rett vare ----------
let cur = null, cq = 0, pantVist = 0;
function visPant() {
  const g = $('eg').value; pantVist = cur.pant ?? gjettPant($('en').value, g);
  $('epa').value = pantVist ? krk(pantVist) : ''; $('pantboks').hidden = g !== 'Drikke' && !pantVist;
}
function openEd(id) {
  cur = item(id); const l = view === 'list' ? S.list.find(e => e.id === id) : null; cq = l ? l.q : 0;
  $('en').value = cur.n; $('ep').value = cur.own == null ? '' : kr(cur.own); $('ep').placeholder = cur.est == null ? 'Ingen pris' : 'Anslag: ' + kr(cur.est);
  $('einfo').textContent = cur.est == null ? '' : 'La feltet stå tomt for å bruke anslaget.';
  $('eg').value = cur.g; visPant(); icons('e', cur.k, cur.g, cur.img);
  $('eqbox').hidden = !l; $('eq').textContent = cq; $('edel').textContent = l ? 'Fjern fra lista' : 'Slett varen';
  $('edit').showModal();
}
$('plus').onclick = () => $('eq').textContent = ++cq;
$('minus').onclick = () => $('eq').textContent = cq = Math.max(1, cq - 1);
$('ex').onclick = () => $('edit').close();
$('edel').onclick = () => { const o = kopi(); S.list = S.list.filter(e => e.id !== cur.id); if (!cq) S.reg = S.reg.filter(r => r.id !== cur.id); $('edit').close(); if ($('scan').open) klar(); draw(); toast(cur.n + (cq ? ' fjernet fra lista' : ' slettet'), o); };
$('ef').onsubmit = e => {
  e.preventDefault(); const r = item(cur.id);
  if (r) { r.own = num($('ep').value); const pa = num($('epa').value) ?? 0; if (pa !== pantVist) r.pant = pa; r.n = $('en').value.trim() || r.n; r.g = $('eg').value; r.k = chosen('e'); const l = S.list.find(x => x.id === r.id); if (l && cq) l.q = cq; }
  $('edit').close(); draw(); if ($('scan').open && r) $('res').innerHTML = `<b>${esc(r.n)}</b> er lagret.`;
};

// ---------- Kassalapp ----------
const UTELAT = /engrosnett|havaristen/i;       // engrospakker og restpartier gir feil pris per stk
function anslag(varer) {
  const p = varer.filter(x => !UTELAT.test(liste(x.store)[0]?.name || '')).map(x => {
    const c = liste(x.current_price)[0], o = c && typeof c === 'object';
    return {p: tall(Number((o ? c.price : c) ?? NaN)), d: Date.parse(o ? c.date : '') || 0};
  }).filter(x => x.p);
  const ferske = p.filter(x => Date.now() - x.d < 60 * DAG).sort((a, b) => a.p - b.p);
  const v = ferske.length ? ferske[(ferske.length - 1) >> 1] : p.sort((a, b) => b.d - a.d)[0];   // midtpris, ellers nyeste gamle
  return v ? {est: v.p, d: v.d || null} : {est: null, d: null};
}
// Gir {vare}, {ukjent: navn} eller {feil: tekst}
async function hent(kode) {
  if (!nokkel) return {feil: 'Legg inn API-nøkkelen under Oppsett for å finne varer.'};
  let r, j;
  try {
    r = await fetch('https://kassal.app/api/v1/products/ean/' + kode, {headers: {Authorization: 'Bearer ' + nokkel, Accept: 'application/json'}, signal: AbortSignal.timeout?.(12000)});
    j = await r.json().catch(() => null);
  } catch { return {feil: 'Fikk ikke kontakt med Kassalapp.'}; }
  if (r.status === 401 || r.status === 403) return {feil: 'Kassalapp godtok ikke nøkkelen. Sjekk den under Oppsett.'};
  if (r.status === 429) return {feil: 'For mange oppslag på kort tid. Vent et minutt.'};
  if (!r.ok && r.status !== 404) return {feil: 'Kassalapp svarte med feil ' + r.status + '.'};
  const varer = r.ok ? liste(j?.data?.products).filter(x => x?.name) : [];
  if (!varer.length) {
    let navn = '';
    try { const o = await (await fetch(`https://world.openfoodfacts.org/api/v2/product/${kode}?fields=product_name`, {signal: AbortSignal.timeout?.(6000)})).json(); navn = o.product?.product_name || ''; } catch {}
    return {ukjent: navn};
  }
  const v = varer.find(x => x.image) || varer[0], img = /^https:/.test(v.image || '') ? v.image : null;
  const g = gjett(varer.flatMap(x => liste(x.category).map(c => c.name)).join(' '), v.name);
  return {vare: {id: kode, n: v.name, g, k: img ? 'img' : IK[g], img, own: null, ...anslag(varer), at: Date.now()}};
}
// Oppdaterer anslaget i bakgrunnen når det er over en uke gammelt
async function frisk(id) {
  const r = item(id); if (!r || !/^\d{8,13}$/.test(id) || !nokkel || Date.now() - (r.at || 0) < 7 * DAG) return;
  const s = await hent(id), n = item(id); if (!s.vare || !n) return;
  n.at = Date.now(); if (s.vare.est != null) { n.est = s.vare.est; n.d = s.vare.d; } if (!n.img) n.img = s.vare.img; draw();
}

// ---------- Skanning ----------
const gyldig = k => /^(\d{8}|\d{13})$/.test(k) && [...k].reverse().reduce((s, d, i) => s + d * (i % 2 ? 3 : 1), 0) % 10 === 0;
let leser = null, opptatt = false, runde = 0, siste = null, angre = null;
function klar() { opptatt = false; if (leser) { leser.nullstill(); leser.paa = true; } $('cam').classList.remove('ok'); siste = null; $('resb').hidden = $('unk').hidden = true; $('ean').value = ''; $('res').textContent = leser ? 'Hold telefonen 15–20 cm unna. Koden trenger ikke ligge rett.' : 'Skriv inn tallene under strekkoden.'; $('scan').scrollTo(0, 0); }

async function kamera() {
  if (!navigator.mediaDevices) return $('res').textContent = 'Kameraet er ikke tilgjengelig her. Ta bilde av koden, eller skriv inn tallene.';
  const min = runde; $('res').textContent = 'Starter kameraet …';
  try {
    const l = await Leser.start($('video'), kode => { if (!opptatt && min === runde) { $('cam').classList.add('ok'); funnet(kode); } });
    if (min !== runde) return l.stopp();          // lukket mens kameraet startet
    leser = l; l.paa = !opptatt;
    $('kam').hidden = !l.zoom && !l.lykt; $('zoom').hidden = document.querySelector('label[for=zoom]').hidden = !l.zoom; $('lykt').hidden = !l.lykt; $('lykt').setAttribute('aria-pressed', 'false');
    if (l.zoom) { const z = Math.max(l.zoom.min, Math.min(l.zoom.max, Number(les('handleapp-zoom')) || 2)); $('zoom').min = l.zoom.min; $('zoom').max = l.zoom.max; $('zoom').value = z; l.settZoom(z); }
    if (!opptatt) klar();
  } catch (f) { if (min === runde && !opptatt) $('res').textContent = f?.name === 'NotAllowedError' ? 'Appen fikk ikke bruke kameraet. Gi tillatelse, ta bilde av koden eller skriv inn tallene.' : 'Kameraet startet ikke. Ta bilde av koden, eller skriv inn tallene.'; }
}
const slukk = () => { runde++; leser?.stopp(); leser = null; };
$('zoom').oninput = e => { leser?.settZoom(Number(e.target.value)); try { localStorage.setItem('handleapp-zoom', e.target.value); } catch {} };
$('lykt').onclick = e => { const p = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', p); leser?.settLykt(p); };
$('scanb').onclick = () => { slukk(); klar(); $('scan').showModal(); kamera(); };
$('scanx').onclick = () => $('scan').close();
$('scan').addEventListener('close', slukk);
// iPhonen stopper kameraet når du bytter app, så start det på nytt
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('scan').open && leser && leser.spor.readyState === 'ended') { slukk(); kamera(); } });
$('fotob').onclick = () => $('foto').click();
$('foto').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  $('res').textContent = 'Leser bildet …'; const k = await Leser.foto(f); if (!$('scan').open) return;
  if (k) funnet(k); else $('res').textContent = 'Fant ingen strekkode i bildet. Prøv litt lenger unna, med koden midt i bildet.';
};

async function funnet(raa) {
  let kode = String(raa).replace(/\D/g, ''); if (kode.length === 12) kode = '0' + kode;
  if (!gyldig(kode)) { $('res').textContent = 'Strekkoden stemmer ikke. Prøv igjen.'; return; }
  opptatt = true; if (leser) leser.paa = false; $('resb').hidden = $('unk').hidden = true; siste = kode; const min = runde;
  if (!item(kode)) {
    $('res').textContent = 'Slår opp …';
    const s = await hent(kode); if (min !== runde || siste !== kode) return;
    if (!s.vare) {
      $('res').textContent = (s.feil || (kode[0] === '2' ? 'Dette er trolig butikkens egen kode.' : 'Fant ikke varen i Kassalapp.')) + ' Skriv den inn én gang, så husker appen den.';
      $('un').value = s.ukjent || ''; $('up').value = ''; const g = gjett(s.ukjent || ''); $('ug').value = g; icons('u', IK[g], g); $('unk').hidden = false; return;
    }
    angre = kopi(); S.reg.push(s.vare);
  } else angre = kopi();
  visTreff(kode, put(kode));
}
function visTreff(kode, q) {
  const r = item(kode);
  $('res').innerHTML = `<b>${esc(r.n)}</b> er på lista${q > 1 ? `, nå ${q} stk` : ''}.<br><small>${esc(r.g)}${S.show && pris(r) != null ? ` · ${kr(pris(r))} kr, ${sub(r)}` : ''}</small>`;
  $('resb').hidden = false;
}
$('neste').onclick = klar; $('uavbryt').onclick = klar;
$('resed').onclick = () => openEd(siste);
$('resun').onclick = () => { S = JSON.parse(angre); draw(); klar(); };
$('eform').onsubmit = e => { e.preventDefault(); if ($('ean').value.trim()) funnet($('ean').value); };
$('unk').onsubmit = e => {
  e.preventDefault(); const n = $('un').value.trim(); if (!n) return $('un').focus();
  angre = kopi(); S.reg.push({id: siste, n, g: $('ug').value, k: chosen('u'), img: null, own: num($('up').value), est: null, d: null, at: null});
  $('unk').hidden = true; visTreff(siste, put(siste)); $('scan').scrollTo(0, 0);
};

// ---------- Kvitteringer ----------
const linjesum = x => x.p == null ? 0 : (x.p + (x.pant || 0)) * x.q;
const to = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${to(d.getMonth() + 1)}-${to(d.getDate())}`;
const varesum = k => Math.round(k.v.reduce((s, x) => s + linjesum(x), 0) * 100) / 100, netto = k => Math.round((varesum(k) - (k.lapp || 0)) * 100) / 100, ksum = k => k.sum ?? netto(k);
let K = null, fraLista = false;          // kvitteringen som er åpen i dialogen
const valg = g => Object.keys(CC).map(x => `<option${x === g ? ' selected' : ''}>${x}</option>`).join('');
function linjer() {
  $('kl').innerHTML = K.v.map((x, i) => `<div class="kl"><input class="kn" id="kn${i}" value="${esc(x.n)}" placeholder="Hva kjøpte du?" aria-label="Navn"><button type="button" class="ghost" data-bort="${i}" aria-label="Ta bort linja">×</button><select id="kg${i}" aria-label="Kategori">${valg(x.g)}</select><input id="kq${i}" inputmode="numeric" value="${x.q}" aria-label="Antall"><input id="kp${i}" inputmode="decimal" value="${x.p == null ? '' : kr(x.p)}" placeholder="Pris/stk" aria-label="Pris per stk uten pant"><label class="pantr" id="kr${i}"${x.g === 'Drikke' || x.pant ? '' : ' hidden'}>Pant per stk<input id="ka${i}" inputmode="decimal" value="${x.pant ? krk(x.pant) : ''}" placeholder="0"></label></div>`).join('');
  summer();
}
const lesLinjer = () => K.v.forEach((x, i) => { x.n = $('kn' + i).value.trim(); x.g = $('kg' + i).value; x.q = Math.max(1, parseInt($('kq' + i).value, 10) || 1); x.p = num($('kp' + i).value); x.pant = num($('ka' + i).value) ?? 0; });
function summer() { const u = K.v.filter(x => x.p == null).length; K.lapp = num($('klapp').value) || 0; $('ks').textContent = kr(netto(K)) + ' kr' + (u && K.v.length > 1 ? ` + ${u} uten pris` : ''); const pa = K.v.reduce((s, x) => s + (x.p == null ? 0 : (x.pant || 0) * x.q), 0); $('kpant').textContent = pa ? `Herav pant: ${krk(pa)} kr` : ''; }
function butikker() {
  const brukt = {}; for (const k of S.kv) if (k.b) brukt[k.b] = (brukt[k.b] || 0) + 1;
  const n = [...new Set([...Object.keys(brukt).sort((a, b) => brukt[b] - brukt[a]), 'Rema 1000', 'Kiwi'])].slice(0, 4);
  $('kbs').innerHTML = n.filter(b => b !== $('kb').value.trim()).map(b => `<button type="button" class="ghost" data-butikk="${esc(b)}">${esc(b)}</button>`).join('');
}
function aapneKv(k, tittel, lista = false) {
  K = JSON.parse(JSON.stringify(k)); fraLista = lista;
  $('kh').textContent = tittel || 'Kvittering'; $('kd').value = K.t; $('kb').value = K.b; $('kt').value = K.sum == null ? '' : kr(K.sum); $('klapp').value = K.lapp ? kr(K.lapp) : ''; $('kslett').hidden = !S.kv.some(x => x.id === K.id);
  butikker(); linjer(); $('kv').showModal(); $('kv').scrollTo(0, 0);
}
const nyKv = v => ({id: 'k' + Date.now(), t: iso(new Date()), b: '', sum: null, lapp: 0, v});
$('ferdig').onclick = () => aapneKv({...nyKv(S.list.filter(e => e.d).map(e => { const r = item(e.id); return {id: r.id, n: r.n, g: r.g, q: e.q, p: pris(r), pant: pant(r)}; })), lapp: S.lapp}, 'Ferdig å handle', true);
$('nytt').onclick = () => { const k = nyKv([{id: null, n: '', g: 'Fastfood', q: 1, p: null}]); if (dag) k.t = dag; aapneKv(k, 'Legg inn et kjøp'); };
$('kl').oninput = e => { lesLinjer(); if (e.target.classList.contains('kn')) { const i = e.target.id.slice(2), g = gjett(e.target.value); if (!K.v[i].id && g !== 'Annet') { K.v[i].g = g; $('kg' + i).value = g; } }
  // foreslår pant når navn eller kategori endres, til du har skrevet den inn selv
  const i = Number(e.target.id.slice(2)), x = K.v[i];
  if (e.target.id.startsWith('ka')) x.rort = true;
  else if (/^k[ng]/.test(e.target.id)) { if (!x.rort) { x.pant = (x.g === 'Drikke' && x.id && item(x.id)?.pant) || gjettPant(x.n, x.g); $('ka' + i).value = x.pant ? krk(x.pant) : ''; } $('kr' + i).hidden = x.g !== 'Drikke' && !x.pant; }
  summer(); };
$('kl').onclick = e => { const b = e.target.closest('[data-bort]'); if (b) { lesLinjer(); K.v.splice(b.dataset.bort, 1); linjer(); } };
$('kny').onclick = () => { lesLinjer(); K.v.push({id: null, n: '', g: 'Annet', q: 1, p: null}); linjer(); $('kn' + (K.v.length - 1)).focus(); };
$('klapp').oninput = summer; $('kb').oninput = butikker; $('kx').onclick = () => $('kv').close();
$('kslett').onclick = () => { const o = kopi(); S.kv = S.kv.filter(k => k.id !== K.id); $('kv').close(); draw(); toast('Kvitteringen er slettet', o); };
$('kf').onsubmit = e => {
  e.preventDefault(); lesLinjer(); const o = kopi();
  K.sum = num($('kt').value); K.lapp = num($('klapp').value) || 0; K.b = $('kb').value.trim(); K.t = $('kd').value || iso(new Date());
  K.v = K.v.filter(x => x.n || x.p != null).map(({rort, ...x}) => ({...x, n: x.n || x.g}));
  if (!K.v.length && K.sum == null && !K.lapp) return summer();
  if (fraLista) {
    for (const x of K.v) { const r = item(x.id); if (!r) continue; r.g = x.g; if (x.p != null && x.p !== pris(r)) r.own = x.p; if (x.pant !== pant(r)) r.pant = x.pant; }     // rettet pris huskes til neste gang
    S.list = S.list.filter(l => !l.d); S.lapp = 0;
  }
  S.kv = S.kv.filter(k => k.id !== K.id).concat(K); mnd = K.t.slice(0, 7); dag = null;
  $('kv').close(); view = 'fb'; draw(); document.querySelector('main').scrollTop = 0; toast('Lagret, ' + kr(ksum(K)) + ' kr', o);
};

// ---------- Forbruk ----------
let mnd = iso(new Date()).slice(0, 7), dag = null;
const flytt = (m, n) => { const [a, b] = m.split('-').map(Number); return iso(new Date(a, b - 1 + n, 1)).slice(0, 7); };
const mnavn = m => { const [a, b] = m.split('-').map(Number); return new Date(a, b - 1, 1).toLocaleDateString('nb-NO', {month: 'long', year: 'numeric'}); };
const dnavn = t => { const [a, b, c] = t.split('-').map(Number); return new Date(a, b - 1, c).toLocaleDateString('nb-NO', {weekday: 'long', day: 'numeric', month: 'long'}); };
$('mf').onclick = () => { mnd = flytt(mnd, -1); dag = null; forbruk(); }; $('mn').onclick = () => { mnd = flytt(mnd, 1); dag = null; forbruk(); };
function forbruk() {
  const i = m => S.kv.filter(k => k.t.startsWith(m)), alle = i(mnd), sum = a => a.reduce((s, k) => s + ksum(k), 0), fm = flytt(mnd, -1), f = i(fm);
  $('mnavn').textContent = mnavn(mnd); $('msum').textContent = hele(sum(alle)) + ' kr';
  $('minfo').textContent = `${alle.length} kjøp` + (f.length ? `. Hele ${mnavn(fm).split(' ')[0]}: ${hele(sum(f))} kr` : '');
  // kalender
  const [a, b] = mnd.split('-').map(Number), tom = (new Date(a, b - 1, 1).getDay() + 6) % 7, ant = new Date(a, b, 0).getDate(), pd = {}; for (const k of alle) pd[k.t] = (pd[k.t] || 0) + ksum(k);
  const mx = Math.max(1, ...Object.values(pd)), idag = iso(new Date());
  $('kal').innerHTML = ['ma', 'ti', 'on', 'to', 'fr', 'lø', 'sø'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat(tom) + Array.from({length: ant}, (_, n) => {
    const t = `${mnd}-${to(n + 1)}`, v = pd[t];
    return `<button data-dag="${t}" aria-pressed="${t === dag}" aria-label="${dnavn(t)}${v == null ? ', ingen kjøp' : ', ' + hele(v) + ' kroner'}" class="${t === idag ? 'idag' : ''}"${v == null ? '' : ` style="background:color-mix(in srgb,var(--tag) ${Math.round(25 + 75 * Math.max(0, v) / mx)}%,var(--bg));${v / mx > .35 ? 'color:var(--tagink)' : ''}"`}><span>${n + 1}</span><b>${v == null ? '' : hele(v)}</b></button>`;
  }).join('');
  // hva pengene gikk til
  const vis = dag ? alle.filter(k => k.t === dag) : alle, kat = {}, legg = (g, n, q, s) => { const c = kat[g] ||= {s: 0, v: new Map()}, key = n.toLowerCase(), x = c.v.get(key) || {n, q: 0, s: 0}; x.q += q; x.s += s; c.s += s; c.v.set(key, x); };
  for (const k of vis) { for (const x of k.v) { legg(x.g, x.n, x.q, (x.p || 0) * x.q); if (x.p != null && x.pant) legg('Pant', x.n, x.q, x.pant * x.q); } if (k.lapp) legg('Pant tilbake', k.b || 'Pantelapp', 1, -k.lapp); if (k.sum != null) { const d = Math.round((k.sum - netto(k)) * 100) / 100; if (d) legg(d > 0 ? 'Ikke fordelt' : 'Rabatt', k.b || 'Uten butikk', 1, d); } }
  const rad = Object.entries(kat).sort((x, y) => y[1].s - x[1].s), topp = Math.max(1, ...rad.map(r => r[1].s)), pluss = rad.reduce((s, r) => s + Math.max(0, r[1].s), 0), hel = sum(vis), aapne = new Set([...$('kat').querySelectorAll('details[open]')].map(d => d.dataset.g));
  $('kth').textContent = dag ? dnavn(dag)[0].toUpperCase() + dnavn(dag).slice(1) + ', ' + hele(hel) + ' kr' : 'Dette gikk pengene til';
  $('kat').innerHTML = rad.map(([g, c]) => `<details data-g="${g}"${aapne.has(g) ? ' open' : ''}><summary><span class="row"><b>${g}</b><span>${hele(c.s)} kr${c.s > 0 ? ` <small>${Math.round(c.s / pluss * 100)} %</small>` : ''}</span></span><i style="width:${Math.max(0, c.s / topp * 100)}%;background:${g === 'Pant' ? '#2fa36b' : CC[g] || CC.Annet}"></i></summary><ul>${[...c.v.values()].sort((x, y) => y.s - x.s).map(x => `<li><span class="info">${esc(x.n)}${x.q > 1 ? ` <small>${x.q} stk</small>` : ''}</span><span>${kr(x.s)}</span></li>`).join('')}</ul></details>`).join('') || `<p class="empty">Ingen kjøp ${dag ? 'denne dagen' : 'denne måneden'}.</p>`;
  $('kvl').innerHTML = [...vis].sort((x, y) => y.t.localeCompare(x.t) || y.id.localeCompare(x.id)).map(k => `<li><button class="info" data-kv="${esc(k.id)}"><b>${esc(k.b || (k.v.length === 1 ? k.v[0].n : k.v.length || !k.lapp ? 'Uten butikk' : 'Pantelapp'))}</b><small>${dnavn(k.t)}${k.v.length ? ` · ${k.v.length} ${k.v.length === 1 ? 'vare' : 'varer'}` : ''}${k.lapp ? ` · ${krk(k.lapp)} kr pantet` : ''}${k.sum == null && k.v.some(x => x.p == null) ? ' · mangler pris' : ''}</small></button><span class="tag">${kr(ksum(k))}</span></li>`).join('') || '<li class="empty">Ingen kvitteringer.</li>';
}

// ---------- Innstillinger ----------
$('nform').onsubmit = e => {
  e.preventDefault(); const v = $('nokkel').value.trim().replace(/^Bearer\s+/i, ''); if (!v) return;
  nokkel = v; $('nokkel').value = ''; try { localStorage.setItem(NLAGER, v); } catch {} draw(); toast('Nøkkelen er lagret');
};
$('nslett').onclick = () => { nokkel = ''; try { localStorage.removeItem(NLAGER); } catch {} draw(); toast('Nøkkelen er slettet'); };
$('showp').onchange = e => { S.show = e.target.checked; draw(); };
$('eksport').onclick = async () => {
  const t = new Date(), navn = `handlapp-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}.json`;
  const f = new File([JSON.stringify(S, null, 1)], navn, {type: 'application/json'});
  if (navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = navn; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
};
$('importb').onclick = () => $('importf').click();
$('importf').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let n = null; try { n = rens(JSON.parse(await f.text())); } catch {}
  if (!n) return toast('Fila er ikke en kopi fra Handlapp');
  const o = kopi(); S = n; draw(); toast(`Hentet inn ${n.reg.length} varer og ${n.kv.length} kvitteringer`, o);
};

// Tastaturet på iPhone kan skyve hele rammen opp, så sett den på plass igjen
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input,select')) window.scrollTo(0, 0); }, 60));

// Låser til høykant der telefonen tillater det
try { screen.orientation?.lock?.('portrait')?.catch(() => {}); } catch {}

draw();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
