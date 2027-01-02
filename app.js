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
const CC = {'Frukt og grønt': '#d9a514', 'Brød': '#b97a45', 'Meieri og ost': '#5fa8dc', 'Kjøtt og fisk': '#e0705f', 'Ferdigmat': '#b5543c', 'Tørrvarer': '#c79a2e', 'Frys': '#58b7cf', 'Drikke': '#e08a2e', 'Snacks': '#9a62b8', 'Husholdning': '#69b34c', 'Hygiene': '#3fb0a5', 'Fastfood': '#d8402f', 'Tobakk og snus': '#6d7480', 'Dagligvarer': '#5fa8dc', 'Transport': '#c9722b', 'Klær': '#8a6fd1', 'Moro': '#d1569a', 'Hjem': '#4f9a63', 'Annet': '#b08a9c'};
const KN = {carton: 'Kartong', bag: 'Pose', box: 'Eske', can: 'Boks', jar: 'Glass', bottle: 'Flaske', tube: 'Tube', fruit: 'Frukt', fish: 'Fisk', tray: 'Ferdigrett', roll: 'Rull', burger: 'Burger', snus: 'Snusboks', q: 'Annet'};
const shape={carton:'<path d="M8 14 14 5h14l5 9v31H8z" fill="C"/><path d="M27 14h6v31h-6z" fill="#0002"/><path d="M14 2h14v4H14z" fill="C"/><path d="M12 22h12v11H12z" fill="#fff"/>',
bag:'<path d="M9 8h22l3 37H6z" fill="C"/><path d="M8 3h24v6H8z" fill="C"/><path d="M8 8h24v2H8z" fill="#0003"/><path d="M13 20h14v13H13z" fill="#fff"/>',
box:'<path d="M6 8h23v37H6z" fill="C"/><path d="m29 8 6-4v37l-6 4z" fill="C"/><path d="m29 8 6-4v37l-6 4z" fill="#0003"/><path d="m6 8 6-4h23l-6 4z" fill="#fff8"/><path d="M10 18h15v12H10z" fill="#fff"/>',
can:'<path d="M7 11h26v29q-13 7-26 0z" fill="C"/><ellipse cx="20" cy="11" rx="13" ry="4" fill="#c9c9cf"/><path d="M7 20h26v11q-13 6-26 0z" fill="#fff"/>',
tube:'<path d="M9 4h22l-5 33H14z" fill="C"/><path d="M14 37h12v8H14z" fill="#fff" stroke="#0003"/><path d="M14 14h12l-1 12H15z" fill="#fff"/>',
bottle:'<path d="M16 2h8v8h-8z" fill="#fff" stroke="#0003"/><path d="M14 10h12q6 4 6 11v24H8V21q0-7 6-11z" fill="C"/><path d="M12 24h16v13H12z" fill="#fff"/>',
jar:'<path d="M9 5h22v7H9z" fill="#c9c9cf"/><path d="M10 12h20q4 3 4 8v25H6V20q0-5 4-8z" fill="C"/><path d="M6 23h28v13H6z" fill="#fff"/>',
fruit:'<path d="M20 15q-6-5-12 0-6 7-1 19 6 12 13 8 7 4 13-8 5-12-1-19-6-5-12 0z" fill="C"/><path d="M20 15q0-6 3-10" fill="none" stroke="#7a4a2a" stroke-width="2.5"/><path d="M23 9q6-6 11-3-4 6-11 3z" fill="#5fa04a"/>',
fish:'<path d="M3 25q12-15 25 0l9-8v16l-9-8q-13 15-25 0z" fill="C"/><circle cx="11" cy="23" r="2" fill="#fff"/>',
tray:'<path d="M3 16h34l-4 24H7z" fill="C"/><path d="M1 13h38v5H1z" fill="C"/><path d="M1 17h38v1.5H1z" fill="#0003"/><path d="M9 23h22l-2 12H11z" fill="#fff"/><circle cx="16" cy="29" r="3" fill="#7a3d2a"/><circle cx="23" cy="30" r="3" fill="#5fa04a"/>',
roll:'<path d="M5 12h30v28H5z" fill="C"/><ellipse cx="20" cy="12" rx="15" ry="6" fill="#fff" stroke="#0003"/><ellipse cx="20" cy="12" rx="5" ry="2" fill="#0005"/>',
burger:'<path d="M5 22q0-13 15-13t15 13z" fill="C"/><path d="M4 23h32l-4 5-5-3-5 4-5-4-5 3-4-1z" fill="#5fa04a"/><path d="M5 28h30v5H5z" fill="#7a3d2a"/><path d="M5 34h30q0 7-6 7H11q-6 0-6-7z" fill="C"/>',
snus:'<ellipse cx="20" cy="30" rx="16" ry="9" fill="C"/><path d="M4 23h32v7H4z" fill="C"/><ellipse cx="20" cy="23" rx="16" ry="9" fill="C" stroke="#fff" stroke-width="1.5"/><ellipse cx="20" cy="23" rx="9" ry="5" fill="#fff"/>',
q:'<path d="M7 7h26v36H7z" fill="C"/><path d="M13 18h14v12H13z" fill="#fff"/>'};
const ikon = (k, g) => `<svg class="pic" viewBox="0 0 40 48" aria-hidden="true">${(shape[k] || shape.q).replaceAll('"C"', `"${CC[g] || CC.Annet}"`)}</svg>`;
const pic = r => r.k === 'img' && r.img ? `<img class="pic" src="${esc(r.img)}" alt="" loading="lazy" data-g="${esc(r.g)}">` : ikon(r.k, r.g);
// Mangler nett eller bilde: vis ikon i stedet
document.addEventListener('error', e => { if (e.target.matches?.('img.pic')) e.target.outerHTML = ikon('q', e.target.dataset.g); }, true);

// Gjetter kategori ut fra ordene hos Kassalapp. Første treff vinner, så rekkefølgen betyr noe.
const FERDIG = /fjordland|ferdigmat|ferdigrett|ferdigmiddag|ferdig middag|middagsrett/i;
const ORD = [
  ['Tobakk og snus', /snus|tobakk|sigarett|nikotin/],
  ['Fastfood', /fast ?food|hurtigmat|gatekjøkken|kebab|mcdonald|burger king|big mac/],
  ['Frys', /frys|frossen|frosne|iskrem/],
  ['Ferdigmat', FERDIG],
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
const IK = {'Frukt og grønt': 'fruit', 'Brød': 'bag', 'Meieri og ost': 'carton', 'Kjøtt og fisk': 'fish', 'Ferdigmat': 'tray', 'Tørrvarer': 'box', 'Frys': 'box', 'Drikke': 'bottle', 'Snacks': 'bag', 'Husholdning': 'bottle', 'Hygiene': 'tube', 'Fastfood': 'burger', 'Tobakk og snus': 'snus', 'Dagligvarer': 'bag', 'Transport': 'q', 'Klær': 'bag', 'Moro': 'q', 'Hjem': 'box', 'Annet': 'q'};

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
  const kv = [...new Map(liste(d.kv).filter(k => k && k.id && /^\d{4}-\d\d-\d\d$/.test(k.t)).map(k => [String(k.id), {id: String(k.id), t: k.t, b: String(k.b || ''), sum: tall(k.sum), lapp: tall(k.lapp) || 0, m: k.m === 'kreditt' ? 'kreditt' : 'konto', v: liste(k.v).filter(x => x && x.n).map(x => ({id: x.id ? String(x.id) : null, n: String(x.n), g: CC[x.g] ? x.g : 'Annet', q: Math.max(1, Math.round(x.q) || 1), p: tall(x.p), pant: tall(x.pant) || 0}))}])).values()];
  // Engangsflytting da Ferdigmat ble egen kategori. Senere valg du gjør selv, røres ikke.
  if (!d.ferdig) {
    const flyttet = new Set(); for (const r of reg) if (r.g === 'Tørrvarer' && FERDIG.test(r.n)) { r.g = 'Ferdigmat'; if (r.k === 'box') r.k = 'tray'; flyttet.add(r.id); }
    for (const k of kv) for (const x of k.v) if (x.g === 'Tørrvarer' && (flyttet.has(x.id) || FERDIG.test(x.n))) x.g = 'Ferdigmat';
  }
  return {v: 1, ferdig: true, show: d.show !== false, lapp: tall(d.lapp) || 0, reg, list, kv, kopiT: tall(d.kopiT), oko: rensOko(d.oko)};
}
// oko:   {dag: lønningsdag, lonner: {periode: faktisk lønn}, lonn: gammelt fast beløp, bare til anslag, mat: per uke, snus: per periode, buf, mal, faste, per}
// faste: {id, n, b: beløp, f: 1/3/12 måneder mellom hver, 0 for engangsregning med dato, d: dag, m: måned når f > 1, t: type, k: vurderes kuttet, bet: betalte forfall}
// per:   ett regnestykke per lønningsperiode, med startdatoen som nøkkel. Forklart ved regn().
function rensOko(o) {
  if (!o || !(o.dag >= 1 && o.dag <= 31)) return null;
  const n = x => typeof x === 'number' && isFinite(x) ? x : 0, DT = /^\d{4}-\d\d-\d\d$/, per = {};
  const fast = tall(o.lonn) || 0, lonner = {}; for (const [k, b] of Object.entries(o.lonner || {})) if (DT.test(k) && tall(b)) lonner[k] = b;
  // Før lå den faste lønna inni inn. Nå står den for seg.
  for (const [k, p] of Object.entries(o.per || {})) if (DT.test(k) && p) per[k] = {ts: tall(p.ts), inn: n(p.inn) - (!p.ts && p.lonn === undefined ? fast : 0), lonn: p.lonn === undefined ? (p.ts || p.ny ? null : fast) : tall(p.lonn), gk: n(p.gk), gkb: !!p.gkb, kr0: n(p.kr0), flytt: n(p.flytt), px: liste(p.px).map(String), sk: p.sk > 0 ? Number(p.sk) || 1 : 1, ny: !!p.ny, pk: DT.test(p.pk) ? p.pk : null, sist0: n(p.sist0)};
  const u = o.unntak && o.unntak.d >= 1 && o.unntak.d <= 31 ? {d: Math.round(o.unntak.d), m: liste(o.unntak.m).filter(m => m >= 1 && m <= 12)} : o.unntak === undefined ? undefined : null;
  return {dag: Math.round(o.dag), unntak: u, helg: o.helg === undefined ? undefined : !!o.helg, lonn: fast, lonner, mat: tall(o.mat) || 0, snus: tall(o.snus) || 0, buf: tall(o.buf) || 0, mal: tall(o.mal) || 0, per,
    faste: liste(o.faste).filter(f => f && f.id && f.n && tall(f.b)).map(f => ({id: String(f.id), n: String(f.n), b: f.b, f: [1, 3, 12].includes(f.f) || f.f === 0 && DT.test(f.dato) ? f.f : 1, dato: f.f === 0 && DT.test(f.dato) ? f.dato : null, d: Math.max(1, Math.min(31, Math.round(f.d) || 1)), m: Math.max(1, Math.min(12, Math.round(f.m) || 1)), t: f.t === 'Regning' ? 'Regning' : 'Abonnement', k: !!f.k, bet: liste(f.bet).map(String)}))};
}
let S; try { S = rens(JSON.parse(les(LAGER))); } catch {} S ||= {v: 1, ferdig: true, show: true, lapp: 0, reg: [], list: [], kv: [], kopiT: null, oko: null};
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
let view = 'hjem';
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
  forbruk(); hjem(); faste(); if (view === 'set' && !$('of').contains(document.activeElement)) fyllOppsett();
  for (const v of ['hjem', 'list', 'reg', 'fb', 'fa', 'set']) $('v-' + v).hidden = v !== view;
  $('top').hidden = view !== 'list'; $('top2').hidden = view !== 'fb'; $('top3').hidden = view !== 'hjem'; $('top4').hidden = view !== 'fa'; $('title').textContent = {hjem: S.oko ? 'Igjen til lønning' : 'Handlapp', fa: 'Abonnementer', list: 'Handlelista', reg: 'Varene mine', fb: 'Forbruk', set: 'Oppsett'}[view];
  for (const b of $('nav').children) b.dataset.v === (view === 'reg' ? 'list' : view) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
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
  if (D.v) { view = D.v; off = 0; dag = null; draw(); document.querySelector('main').scrollTop = 0; }
  if (D.chk) { const x = S.list.find(l => l.id === D.chk), o = kopi(); x.d = !x.d; draw(); toast(item(x.id).n + (x.d ? ' er i korga' : ' er tilbake på lista'), o); }
  if (D.add) { $('q').value = ''; sug(); add(D.add); }
  if ('new' in D) typed();
  if (D.ed) { openEd(D.ed); if ('pris' in D) $('ep').focus(); }
  if (D.pant) $('epa').value = D.pant;
  if (D.dag) { dag = dag === D.dag ? null : D.dag; forbruk(); }
  if (D.kv) { const k = S.kv.find(x => x.id === D.kv); if (k) aapneKv(k); }
  if ('lukk' in D) b.closest('dialog').close();
  okoKlikk(D);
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
  let g = gjett(varer.flatMap(x => liste(x.category).map(c => c.name)).join(' '), v.name);
  if (g !== 'Frys' && FERDIG.test(v.name + ' ' + (v.brand || ''))) g = 'Ferdigmat';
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
  betaling = K.m || 'konto'; visBetaling(); butikker(); linjer(); $('kv').showModal(); $('kv').scrollTo(0, 0);
}
const nyKv = v => ({id: 'k' + Date.now(), t: iso(new Date()), b: '', sum: null, lapp: 0, v});
$('ferdig').onclick = () => aapneKv({...nyKv(S.list.filter(e => e.d).map(e => { const r = item(e.id); return {id: r.id, n: r.n, g: r.g, q: e.q, p: pris(r), pant: pant(r)}; })), lapp: S.lapp}, 'Ferdig å handle', true);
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
  K.sum = num($('kt').value); K.lapp = num($('klapp').value) || 0; K.b = $('kb').value.trim(); K.t = $('kd').value || iso(new Date()); K.m = betaling;
  K.v = K.v.filter(x => x.n || x.p != null).map(({rort, ...x}) => ({...x, n: x.n || x.g}));
  if (!K.v.length && K.sum == null && !K.lapp) return summer();
  if (fraLista) {
    for (const x of K.v) { const r = item(x.id); if (!r) continue; r.g = x.g; if (x.p != null && x.p !== pris(r)) r.own = x.p; if (x.pant !== pant(r)) r.pant = x.pant; }     // rettet pris huskes til neste gang
    S.list = S.list.filter(l => !l.d); S.lapp = 0;
  }
  S.kv = S.kv.filter(k => k.id !== K.id).concat(K); off = offFor(K.t); dag = null;
  $('kv').close(); view = 'fb'; draw(); document.querySelector('main').scrollTop = 0; toast('Lagret, ' + kr(ksum(K)) + ' kr', o);
};

// ---------- Forbruk ----------
// Perioden går fra lønning til lønning. Uten økonomioppsett følger den kalendermåneden.
let off = 0, dag = null;
const natt = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), fraIso = t => { const [a, b, c] = t.split('-').map(Number); return new Date(a, b - 1, c); };
const plussD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), mellom = (a, b) => Math.round((b - a) / DAG);
const paa = (y, m, d) => new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()));      // den 31. blir siste dag i korte måneder
// Lønningsdagen i en måned: den vanlige, eller unntaket for f.eks. juni, juli og desember. Helg flyttes til fredagen før.
function lonnsdag(y, m) {
  const O = S.oko, n = new Date(y, m, 1), u = O?.unntak, d = paa(n.getFullYear(), n.getMonth(), u?.d && u.m.includes(n.getMonth() + 1) ? u.d : O?.dag || 1);
  return O?.helg ? plussD(d, -[2, 0, 0, 0, 0, 0, 1][d.getDay()]) : d;
}
// Hvilken måneds lønn en periode starter med. Lønn den 1. kan komme i måneden før når det er helg.
const lmnd = a => +lonnsdag(a.getFullYear(), a.getMonth() + 1) === +a ? a.getMonth() + 1 : a.getMonth();
const flyttP = (a, n) => lonnsdag(a.getFullYear(), lmnd(a) + n);
const startP = d => [1, 0, -1].map(n => lonnsdag(d.getFullYear(), d.getMonth() + n)).find(a => a <= d);
const offFor = t => { const a = startP(natt(new Date())), b = startP(fraIso(t)); return (b.getFullYear() - a.getFullYear()) * 12 + lmnd(b) - lmnd(a); };
const kortD = d => d.toLocaleDateString('nb-NO', {day: 'numeric', month: 'short'}), langD = d => d.toLocaleDateString('nb-NO', {day: 'numeric', month: 'long'});
const dnavn = t => { const [a, b, c] = t.split('-').map(Number); return new Date(a, b - 1, c).toLocaleDateString('nb-NO', {weekday: 'long', day: 'numeric', month: 'long'}); };
$('mf').onclick = () => { off--; dag = null; forbruk(); }; $('mn').onclick = () => { off++; dag = null; forbruk(); };
function forbruk() {
  const a = flyttP(startP(natt(new Date())), off), b = flyttP(a, 1), c = flyttP(a, -1), i = (x, y) => S.kv.filter(k => k.t >= iso(x) && k.t < iso(y)), alle = i(a, b), f = i(c, a), sum = a => a.reduce((s, k) => s + ksum(k), 0);
  $('mnavn').textContent = a.getDate() === 1 && b.getDate() === 1 ? a.toLocaleDateString('nb-NO', {month: 'long', year: 'numeric'}) : `${kortD(a)} – ${kortD(plussD(b, -1))}`; $('msum').textContent = hele(sum(alle)) + ' kr';
  $('minfo').textContent = `${alle.length} kjøp` + (f.length ? `. Forrige periode: ${hele(sum(f))} kr` : '');
  // kalender
  const pd = {}; for (const k of alle) pd[k.t] = (pd[k.t] || 0) + ksum(k);
  const mx = Math.max(1, ...Object.values(pd)), idag = iso(new Date());
  $('kal').innerHTML = ['ma', 'ti', 'on', 'to', 'fr', 'lø', 'sø'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat((a.getDay() + 6) % 7) + Array.from({length: mellom(a, b)}, (_, n) => {
    const d = plussD(a, n), t = iso(d), v = pd[t];
    return `<button data-dag="${t}" aria-pressed="${t === dag}" aria-label="${dnavn(t)}${v == null ? ', ingen kjøp' : ', ' + hele(v) + ' kroner'}" class="${t === idag ? 'idag ' : ''}${v == null ? '' : 'har'}"${v == null ? '' : ` style="--mye:${Math.round(14 + 24 * Math.max(0, v) / mx)}%"`}><span>${a.getDate() > 1 && (!n || d.getDate() === 1) ? kortD(d) : d.getDate()}</span><b>${v == null ? '' : hele(v)}</b></button>`;
  }).join('');
  // hva pengene gikk til
  const vis = dag ? alle.filter(k => k.t === dag) : alle, kat = {}, legg = (g, n, q, s) => { const c = kat[g] ||= {s: 0, v: new Map()}, key = n.toLowerCase(), x = c.v.get(key) || {n, q: 0, s: 0}; x.q += q; x.s += s; c.s += s; c.v.set(key, x); };
  for (const k of vis) { for (const x of k.v) { legg(x.g, x.n, x.q, (x.p || 0) * x.q); if (x.p != null && x.pant) legg('Pant', x.n, x.q, x.pant * x.q); } if (k.lapp) legg('Pant tilbake', k.b || 'Pantelapp', 1, -k.lapp); if (k.sum != null) { const d = Math.round((k.sum - netto(k)) * 100) / 100; if (d) legg(d > 0 ? 'Ikke fordelt' : 'Rabatt', k.b || 'Uten butikk', 1, d); } }
  const rad = Object.entries(kat).sort((x, y) => y[1].s - x[1].s), topp = Math.max(1, ...rad.map(r => r[1].s)), pluss = rad.reduce((s, r) => s + Math.max(0, r[1].s), 0), hel = sum(vis), aapne = new Set([...$('kat').querySelectorAll('details[open]')].map(d => d.dataset.g));
  $('kth').textContent = dag ? dnavn(dag)[0].toUpperCase() + dnavn(dag).slice(1) + ', ' + hele(hel) + ' kr' : 'Dette gikk pengene til';
  $('kat').innerHTML = rad.map(([g, c]) => `<details data-g="${g}"${aapne.has(g) ? ' open' : ''}><summary><span class="row"><b>${g}</b><span>${hele(c.s)} kr${c.s > 0 ? ` <small>${Math.round(c.s / pluss * 100)} %</small>` : ''}</span></span><i style="width:${Math.max(0, c.s / topp * 100)}%;background:${g === 'Pant' ? '#2fa36b' : CC[g] || CC.Annet}"></i></summary><ul>${[...c.v.values()].sort((x, y) => y.s - x.s).map(x => `<li><span class="info">${esc(x.n)}${x.q > 1 ? ` <small>${x.q} stk</small>` : ''}</span><span>${kr(x.s)}</span></li>`).join('')}</ul></details>`).join('') || `<p class="empty">Ingen kjøp ${dag ? 'denne dagen' : 'i denne perioden'}.</p>`;
  $('kvl').innerHTML = [...vis].sort((x, y) => y.t.localeCompare(x.t) || y.id.localeCompare(x.id)).map(k => `<li><button class="info" data-kv="${esc(k.id)}"><b>${esc(k.b || (k.v.length === 1 ? k.v[0].n : k.v.length || !k.lapp ? 'Uten butikk' : 'Pantelapp'))}</b><small>${dnavn(k.t)}${k.v.length ? ` · ${k.v.length} ${k.v.length === 1 ? 'vare' : 'varer'}` : ''}${k.lapp ? ` · ${krk(k.lapp)} kr pantet` : ''}${k.m === 'kreditt' ? ' · på kreditt' : ''}${k.sum == null && k.v.some(x => x.p == null) ? ' · mangler pris' : ''}</small></button><span class="tag">${kr(ksum(k))}</span></li>`).join('') || '<li class="empty">Ingen kvitteringer.</li>';
}

// ---------- Økonomi ----------
const SNUS = 'Tobakk og snus', FRITT = ['Fastfood', 'Transport', 'Klær', 'Moro', 'Hjem'], kk = n => hele(n) + ' kr', md = f => f.b / f.f, summ = (a, f) => a.reduce((s, x) => s + f(x), 0);
const pott = x => x.g === SNUS ? 'snus' : FRITT.includes(x.g) || x.g === 'Annet' && !x.id ? 'fritt' : 'mat';
// Fordeler en kvittering på pottene. Pantelapp, rabatt og annet avvik går på den største.
function deling(k) {
  const d = {mat: 0, snus: 0, fritt: 0}; for (const x of k.v) d[pott(x)] += linjesum(x);
  const st = d.mat || d.snus || d.fritt ? Object.keys(d).sort((a, b) => d[b] - d[a])[0] : k.v.length ? pott(k.v[0]) : 'fritt';
  d[st] += ksum(k) - d.mat - d.snus - d.fritt; return d;
}
const laget = k => Number(k.id.slice(1)) || 0;
// Alle forfall for en fast utgift fra og med a, til b
function forfall(f, a, b) {
  const ut = [];
  if (!f.f) {     // engangsregning. Var forfallet passert da den ble ført, regnes den fra den dagen
    const ført = iso(new Date(laget(f))), t = f.dato < ført ? ført : f.dato, d = fraIso(t); return d >= a && d < b ? [{f, d, t, bet: f.bet.includes(t)}] : ut;
  }
  for (let m = new Date(a.getFullYear(), a.getMonth(), 1); m < b; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    const d = paa(m.getFullYear(), m.getMonth(), f.d); if (d >= a && d < b && (m.getMonth() + 1 - f.m) % f.f === 0) ut.push({f, d, t: iso(d), bet: f.bet.includes(iso(d))});
  }
  return ut;
}
/* Regnestykket for én periode. To måter å starte på:
   - ts satt: inn er det som sto på kontoen da du oppdaterte saldoen. Bare det som skjer etterpå trekkes fra.
   - ts tom:  perioden startet av seg selv. inn er det som var igjen fra forrige, og lonn det du fikk utbetalt.
              Til du har lagt inn lønna, brukes et forsiktig anslag.
   gk er kreditt fra forrige periode, kr0 er kreditt som var brukt da saldoen ble satt. */
function beregn(key) {
  const O = S.oko, P = O.per[key], a = fraIso(key), b = flyttP(a, 1), i = natt(new Date()), st = P.ts ? natt(new Date(P.ts)) : a;
  const iP = (x, y) => S.kv.filter(k => k.t >= iso(x) && k.t < iso(y)), alle = iP(a, b), nye = alle.filter(k => k.t >= iso(st) && (!P.ts || laget(k) >= P.ts)), ko = nye.filter(k => k.m !== 'kreditt');
  // kjøp du førte i forrige periode etter at den var slutt
  const sen = P.pk && !P.ts ? iP(fraIso(P.pk), a).filter(k => laget(k) >= P.sist0) : [], gk = P.gk + summ(sen.filter(k => k.m === 'kreditt'), ksum);
  const regninger = O.faste.flatMap(f => forfall(f, st, b)).filter(x => !P.px.includes(x.f.id + '|' + x.t)).sort((x, y) => x.d - y.d);
  const igjen = P.inn + (P.ts ? 0 : P.lonn ?? vanlig()) - gk - P.flytt - summ(regninger, x => x.f.b) - summ(ko, ksum) - summ(sen.filter(k => k.m !== 'kreditt'), ksum);
  const man = plussD(i, -((i.getDay() + 6) % 7)), dag0 = man < a ? a : man, son = plussD(man, 6), slutt = plussD(b, -1), sist = son > slutt ? slutt : son;
  const uke = summ(alle.filter(k => k.t >= iso(dag0) && k.t <= iso(sist)), k => deling(k).mat), ukepott = O.mat * (mellom(dag0, sist) + 1) / 7;
  const matIgjen = Math.max(0, ukepott - uke) + Math.max(0, mellom(sist, slutt)) * O.mat / 7, snusBrukt = summ(alle, k => deling(k).snus), snusPott = Math.round(O.snus * P.sk / 10) * 10, sn = snusPott - snusBrukt;
  const mat = Math.min(Math.max(0, igjen), matIgjen), snr = Math.max(0, Math.min(igjen - mat, sn)), fritt = igjen - mat - snr, dager = Math.max(1, mellom(i, b)), gaatt = mellom(st, i) + 1;
  const ute = regninger.filter(x => !x.bet && x.d >= i);
  return {key, P, a, b, i, alle, igjen, gk, regninger, ute, uke, ukepott, sist, sn, snusBrukt, snusPott, lengde: mellom(a, b), mat, snr, fritt, mangler: Math.max(0, matIgjen + Math.max(0, sn) - Math.max(0, igjen)), dager, gaatt, tempo: summ(ko, k => deling(k).fritt) / gaatt, kred: P.kr0 + summ(nye.filter(k => k.m === 'kreditt'), ksum), saldo: igjen + summ(ute, x => x.f.b) + (P.gkb ? 0 : gk)};
}
// Finner gjeldende periode, og starter nye når lønningsdagen er passert
function regn() {
  const O = S.oko, naa = iso(startP(natt(new Date()))); let sist = Object.keys(O.per).filter(k => k <= naa).sort().at(-1);
  if (!sist) O.per[sist = naa] = nyP({ny: true});
  while (sist < naa) {
    const r = beregn(sist), n = iso(flyttP(fraIso(sist), 1)); if (n <= sist) break;
    O.per[n] = nyP({sk: skala(n), inn: r.igjen, gk: r.kred, pk: sist, sist0: Date.now(), ny: true}); sist = n;
  }
  return beregn(sist);
}
// Vanlig lønn: den laveste av de siste tre, så en bonus ikke gir falske forventninger
function vanlig() { const O = S.oko, l = Object.keys(O.lonner).sort().slice(-3).map(k => O.lonner[k]); if (l.length < 3 && O.lonn) l.push(O.lonn); return l.length ? Math.min(...l) : 0; }
// Lange og korte perioder får snuspott etter lengden. Mat regnes per uke og ordner seg selv.
const skala = key => { const a = fraIso(key), n = mellom(a, flyttP(a, 1)); return n > 35 || n < 25 ? n / 30 : 1; };
const nyP = o => ({sk: 1, ts: null, lonn: null, inn: 0, gk: 0, gkb: false, kr0: 0, flytt: 0, px: [], ny: false, pk: null, sist0: 0, ...o});
// Nullstiller regnestykket til det som faktisk står på kontoen
function settSaldo(inn, kr0, r) {
  const naa = iso(startP(natt(new Date()))), i = natt(new Date());
  S.oko.per = {[naa]: nyP({ts: Date.now(), sk: r ? r.P.sk : 1, inn, kr0, gk: r && !r.P.gkb ? r.gk : 0, px: S.oko.faste.flatMap(f => forfall(f, i, plussD(i, 62))).filter(x => x.bet).map(x => x.f.id + '|' + x.t)})};
}

function hjem() {
  const O = S.oko; $('fordelt').hidden = !O;
  if (!O) {
    $('igjen').textContent = 'Kom i gang'; $('til').textContent = 'Se hva du har igjen til neste lønning';
    $('hj').innerHTML = `<div class="kort"><b>Fyll inn lønningsdag og saldo</b><p>Så regner appen ut hva du har igjen, og hva du kan bruke per dag. Legg etterpå inn regninger og abonnementer under Faste.</p><div class="btns"><button class="main" data-v="set">Sett opp økonomien</button></div></div><div class="to" style="margin-top:14px"><button class="ghost" data-kjop>Legg inn utgift</button><button class="ghost" data-v="list">Handleliste</button></div>`; return;
  }
  const r = regn(), t = Math.max(1, r.igjen), uv = Math.min(r.ukepott - r.uke, r.mat), tom = r.tempo > 0 ? r.fritt / r.tempo : 1e9;
  $('igjen').textContent = kk(r.igjen); $('til').textContent = `${r.dager} ${r.dager === 1 ? 'dag' : 'dager'} til ${langD(r.b)}. ${O.faste.length ? 'Alt fast er trukket fra.' : 'Faste utgifter er ikke lagt inn ennå.'}`;
  $('sm').style.width = r.mat / t * 100 + '%'; $('ss').style.width = r.snr / t * 100 + '%'; $('sf').style.width = Math.max(0, r.fritt) / t * 100 + '%';
  $('lbl').innerHTML = [O.mat && [r.mat, 'til mat', 'mat'], O.snus && [r.snr, 'til snus', 'snus'], [r.fritt, r.fritt > 0 ? `fritt, ${kk(r.fritt / r.dager)} per dag` : 'fritt', 'fritt']].filter(Boolean).map(([n, l, p]) => `<span><b>${kk(n)}</b><small><i class="p-${p}"></i>${l}</small></span>`).join('');
  const kort = (o, kl = '') => `<div class="kort ${kl}">${o}</div>`, topp = (a, b) => `<div class="row"><b>${a}</b><b class="num">${b}</b></div>`, strek = (n, av, st = '') => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, n / Math.max(1, av) * 100))}%${st}"></i></div>`;
  let h = '<div class="to" style="margin-top:16px"><button class="main stor" data-kjop>Legg inn utgift</button><button class="ghost stor" data-v="list">Handleliste</button></div>';
  if (O.unntak === undefined) h += kort('<b>Sjekk lønningsdatoene dine</b><p>Nå kan noen måneder ha en annen lønningsdag. Se over forslaget og trykk Lagre.</p><div class="btns"><button class="main" data-v="set">Til oppsett</button></div>', 'adv');
  if (r.P.ny) {
    h += kort(`<b>Har lønna kommet?</b><p>${vanlig() ? `Tallet over er et anslag med ${kk(vanlig())} i lønn. ` : 'Tallet over er uten lønn. '}Legg inn det du fikk, så blir det riktig.</p>${langPer(r)}${sistePer(r)}<div class="btns"><button class="main" data-lonn>Legg inn lønna</button></div>`, 'adv');
  } else if (r.igjen < 0) h += kort(`<b>Du er ${kk(-r.igjen)} på minus.</b><p>${O.buf ? `Bufferen har ${kk(O.buf)}. Bruk den før kreditten.` : 'Se om noe kan vente til etter lønning.'}</p>`, 'adv');
  else if (r.mangler >= 1) h += kort(`<b>Det mangler ${kk(r.mangler)} for å dekke ${O.mat && O.snus ? 'mat og snus' : O.mat ? 'maten' : 'snusen'} fram til lønning.</b><p>Det frie beløpet er brukt opp. ${O.mat && O.snus ? 'Maten dekkes først, så snusen får det som er igjen.' : ''}${O.buf ? ` Bufferen har ${kk(O.buf)}.` : ''}</p>`, 'adv');
  else if (r.gaatt >= 3) h += tom < r.dager ? kort(`<b>Med dette tempoet er det tomt ${Math.ceil(r.dager - tom)} ${Math.ceil(r.dager - tom) === 1 ? 'dag' : 'dager'} før lønning.</b><p>Holder du deg under ${kk(Math.max(0, r.fritt / r.dager))} per dag, går det i hop.</p>`, 'adv') : kort(`<b>Du ligger godt an.</b><p>Med dette tempoet har du ca. ${kk(r.fritt - r.tempo * r.dager)} igjen på lønningsdagen.</p>`, 'ok');
  if (O.mat) h += kort(topp('Mat denne uka', uv >= 0 ? kk(uv) + ' igjen' : kk(-uv) + ' over') + strek(r.uke, r.ukepott, ';background:var(--mat)') + `<small>Brukt ${kk(r.uke)} av ${kk(r.ukepott)} fram til ${langD(r.sist)}${r.ukepott - r.uke > r.mat + .5 ? `. Budsjettet har ${kk(r.ukepott - r.uke)} igjen, men pengene rekker ikke` : ''}</small>`);
  if (O.snus) h += kort(topp('Snuskonto', r.sn >= 0 ? kk(r.snr) + ' igjen' : kk(-r.sn) + ' over') + strek(r.snusPott - r.snr, r.snusPott, ';background:var(--snus)') + `<small>Brukt ${kk(r.snusBrukt)} av ${kk(r.snusPott)} fram til lønning${r.sn > r.snr + .5 ? `. ${kk(r.sn - r.snr)} av potten mangler dekning` : ''}</small>`);
  h += kort(topp('Brukt av neste lønning', kk(r.kred)) + `<p>${r.kred > 0 ? vanlig() ? `Med vanlig lønn starter neste periode med ${kk(vanlig() - r.kred)} i stedet for ${kk(vanlig())}.` : 'Dette trekkes fra når lønna kommer.' : 'Ingenting på kreditt. Hele neste lønning er din.'}</p>`, r.kred > 0 ? 'adv' : 'ok');
  h += kort(topp('Buffer', kk(O.buf)) + (O.mal ? strek(O.buf, O.mal) : '') + `<div class="row"><small>${O.mal ? 'Mål ' + kk(O.mal) : 'Sett et mål under Oppsett'}</small><button class="ghost" data-buf>Sett av eller bruk</button></div>`);
  const ute = [...(r.gk > 0 && !r.P.gkb ? [`<li><button class="chk" data-gk aria-pressed="false" aria-label="Betalt: Kredittregning"><i></i></button><span class="info"><b>Kredittregning</b><small>fra forrige periode</small></span><span class="num">${kk(r.gk)}</span></li>`] : []), ...r.ute.map(({f, d, t}) => `<li><button class="chk" data-bet="${esc(f.id)}|${t}" aria-pressed="false" aria-label="Betalt: ${esc(f.n)}"><i></i></button><span class="info"><b>${esc(f.n)}</b><small>${langD(d)}</small></span><span class="num">${kk(f.b)}</span></li>`)];
  h += `<h2 class="sec">Kommer før lønning</h2><ul>${ute.join('') || `<li class="empty">${O.faste.length ? 'Alt er betalt.' : 'Legg inn regninger og abonnementer under Faste.'}</li>`}</ul>`;
  const stor = O.faste.filter(f => f.f !== 1).flatMap(f => forfall(f, r.b, flyttP(r.b, 1)));
  if (stor.length) h += kort(`<b>Kommer i neste periode</b><p>${stor.map(x => `${esc(x.f.n)} ${kk(x.f.b)}, ${langD(x.d)}`).join('<br>')}</p>`);
  h += kort(`<div class="row"><span><b>Stemmer det med banken?</b><br><small>Appen tror det står ${kk(r.saldo)} på kontoen.</small></span><button class="ghost" data-saldo>Oppdater</button></div>`);
  if (S.kv.length >= 5 && Date.now() - (S.kopiT || 0) > 30 * DAG) h += kort(`<div class="row"><span><b>Ta en sikkerhetskopi</b><br><small>${S.kopiT ? 'Det er over en måned siden sist.' : 'Alt ligger bare på denne telefonen.'}</small></span><button class="ghost" data-kopi>Lagre kopi</button></div>`, 'adv');
  $('hj').innerHTML = h;
}

const langPer = r => r.lengde > 35 ? `<p style="margin-top:8px"><b>Lang periode:</b> Denne lønna skal vare i ${r.lengde} dager, til ${langD(r.b)}.</p>` : r.lengde < 25 ? `<p style="margin-top:8px">Kort periode: Neste lønn kommer alt ${langD(r.b)}.</p>` : '';
// Kort oppsummering av forrige periode
function sistePer(r) {
  const f = r.P.pk ? S.kv.filter(k => k.t >= r.P.pk && k.t < r.key) : [], kat = {}; if (!f.length) return '';
  for (const k of f) for (const x of k.v) kat[x.g] = (kat[x.g] || 0) + linjesum(x);
  const st = Object.entries(kat).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g, n]) => `${g} ${kk(n)}`);
  return `<p style="margin-top:8px">Forrige periode brukte du ${kk(summ(f, ksum))}${st.length ? '. Mest på: ' + st.join(', ') : ''}.</p>`;
}

// Regninger som bare kommer én gang
function engangs(E) {
  const r = regn(), a = r.key, b = iso(r.b), dt = f => forfall(f, new Date(2000, 0, 1), new Date(2100, 0, 1))[0], L = E.map(f => dt(f)).sort((x, y) => x.d - y.d);
  const naa = L.filter(x => x.t >= a && x.t < b), sen = L.filter(x => x.t >= b), gml = L.filter(x => x.t < a).reverse(), i = iso(r.i);
  const rad = x => `<li><button class="info" data-er="${esc(x.f.id)}"><b>${esc(x.f.n)}</b><small>forfall ${langD(fraIso(x.f.dato))}${x.bet || x.t < i ? ' · betalt' : ''}</small></button><span class="num">${kk(x.f.b)}</span></li>`;
  return `<div class="row sec"><h2>Andre regninger</h2><b class="num">${kk(summ(naa, x => x.f.b))}</b></div><small>${kortD(r.a)} – ${kortD(plussD(r.b, -1))}</small><ul>${naa.map(rad).join('') || '<li class="empty">Ingen denne perioden.</li>'}</ul>`
    + (sen.length ? `<h2 class="sec">Etter neste lønning</h2><ul>${sen.map(rad).join('')}</ul>` : '') + `<div class="btns"><button class="ghost" data-nyreg>Legg inn engangsregning</button></div>` + (gml.length ? `<details><summary><b>Tidligere regninger</b></summary><ul>${gml.map(rad).join('')}</ul></details>` : '');
}

function faste() {
  const alle = S.oko?.faste || [], F = alle.filter(f => f.f), so = t => F.filter(f => f.t === t).sort((a, b) => md(b) - md(a)), ab = so('Abonnement'), re = so('Regning'), am = summ(ab, md), ku = summ(ab.filter(f => f.k), md);
  const mn = m => new Date(2026, m - 1, 1).toLocaleDateString('nb-NO', {month: 'long'});
  $('nyf').disabled = false; $('fsum').textContent = kk(am) + '/md.'; $('fsub').textContent = `${kk(am * 12)} i året, fordelt på ${ab.length} ${ab.length === 1 ? 'abonnement' : 'abonnementer'}`;
  const rad = f => `<li><button class="info" data-f="${esc(f.id)}"><b>${esc(f.n)}</b><small>${f.f === 1 ? `trekkes den ${f.d}.` : `${kk(f.b)} ${f.f === 3 ? 'hvert kvartal' : 'i året'}, ${f.f === 3 ? 'blant annet i' : 'i'} ${mn(f.m)}`}</small></button><span class="num">${kk(md(f))}</span>${f.t === 'Abonnement' ? `<button class="mrk" data-k="${esc(f.id)}" aria-pressed="${f.k}">${f.k ? 'Kutte' : 'Kutte?'}</button>` : ''}</li>`;
  $('fa').innerHTML = !S.oko ? '<div class="kort"><b>Sett opp økonomien først</b><p>Da vet appen når du får lønn, og hvilke trekk som kommer før det.</p><div class="btns"><button class="main" data-v="set">Til oppsett</button></div></div>' :
    (ab.length ? `<div class="kort ${ku ? 'adv' : ''}"><b>${ku ? `Kutter du de merkede, sparer du ${kk(ku)} i måneden.` : 'Bruker du alle sammen?'}</b><p>${ku ? `Det blir ${kk(ku * 12)} i året.` : 'Trykk «Kutte?» på dem du er usikker på, så ser du hva du sparer.'}</p></div>` : '')
    + `<h2 class="sec">Abonnementer</h2><ul>${ab.map(rad).join('') || '<li class="empty">Ingen ennå.</li>'}</ul><div class="row sec"><h2>Faste regninger</h2><b class="num">${kk(summ(re, md))}/md.</b></div><ul>${re.map(rad).join('') || '<li class="empty">Ingen ennå.</li>'}</ul><div class="kort row"><b>Alt fast til sammen</b><b class="num">${kk(summ(F, md))}/md.</b></div>` + engangs(alle.filter(f => !f.f));
  $('nyf').parentElement.hidden = !S.oko;
}

// Konto eller kreditt, felles for kjøp og kvittering
let betaling = 'konto', jg = 'Dagligvarer';
const visBetaling = () => { for (const b of document.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === betaling); };
const JK = ['Dagligvarer', 'Fastfood', SNUS, 'Transport', 'Klær', 'Hjem', 'Moro', 'Annet'];
let jt = 'kjop', jr = null;       // kjøp eller regning, og regningen som rettes
function visKjop() {
  const reg = jt === 'reg'; for (const b of $('j-t').children) b.setAttribute('aria-pressed', b.dataset.jt === jt);
  $('j-t').hidden = !S.oko || !!jr; $('j-kb').hidden = $('j-mb').hidden = reg; $('j-k').hidden = reg; $('j-fast').hidden = !reg || !!jr; $('j-s').hidden = !jr;
  $('kjh').textContent = jr ? 'Rett regning' : 'Legg inn utgift'; $('j-nl').textContent = reg ? 'Hva gjelder det?' : 'Hva kjøpte du?'; $('j-n').placeholder = reg ? 'F.eks. tannlege' : 'Valgfritt'; $('j-dl').textContent = reg ? 'Forfall' : 'Dato';
  $('j-g').innerHTML = JK.map(g => `<button type="button" class="ghost" data-jg="${g}" aria-pressed="${g === jg}">${g}</button>`).join(''); visBetaling();
  if (!S.oko) return $('j-i').textContent = '';
  const n = num($('j-b').value) || 0, r = regn(), p = pott({g: jg});
  if (reg) { const t = $('j-d').value || iso(new Date()); return $('j-i').textContent = jr ? '' : t >= iso(r.b) ? `Forfaller etter neste lønning ${langD(r.b)}, så den trekkes fra i neste periode.` : `Etter dette: ${kk(r.igjen - n)} igjen til lønning.`; }
  $('j-i').textContent = betaling === 'kreditt' ? `Dette tas fra neste lønning. Da er ${kk(r.kred + n)} av den alt brukt.` : p === 'mat' && S.oko.mat ? `Etter dette: ${kk(Math.min(r.ukepott - r.uke, r.mat) - n)} igjen til mat denne uka.` : p === 'snus' && S.oko.snus ? `Etter dette: ${kk(Math.min(r.sn, r.snr) - n)} igjen på snuskontoen.` : n > r.fritt && (S.oko.mat || S.oko.snus) ? `Du har ${kk(Math.max(0, r.fritt))} fritt. ${kk(n - Math.max(0, r.fritt))} tas fra det som er satt av til mat og snus.` : `Etter dette: ${kk((r.fritt - n) / r.dager)} fritt per dag.`;
}
function aapneKjop(t, type = 'kjop', f = null) { jt = type; jr = f && f.id; jg = 'Dagligvarer'; betaling = 'konto'; $('j-b').value = $('j-n').value = ''; $('j-d').value = t || iso(new Date()); if (f) { $('j-b').value = krk(f.b); $('j-n').value = f.n; $('j-d').value = f.dato; } visKjop(); $('kj').showModal(); $('j-b').focus(); }
$('nytt').onclick = () => aapneKjop(dag); $('j-b').oninput = $('j-d').oninput = visKjop;
$('j-fast').onclick = () => { const n = $('j-n').value.trim(), b = $('j-b').value, d = Number(($('j-d').value || iso(new Date())).slice(8)); $('kj').close(); aapneFast(); $('f-n').value = n; $('f-b').value = b; $('f-d').value = d; $('f-t').value = 'Regning'; };
$('j-s').onclick = () => { const o = kopi(), f = S.oko.faste.find(f => f.id === jr); S.oko.faste = S.oko.faste.filter(f => f.id !== jr); $('kj').close(); draw(); toast(f.n + ' er slettet', o); };
$('j-k').onclick = () => { $('kj').close(); aapneKv({...nyKv([{id: null, n: $('j-n').value.trim(), g: jg, q: 1, p: num($('j-b').value)}]), t: $('j-d').value || iso(new Date()), m: betaling}, 'Legg inn kvittering'); };
$('kjf').onsubmit = e => {
  e.preventDefault(); const p = num($('j-b').value); if (!p) return $('j-b').focus();
  if (jt === 'reg') {
    const o = kopi(), x = {n: $('j-n').value.trim() || 'Regning', b: p, dato: $('j-d').value || iso(new Date())}, f = S.oko.faste.find(f => f.id === jr);
    if (f) Object.assign(f, x, {bet: f.dato === x.dato ? f.bet : []}); else S.oko.faste.push({id: 'f' + Date.now(), f: 0, d: 1, m: 1, t: 'Regning', k: false, bet: [], ...x});
    $('kj').close(); draw(); return toast(`${x.n}, ${kk(p)} lagt inn blant regningene`, o);
  }
  const o = kopi(), n = $('j-n').value.trim(); S.kv.push({...nyKv([{id: null, n: n || jg, g: jg, q: 1, p, pant: 0}]), t: $('j-d').value || iso(new Date()), m: betaling});
  $('kj').close(); draw(); toast(`${n || jg}, ${kk(p)} lagt inn`, o);
};

// Faste utgifter
const VANLIG = [['Netflix'], ['Spotify'], ['YouTube'], ['Viaplay'], ['TV 2 Play'], ['HBO Max'], ['Disney+'], ['Treningssenter'], ['iCloud'], ['Mobil', 'Regning'], ['Internett', 'Regning'], ['Strøm', 'Regning'], ['Husleie', 'Regning'], ['Forsikring', 'Regning']];
let fcur = null; const visMnd = () => $('f-mb').hidden = $('f-f').value === '1';
function aapneFast(f) {
  fcur = f || null; $('fxh').textContent = f ? 'Rett' : 'Legg til'; $('f-h').hidden = !!f; $('f-s').hidden = !f;
  $('f-c').innerHTML = VANLIG.filter(v => !S.oko.faste.some(x => x.n === v[0])).map(v => `<button type="button" class="ghost" data-va="${v[0]}" data-t="${v[1] || 'Abonnement'}">${v[0]}</button>`).join('');
  $('f-n').value = f?.n || ''; $('f-b').value = f ? krk(f.b) : ''; $('f-f').value = f?.f || 1; $('f-d').value = f?.d || ''; $('f-m').value = f?.m || new Date().getMonth() + 1; $('f-t').value = f?.t || 'Abonnement'; visMnd(); $('fx').showModal(); $('fx').scrollTo(0, 0);
}
$('f-m').innerHTML = Array.from({length: 12}, (_, i) => `<option value="${i + 1}">${new Date(2026, i, 1).toLocaleDateString('nb-NO', {month: 'long'})}</option>`).join('');
$('f-f').onchange = visMnd; $('nyf').onclick = () => aapneFast();
$('fxf').onsubmit = e => {
  e.preventDefault(); const n = $('f-n').value.trim(), b = num($('f-b').value), d = parseInt($('f-d').value, 10); if (!n) return $('f-n').focus(); if (!b) return $('f-b').focus(); if (!(d >= 1 && d <= 31)) return $('f-d').focus();
  const o = kopi(), x = {n, b, f: Number($('f-f').value), d, m: Number($('f-m').value), t: $('f-t').value}, f = fcur && S.oko.faste.find(f => f.id === fcur.id);
  if (f) Object.assign(f, x); else S.oko.faste.push({id: 'f' + Date.now(), k: false, bet: [], ...x}); $('fx').close(); draw(); toast(n + ' er lagret', o);
};
$('f-s').onclick = () => { const o = kopi(); S.oko.faste = S.oko.faste.filter(f => f.id !== fcur.id); $('fx').close(); draw(); toast(fcur.n + ' er slettet', o); };

// Lønn: appen spør når en ny periode har startet
function visLonn() {
  const r = regn(), n = num($('l-b').value), v = vanlig();
  $('l-i').innerHTML = n ? `Da har du ${kk(r.igjen - (r.P.lonn ?? v) + n)} igjen til ${langD(r.b)}, når alt fast er trukket fra.${r.P.lonn == null && v && n - v >= 500 ? ` Det er ${kk(n - v)} mer enn vanlig. Kanskje noe av det kan gå i bufferen?` : ''}` : '';
}
function aapneLonn() { const r = regn(); $('l-s').innerHTML = langPer(r) + (r.P.lonn == null ? sistePer(r) : ''); $('l-b').value = r.P.lonn == null ? '' : krk(r.P.lonn); $('l-x').textContent = r.P.lonn == null ? 'Ikke kommet ennå' : 'Avbryt'; visLonn(); $('lo').showModal(); $('l-b').focus(); }
const sporLonn = () => { if (S.oko && !document.querySelector('dialog[open]') && regn().P.ny) aapneLonn(); };
$('l-b').oninput = visLonn;
$('lof').onsubmit = e => { e.preventDefault(); const n = num($('l-b').value); if (!n) return $('l-b').focus(); const o = kopi(), r = regn(); r.P.lonn = n; r.P.ny = false; S.oko.lonner[r.key] = n; $('lo').close(); view = 'hjem'; draw(); toast('Lønn på ' + kk(n) + ' lagt inn', o); };

// Buffer og saldo
function buffer(s) { const n = num($('b-b').value); if (!n) return $('b-b').focus(); const o = kopi(), x = s > 0 ? n : Math.min(n, S.oko.buf); S.oko.buf += s * x; regn().P.flytt += s * x; $('bu').close(); draw(); toast(kk(x) + (s > 0 ? ' satt av' : ' tatt fra bufferen'), o); }
$('buf').onsubmit = e => { e.preventDefault(); buffer(1); }; $('b-ta').onclick = () => buffer(-1);
const numS = t => { const n = num(t.replace(/[-−–]/g, '')); return n != null && /^\s*[-−–]/.test(t) ? -n : n; };
$('saf').onsubmit = e => { e.preventDefault(); const n = numS($('s-b').value); if (n == null) return $('s-b').focus(); const o = kopi(); settSaldo(n, num($('s-k').value) || 0, regn()); $('sa').close(); draw(); toast('Saldoen er oppdatert', o); };

function okoKlikk(D) {
  if ('kjop' in D) aapneKjop(); if (D.jt) { jt = D.jt; visKjop(); } if ('nyreg' in D) aapneKjop(null, 'reg'); if (D.er) aapneKjop(null, 'reg', S.oko.faste.find(f => f.id === D.er)); if (D.jg) { jg = D.jg; visKjop(); } if (D.m) { betaling = D.m; if ($('kj').open) visKjop(); else visBetaling(); }
  if (D.va) { $('f-n').value = D.va; $('f-t').value = D.t; $('f-b').focus(); } if (D.f) aapneFast(S.oko.faste.find(f => f.id === D.f));
  if (D.k) { const f = S.oko.faste.find(f => f.id === D.k); f.k = !f.k; draw(); }
  if (D.bet) { const o = kopi(), n = D.bet.lastIndexOf('|'), f = S.oko.faste.find(f => f.id === D.bet.slice(0, n)); f.bet = [...f.bet, D.bet.slice(n + 1)].slice(-6); draw(); toast(f.n + ' er betalt', o); }
  if ('gk' in D) { const o = kopi(); regn().P.gkb = true; draw(); toast('Kredittregningen er betalt', o); }
  if ('lonn' in D) aapneLonn(); if (D.um) { const m = Number(D.um); umnd = umnd.includes(m) ? umnd.filter(x => x !== m) : [...umnd, m]; visUnntak(); } if ('buf' in D) { $('b-b').value = ''; $('bu').showModal(); $('b-b').focus(); } if ('kopi' in D) $('eksport').click();
  if ('saldo' in D && S.oko) { const r = regn(); $('s-i').innerHTML = `<small>Appen tror det står ${kk(r.saldo)}. Skriv inn det banken viser, så regner den videre derfra. Alle kjøp til nå regnes som trukket.</small>`; $('s-b').value = ''; $('s-k').value = r.kred ? krk(Math.round(r.kred * 100) / 100) : ''; $('sa').showModal(); $('s-b').focus(); }
}

// Oppsett av økonomien
const OF = ['dag', 'mat', 'snus', 'buf', 'mal'];
let umnd = [];
const visUnntak = () => $('o-um').innerHTML = Array.from({length: 12}, (_, i) => `<button type="button" class="ghost" data-um="${i + 1}" aria-pressed="${umnd.includes(i + 1)}">${new Date(2026, i, 1).toLocaleDateString('nb-NO', {month: 'short'}).replace('.', '')}</button>`).join('');
function fyllOppsett() { const O = S.oko, u = O?.unntak === undefined ? {d: 10, m: [6, 7, 12]} : O.unntak; umnd = [...(u?.m || [])]; $('o-ud').value = u?.d || ''; $('o-helg').checked = O?.helg ?? true; visUnntak(); for (const k of OF) $('o-' + k).value = O?.[k] ? krk(O[k]) : ''; $('o-start').hidden = !!O; $('o-sal').hidden = !O;
  const l = O ? Object.keys(O.lonner).sort().reverse().slice(0, 6) : [], r = O && regn(); $('o-lb').hidden = !O;
  $('o-ll').innerHTML = l.map(k => `<li><span class="info">${langD(fraIso(k))}</span><span class="num">${kk(O.lonner[k])}</span></li>`).join('') || '<li><small>Appen spør hva du fikk utbetalt når lønningsdagen kommer.</small></li>'; $('o-lr').hidden = !r || !!r.P.ts; $('o-lr').textContent = r?.P.lonn == null ? 'Legg inn lønna' : 'Rett siste lønn';
}
$('of').onsubmit = e => {
  e.preventDefault(); const d = parseInt($('o-dag').value, 10), sa = numS($('o-saldo').value);
  if (!(d >= 1 && d <= 31)) return $('o-dag').focus(); if (!S.oko && sa == null) return $('o-saldo').focus();
  const o = kopi(), ny = !S.oko, r = ny ? null : regn(), ud = parseInt($('o-ud').value, 10), v = {dag: d, unntak: ud >= 1 && ud <= 31 && umnd.length ? {d: ud, m: umnd} : null, helg: $('o-helg').checked}; for (const k of OF.slice(1)) v[k] = num($('o-' + k).value) || 0;
  if (ny) { S.oko = {...v, lonn: 0, lonner: {}, faste: [], per: {}}; settSaldo(sa, num($('o-kr0').value) || 0, null); }
  else { Object.assign(S.oko, v); if (iso(startP(natt(new Date()))) !== r.key) settSaldo(r.saldo, r.kred, r); }
  document.activeElement?.blur(); off = 0; dag = null; view = ny ? 'fa' : 'hjem'; draw(); document.querySelector('main').scrollTop = 0; toast(ny ? 'Lagret. Legg inn det faste, så blir tallet riktig' : 'Lagret', o);
};
// Ny dag eller ny periode når appen hentes fram igjen
document.addEventListener('visibilitychange', () => { if (!document.hidden) { draw(); sporLonn(); } });

// ---------- Innstillinger ----------
$('nform').onsubmit = e => {
  e.preventDefault(); const v = $('nokkel').value.trim().replace(/^Bearer\s+/i, ''); if (!v) return;
  nokkel = v; $('nokkel').value = ''; try { localStorage.setItem(NLAGER, v); } catch {} draw(); toast('Nøkkelen er lagret');
};
$('nslett').onclick = () => { nokkel = ''; try { localStorage.removeItem(NLAGER); } catch {} draw(); toast('Nøkkelen er slettet'); };
// Tema: lyst eller mørkt. Valget huskes på telefonen.
const visTema = () => { const m = document.documentElement.dataset.tema === 'mork'; $('temab').checked = m; $('temat').textContent = m ? 'Skru av for lyst tema' : 'Skru på for mørkt tema'; document.querySelector('meta[name=theme-color]').content = m ? '#17212b' : '#d5e0df'; };
$('temab').onchange = e => { const t = e.target.checked ? 'mork' : 'lys'; document.documentElement.dataset.tema = t; try { localStorage.setItem('handleapp-tema', t); } catch {} visTema(); };
visTema();
$('showp').onchange = e => { S.show = e.target.checked; draw(); };
$('eksport').onclick = async () => {
  const t = new Date(), navn = `handlapp-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}.json`;
  S.kopiT = Date.now(); draw();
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

draw(); sporLonn();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
