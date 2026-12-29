'use strict';
{
// ---------- Småverktøy ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kr = n => n.toLocaleString('nb-NO', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const hele = n => Math.round(n).toLocaleString('nb-NO');
const num = t => { const n = parseFloat(t.replace(/\s/g, '').replace(',', '.')); return n >= 0 ? Math.round(n * 100) / 100 : null; };
const liste = x => x == null ? [] : Array.isArray(x) ? x : [x];
const DAG = 864e5;

// ---------- Kategorier (rekkefølgen styrer lista) og ikoner ----------
const CC = {'Frukt og grønt': '#d9a514', 'Brød': '#b97a45', 'Meieri og ost': '#5fa8dc', 'Kjøtt og fisk': '#e0705f', 'Tørrvarer': '#c79a2e', 'Frys': '#58b7cf', 'Drikke': '#e08a2e', 'Snacks': '#9a62b8', 'Husholdning': '#69b34c', 'Hygiene': '#3fb0a5', 'Annet': '#b08a9c'};
const KN = {carton: 'Kartong', bag: 'Pose', box: 'Eske', can: 'Boks', jar: 'Glass', bottle: 'Flaske', tube: 'Tube', fruit: 'Frukt', fish: 'Fisk', roll: 'Rull', q: 'Annet'};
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
q:'<path d="M7 7h26v36H7z" fill="C"/><path d="M13 18h14v12H13z" fill="#fff"/>'};
const ikon = (k, g) => `<svg class="pic" viewBox="0 0 40 48" aria-hidden="true">${(shape[k] || shape.q).replaceAll('"C"', `"${CC[g] || CC.Annet}"`)}</svg>`;
const pic = r => r.k === 'img' && r.img ? `<img class="pic" src="${esc(r.img)}" alt="" loading="lazy" data-g="${esc(r.g)}">` : ikon(r.k, r.g);
// Mangler nett eller bilde: vis ikon i stedet
document.addEventListener('error', e => { if (e.target.matches?.('img.pic')) e.target.outerHTML = ikon('q', e.target.dataset.g); }, true);

// Gjetter kategori ut fra ordene hos Kassalapp. Første treff vinner, så rekkefølgen betyr noe.
const ORD = [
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
const IK = {'Frukt og grønt': 'fruit', 'Brød': 'bag', 'Meieri og ost': 'carton', 'Kjøtt og fisk': 'fish', 'Tørrvarer': 'box', 'Frys': 'box', 'Drikke': 'bottle', 'Snacks': 'bag', 'Husholdning': 'bottle', 'Hygiene': 'tube', 'Annet': 'q'};

// ---------- Lagring, alt ligger på telefonen ----------
// vare:  {id, n: navn, g: kategori, k: ikon, img, own: din pris, est: anslag, d: dato for anslaget, at: sist hentet}
// liste: {id, q: antall, d: handlet}
const LAGER = 'handleapp-data', NLAGER = 'handleapp-kassalapp-nokkel';
const les = k => { try { return localStorage.getItem(k); } catch { return null; } };
const tall = x => typeof x === 'number' && isFinite(x) && x >= 0 ? x : null;
function rens(d) {      // gjør lagrede og importerte data trygge å bruke
  if (!d || !Array.isArray(d.reg) || !Array.isArray(d.list)) return null;
  const reg = [...new Map(d.reg.filter(r => r && r.id && r.n).map(r => [String(r.id), {id: String(r.id), n: String(r.n), g: CC[r.g] ? r.g : 'Annet', k: r.k === 'img' || KN[r.k] ? r.k : 'q', img: /^https:/.test(r.img) ? r.img : null, own: tall(r.own), est: tall(r.est), d: tall(r.d), at: tall(r.at)}])).values()];
  const ids = new Set(reg.map(r => r.id));
  const list = [...new Map(d.list.filter(e => e && ids.has(String(e.id))).map(e => [String(e.id), {id: String(e.id), q: Math.max(1, Math.round(e.q) || 1), d: !!e.d}])).values()];
  return {v: 1, show: d.show !== false, reg, list};
}
let S; try { S = rens(JSON.parse(les(LAGER))); } catch {} S ||= {v: 1, show: true, reg: [], list: []};
let nokkel = les(NLAGER) || '', lagret = true;
const save = () => { try { localStorage.setItem(LAGER, JSON.stringify(S)); lagret = true; } catch { if (lagret) toast('Telefonen fikk ikke lagret lista'); lagret = false; } };
navigator.storage?.persist?.().catch(() => {});

const item = id => S.reg.find(r => r.id === id);
const pris = r => r.own ?? r.est;
const gammel = r => r.own == null && r.est != null && (!r.d || Date.now() - r.d > 60 * DAG);

// ---------- Tegning ----------
let view = 'list';
const tag = (r, q = 1) => !S.show ? '' : pris(r) == null ? '<span class="tag none">uten pris</span>' : `<span class="tag">${kr(pris(r) * q)}</span>`;
const sub = (r, q) => [q > 1 ? q + ' stk' : '', !S.show || pris(r) == null ? '' : r.own != null ? 'din pris' : gammel(r) ? (r.d ? 'gammelt anslag fra ' + new Date(r.d).getFullYear() : 'gammelt anslag') : 'anslag'].filter(Boolean).join(' · ');
const li = e => { const r = item(e.id), i = esc(r.id); return `<li class="${e.d ? 'done' : ''}"><button class="chk" data-chk="${i}" aria-pressed="${!!e.d}" aria-label="Handlet: ${esc(r.n)}"><i>${e.d ? '<svg viewBox="0 0 16 16"><path d="m2 8 4 4 8-8"/></svg>' : ''}</i></button>${pic(r)}<button class="info" data-ed="${i}"><b>${esc(r.n)}</b><small>${sub(r, e.q)}</small></button>${tag(r, e.q)}</li>`; };
const grupper = (a, hent, f) => Object.keys(CC).map(g => { const m = a.filter(x => hent(x).g === g); return m.length ? `<li class="cat">${g}</li>` + m.map(f).join('') : ''; }).join('');

function draw() {
  save();
  const t = S.list.filter(e => !e.d), d = S.list.filter(e => e.d);
  const sum = a => a.reduce((s, e) => s + (pris(item(e.id)) || 0) * e.q, 0), uten = S.list.filter(e => pris(item(e.id)) == null).length;
  $('sum').textContent = S.show ? 'ca. ' + hele(sum(S.list)) + ' kr' : t.length + ' igjen';
  $('cart').textContent = `${d.length} av ${S.list.length} i korga` + (S.show ? `, ca. ${hele(sum(d))} kr` : '');
  $('nop').textContent = S.show && uten ? `+ ${uten} uten pris` : '';
  $('fill').style.width = (S.list.length ? d.length / S.list.length * 100 : 0) + '%';
  $('todo').innerHTML = grupper(t, e => item(e.id), li) || `<li class="empty">${d.length ? 'Alt er i korga.' : 'Lista er tom. Skann noe som er tomt hjemme.'}</li>`;
  $('done').innerHTML = d.map(li).join(''); $('donebox').hidden = !d.length;
  $('reg').innerHTML = grupper([...S.reg].sort((a, b) => a.n.localeCompare(b.n, 'nb')), r => r, r => `<li>${pic(r)}<button class="info" data-ed="${esc(r.id)}"><b>${esc(r.n)}</b><small>${sub(r)}</small></button>${tag(r)}<button class="ghost" data-add="${esc(r.id)}" aria-label="Legg ${esc(r.n)} på lista">+</button></li>`) || '<li class="empty">Ingen varer ennå.</li>';
  $('showp').checked = S.show;
  $('nstatus').textContent = nokkel ? 'Nøkkelen er lagret på denne telefonen.' : 'Lim inn nøkkelen for å finne varer når du skanner. Den lagres bare på denne telefonen.';
  $('nslett').hidden = !nokkel;
  for (const v of ['list', 'reg', 'set']) $('v-' + v).hidden = v !== view;
  $('top').hidden = view !== 'list'; $('title').textContent = {list: 'Handlelista', reg: 'Varene mine', set: 'Innstillinger'}[view];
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
function sug() {
  const q = $('q').value.trim().toLowerCase();
  $('sug').innerHTML = q ? S.reg.filter(r => r.n.toLowerCase().includes(q)).slice(0, 4).map(r => `<button type="button" class="ghost" data-add="${esc(r.id)}">${esc(r.n)}</button>`).join('') + '<button type="button" class="main" data-new>Legg til</button>' : '';
}
$('q').oninput = sug; $('addf').onsubmit = e => { e.preventDefault(); typed(); };

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.v) { view = D.v; draw(); scrollTo(0, 0); }
  if (D.chk) { const x = S.list.find(l => l.id === D.chk), o = kopi(); x.d = !x.d; draw(); toast(item(x.id).n + (x.d ? ' er i korga' : ' er tilbake på lista'), o); }
  if (D.add) { $('q').value = ''; sug(); add(D.add); }
  if ('new' in D) typed();
  if (D.ed) openEd(D.ed);
});
$('clear').onclick = () => { const o = kopi(); S.list = S.list.filter(e => !e.d); draw(); toast('Handlede varer er tømt', o); };

// ---------- Kategori- og ikonvelger ----------
const chosen = p => document.querySelector(`input[name=${p}k]:checked`)?.value || 'q';
function icons(p, k, g, img) {
  const en = (v, navn, bilde) => `<label><input type="radio" name="${p}k" value="${v}" aria-label="${navn}"${v === k ? ' checked' : ''}>${bilde}</label>`;
  $(p + 'k').innerHTML = (img ? en('img', 'Bilde', pic({k: 'img', img, g})) : '') + Object.keys(KN).map(x => en(x, KN[x], ikon(x, g))).join('');
}
for (const p of ['u', 'e']) {
  $(p + 'g').innerHTML = Object.keys(CC).map(g => `<option>${g}</option>`).join('');
  $(p + 'g').onchange = () => icons(p, chosen(p), $(p + 'g').value, p === 'e' ? cur?.img : null);
}

// ---------- Rett vare ----------
let cur = null, cq = 0;
function openEd(id) {
  cur = item(id); const l = view === 'list' ? S.list.find(e => e.id === id) : null; cq = l ? l.q : 0;
  $('en').value = cur.n; $('ep').value = cur.own == null ? '' : kr(cur.own); $('ep').placeholder = cur.est == null ? 'Ingen pris' : 'Anslag: ' + kr(cur.est);
  $('einfo').textContent = cur.est == null ? '' : 'La feltet stå tomt for å bruke anslaget.';
  $('eg').value = cur.g; icons('e', cur.k, cur.g, cur.img);
  $('eqbox').hidden = !l; $('eq').textContent = cq; $('edel').textContent = l ? 'Fjern fra lista' : 'Slett varen';
  $('edit').showModal();
}
$('plus').onclick = () => $('eq').textContent = ++cq;
$('minus').onclick = () => $('eq').textContent = cq = Math.max(1, cq - 1);
$('ex').onclick = () => $('edit').close();
$('edel').onclick = () => { const o = kopi(); S.list = S.list.filter(e => e.id !== cur.id); if (!cq) S.reg = S.reg.filter(r => r.id !== cur.id); $('edit').close(); if ($('scan').open) klar(); draw(); toast(cur.n + (cq ? ' fjernet fra lista' : ' slettet'), o); };
$('ef').onsubmit = e => {
  e.preventDefault(); const r = item(cur.id);
  if (r) { r.own = num($('ep').value); r.n = $('en').value.trim() || r.n; r.g = $('eg').value; r.k = chosen('e'); const l = S.list.find(x => x.id === r.id); if (l && cq) l.q = cq; }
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
  if (!nokkel) return {feil: 'Legg inn API-nøkkelen under Innstillinger for å finne varer.'};
  let r, j;
  try {
    r = await fetch('https://kassal.app/api/v1/products/ean/' + kode, {headers: {Authorization: 'Bearer ' + nokkel, Accept: 'application/json'}, signal: AbortSignal.timeout?.(12000)});
    j = await r.json().catch(() => null);
  } catch { return {feil: 'Fikk ikke kontakt med Kassalapp.'}; }
  if (r.status === 401 || r.status === 403) return {feil: 'Kassalapp godtok ikke nøkkelen. Sjekk den under Innstillinger.'};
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
let leser = null, opptatt = false, treff = {}, runde = 0, siste = null, angre = null;
function klar() { opptatt = false; treff = {}; siste = null; $('resb').hidden = $('unk').hidden = true; $('ean').value = ''; $('res').textContent = leser ? 'Hold strekkoden inni ruta.' : 'Skriv inn tallene under strekkoden.'; $('scan').scrollTo(0, 0); }

async function kamera() {
  if (!window.Html5Qrcode) return $('res').textContent = 'Strekkodeleseren er ikke lastet. Sjekk nettet, eller skriv inn tallene.';
  if (!navigator.mediaDevices) return $('res').textContent = 'Kameraet er ikke tilgjengelig her. Skriv inn tallene i stedet.';
  const F = Html5QrcodeSupportedFormats, min = runde;
  $('res').textContent = 'Starter kameraet …';
  const l = new Html5Qrcode('cam', {formatsToSupport: [F.EAN_13, F.EAN_8, F.UPC_A], verbose: false});
  try {
    await l.start({facingMode: 'environment'}, {
      fps: 15, qrbox: (b, h) => ({width: Math.max(50, Math.floor(b * .88)), height: Math.max(50, Math.floor(h * .45))}),
      videoConstraints: {facingMode: 'environment', width: {ideal: 1920}, height: {ideal: 1080}}
    }, kode => {
      if (opptatt || min !== runde) return;
      treff[kode] = (treff[kode] || 0) + 1;      // samme kode må leses to ganger, så feillesinger ikke slipper gjennom
      if (treff[kode] >= 2) funnet(kode);
    }, () => {});
    if (min !== runde) { await l.stop(); l.clear(); return; }     // lukket mens kameraet startet
    leser = l; if (!opptatt) klar();
  } catch (f) { if (min === runde) $('res').textContent = /NotAllowed|Permission/i.test(String(f)) ? 'Appen fikk ikke bruke kameraet. Gi tillatelse, eller skriv inn tallene.' : 'Kameraet startet ikke. Skriv inn tallene i stedet.'; }
}
$('scanb').onclick = () => { runde++; klar(); $('scan').showModal(); kamera(); };
$('scanx').onclick = () => $('scan').close();
$('scan').addEventListener('close', async () => { runde++; const l = leser; leser = null; if (l) try { await l.stop(); l.clear(); } catch {} });

async function funnet(raa) {
  let kode = String(raa).replace(/\D/g, ''); if (kode.length === 12) kode = '0' + kode;
  if (!gyldig(kode)) { treff = {}; $('res').textContent = 'Strekkoden stemmer ikke. Prøv igjen.'; return; }
  opptatt = true; $('resb').hidden = $('unk').hidden = true; siste = kode; const min = runde;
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

// ---------- Innstillinger ----------
$('nform').onsubmit = e => {
  e.preventDefault(); const v = $('nokkel').value.trim().replace(/^Bearer\s+/i, ''); if (!v) return;
  nokkel = v; $('nokkel').value = ''; try { localStorage.setItem(NLAGER, v); } catch {} draw(); toast('Nøkkelen er lagret');
};
$('nslett').onclick = () => { nokkel = ''; try { localStorage.removeItem(NLAGER); } catch {} draw(); toast('Nøkkelen er slettet'); };
$('showp').onchange = e => { S.show = e.target.checked; draw(); };
$('eksport').onclick = async () => {
  const t = new Date(), navn = `handleapp-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}.json`;
  const f = new File([JSON.stringify(S, null, 1)], navn, {type: 'application/json'});
  if (navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = navn; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
};
$('importb').onclick = () => $('importf').click();
$('importf').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let n = null; try { n = rens(JSON.parse(await f.text())); } catch {}
  if (!n) return toast('Fila er ikke en kopi fra HandleApp');
  const o = kopi(); S = n; draw(); toast(`Hentet inn ${n.reg.length} varer`, o);
};

draw();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
