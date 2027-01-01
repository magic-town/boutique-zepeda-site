// Pruebas del sitio con Chrome headless vía CDP (Node 22, sin dependencias).
// Uso: node scripts/check.mjs [url] [--reduced] [-v]
// Sin url prueba todas las páginas construidas; con url, solo esa (las pruebas dependen de la ruta).
// Requiere Google Chrome instalado y el sitio servido (p. ej. python3 -m http.server 8000).
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const arg = process.argv.slice(2).find((a) => !a.startsWith("-"));
const origin = "http://127.0.0.1:8000";
// El servidor local de Python no aplica cleanUrls: las páginas se piden con .html
const pages = arg ? [arg] : ["/", "/catalogos.html", "/acerca.html", "/servicios.html", "/contacto.html", "/reyes.html"].map((p) => origin + p);
const reduced = process.argv.includes("--reduced");
const profile = mkdtempSync(join(tmpdir(), "bz-check-"));
const port = 9300 + Math.floor(Math.random() * 500);

const chrome = spawn("google-chrome", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
  "--autoplay-policy=no-user-gesture-required",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  ...(reduced ? ["--force-prefers-reduced-motion"] : []),
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  await sleep(200);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    wsUrl = list.find((t) => t.type === "page")?.webSocketDebuggerUrl;
  } catch {}
}
if (!wsUrl) { console.error("No se pudo conectar a Chrome"); chrome.kill(); process.exit(2); }

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
const errors = [];
const failed = [];
const external = new Set();
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); return; }
  if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  if (msg.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(msg.params.type))
    errors.push(`${msg.params.type}: ` + msg.params.args.map((a) => a.value ?? a.description).join(" "));
  if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") errors.push("log: " + msg.params.entry.text + " " + (msg.params.entry.url || ""));
  if (msg.method === "Network.requestWillBeSent" && /^https?:/.test(msg.params.request.url) && new URL(msg.params.request.url).host !== new URL(url).host) external.add(msg.params.request.url);
  if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) failed.push(`${msg.params.response.status} ${msg.params.response.url}`);
  if (msg.method === "Network.loadingFailed" && !msg.params.canceled) failed.push(`FAILED ${msg.params.errorText} ${msg.params.requestId}`);
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => {
  const res = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (res.result?.exceptionDetails) throw new Error(res.result.exceptionDetails.exception?.description);
  return res.result?.result?.value;
};

const results = [];
let url;
const check = (name, ok, detail = "") => results.push({ url, name, ok: !!ok, detail });

await send("Runtime.enable"); await send("Log.enable"); await send("Network.enable"); await send("Page.enable");

async function load(width, height = 900) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url });
  // Se espera a que termine la carga (máximo 45 s)
  for (let i = 0; i < 180 && !(await evaluate(`location.href !== "about:blank" && document.readyState === "complete"`)); i++) await sleep(250);
  await sleep(2500);
}

// ================= HOME =================
async function homeChecks() {
  for (const [width, height] of [[375, 667], [1280, 800]]) {
    await load(width, height);
    const cta = await evaluate(`(() => { const a = document.querySelector(".hero__btn"); return {href: a.getAttribute("href"), bottom: Math.round(a.getBoundingClientRect().bottom), view: innerHeight}; })()`);
    check(`"Ver catálogos" en la primera pantalla a ${width} px`, cta.href === "/catalogos" && cta.bottom <= cta.view, JSON.stringify(cta));
  }
  await load(1440);

  const videos = await evaluate(`[...document.querySelectorAll("video")].map(v => ({paused: v.paused, muted: v.muted, loop: v.loop, t: v.currentTime, ready: v.readyState}))`);
  if (reduced) {
    check("videos en pausa (movimiento reducido)", videos.every((v) => v.paused), JSON.stringify(videos));
  } else {
    check("videos reproduciéndose, mudos y en loop", videos.length === 2 && videos.every((v) => !v.paused && v.muted && v.loop), JSON.stringify(videos));
  }

  // Muestras durante 3.5 s (más que la pausa de 2.4 s con la frase completa)
  const samples = [];
  for (let i = 0; i < 12; i++) {
    samples.push(await evaluate(`document.querySelector(".typewriter__text").textContent`));
    await sleep(300);
  }
  const distinct = [...new Set(samples)];
  if (reduced) check("texto dinámico fijo en el primer slogan", distinct.length === 1 && distinct[0] === "Renueva tu imagen, estrena felicidad.", JSON.stringify(distinct));
  else check("texto dinámico cambia", distinct.length > 1, JSON.stringify(distinct.slice(0, 4)));

  // Recorrer varios slogans
  if (!reduced) {
    const seen = new Set();
    for (let i = 0; i < 40; i++) {
      const t = await evaluate(`document.querySelector(".typewriter__text").textContent`);
      if (t.endsWith(".")) seen.add(t);
      await sleep(500);
    }
    check("texto dinámico completa varios slogans", seen.size >= 2, [...seen].join(" | "));
  }

  await evaluate(`document.querySelector(".brands").scrollIntoView({block: "center"})`);
  await sleep(500);
  const m1 = await evaluate(`getComputedStyle(document.querySelector(".marquee__track")).transform`);
  await sleep(1200);
  const m2 = await evaluate(`getComputedStyle(document.querySelector(".marquee__track")).transform`);
  const dx = (m) => (m === "none" ? 0 : Number(m.split(",")[4]));
  if (reduced) check("marquesina detenida", m1 === m2, `${m1} / ${m2}`);
  else check("marquesina avanza de derecha a izquierda", dx(m2) < dx(m1), `${dx(m1)} → ${dx(m2)}`);

  const imgs = await evaluate(`[...document.querySelectorAll("img")].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)`);
  check("todas las imágenes cargan", imgs.length === 0, imgs.join(", "));

  const reveal = await evaluate(`[...document.querySelectorAll(".reveal")].map(e => e.classList.contains("is-visible"))`);
  await evaluate(`document.querySelector(".brand").scrollIntoView({block: "center"})`);
  await sleep(1800);
  const brandOpacity = await evaluate(`getComputedStyle(document.querySelector(".brand__title")).opacity`);
  check("título de marca visible tras aparecer", brandOpacity === "1", `opacity=${brandOpacity}; reveal=${JSON.stringify(reveal)}`);

  // Escritorio ancho: la marquesina no deja hueco
  await load(1920);
  const mq = await evaluate(`(() => { const t = document.querySelector(".marquee__track"); const shift = parseFloat(t.style.getPropertyValue("--marquee-shift")); return {track: Math.round(t.getBoundingClientRect().width), view: t.parentElement.clientWidth, shift, hidden: t.querySelectorAll('[aria-hidden="true"] img[alt=""]').length, visible: t.querySelectorAll(':scope > :not([aria-hidden])').length}; })()`);
  check("marquesina sin hueco a 1920 px", mq.shift < 0 && mq.track + mq.shift >= mq.view && mq.visible === 7 && mq.hidden >= 7, JSON.stringify(mq));
}

// ================= Catálogos =================
async function catalogChecks() {
  await load(1440);
  const data = await (await fetch(new URL("/CATALOGOS/catalogos.json", url))).json();
  const groups = await evaluate(`[...document.querySelectorAll(".catalog-group")].map(g => [g.id, g.querySelectorAll(".catalog-card").length, g.hidden])`);
  const expectedGroups = [["price-shoes", "Price Shoes"], ["pakar", "Pakar"], ["cklass", "Cklass"]].map(([id, p]) => {
    const n = data.catalogos.filter((c) => c.proveedor === p).length;
    return [id, n, n === 0];
  });
  check("tarjetas agrupadas por proveedor", JSON.stringify(groups) === JSON.stringify(expectedGroups), JSON.stringify(groups));

  // Subcategorías por temporada, en el orden acordado
  const seasons = {
    "Price Shoes": ["2026-2027", "Otoño-Invierno 26-27", "Importados", "Kids & Escolar"],
    "Pakar": ["Otoño-Invierno 26-27", "Premium", "2026-2027", "Infantil"],
    "Cklass": ["Otoño-Invierno 26-27", "Sportbrands", "Boys, Girls, Escolar"],
  };
  const inSeason = (p, s) => data.catalogos.filter((c) => c.proveedor === p && c.temporada === s);
  const expectedSubs = Object.entries(seasons).flatMap(([p, list]) => list.map((s) => [p, s, inSeason(p, s).length]).filter((x) => x[2]));
  const subs = await evaluate(`[...document.querySelectorAll(".catalog-subgroup")].map(b => [b.closest(".catalog-group").dataset.proveedor, b.querySelector(".catalog-subgroup__title")?.textContent ?? "", b.querySelectorAll(".catalog-card").length])`);
  check("subcategorías por temporada, en orden", JSON.stringify(subs) === JSON.stringify(expectedSubs), JSON.stringify(subs));

  const cards = await evaluate(`[...document.querySelectorAll(".catalog-card")].map(c => ({t: c.querySelector(".catalog-card__title")?.textContent, alt: c.querySelector("img")?.alt, btn: c.querySelector(".catalog-card__btn")?.textContent, href: c.querySelector(".catalog-card__btn")?.getAttribute("href")}))`);
  check("cada tarjeta muestra categoría y portada con alt", cards.length > 0 && cards.every((c) => c.t && c.alt?.startsWith("Catálogo ")), JSON.stringify(cards.slice(0, 2)));
  const order = Object.entries(seasons).flatMap(([p, list]) => list.flatMap((s) => inSeason(p, s)));
  const buttonOk = (c, i) => (data.descargas && order[i].pdf
    ? c.btn === "Descargar PDF" && c.href === data.descargas + order[i].pdf
    : c.btn === "Próximamente" && c.href === null);
  check("botones según el JSON: con PDF descargan, sin PDF \"Próximamente\"", cards.length === order.length && cards.every(buttonOk), JSON.stringify(cards.map((c) => [c.btn, c.href])));

  // Recorrer la página para cargar las portadas diferidas y mostrar las tarjetas
  const height = await evaluate(`document.documentElement.scrollHeight`);
  for (let y = 0; y < height; y += 600) {
    await evaluate(`window.scrollTo({top: ${y}, behavior: "instant"})`);
    await sleep(250);
  }
  await sleep(1200);
  const logos = await evaluate(`[...document.querySelectorAll(".catalog-group__title img")].map(i => [i.alt, i.complete && i.naturalWidth > 0])`);
  check("logos de proveedor cargados y con alt", JSON.stringify(logos) === JSON.stringify(Object.keys(seasons).map((p) => [p, true])), JSON.stringify(logos));
  const covers = await evaluate(`[...document.querySelectorAll(".catalog-card img")].filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.src)`);
  check("las portadas cargan", covers.length === 0, covers.join(", "));
  const hidden = await evaluate(`[...document.querySelectorAll(".catalog-card")].filter(c => getComputedStyle(c).opacity !== "1").length`);
  check("tarjetas visibles tras aparecer", hidden === 0, `ocultas=${hidden}`);

  // Panel: un enlace por temporada, con su número de catálogos y un destino real
  const panel = await evaluate(`[...document.querySelectorAll(".catalogs-panel__group")].flatMap(g => [...g.querySelectorAll("li a")].map(a => [g.querySelector(".catalogs-panel__logo").alt, a.querySelector(".catalogs-panel__label").textContent, parseInt(a.querySelector(".catalogs-panel__count").textContent, 10)]))`);
  check("panel: temporadas y números según el JSON", JSON.stringify(panel) === JSON.stringify(expectedSubs), JSON.stringify(panel));
  const targets = await evaluate(`[...document.querySelectorAll(".catalogs-panel a")].map(a => {
    const t = document.getElementById(a.hash.slice(1));
    const season = a.closest("li") && a.querySelector(".catalogs-panel__label").textContent;
    return [a.hash, !!t && (!season || t.querySelector(".catalog-subgroup__title")?.textContent === season) && document.querySelectorAll(a.hash).length === 1];
  })`);
  check("panel: cada enlace lleva a su sección", targets.length > 0 && targets.every((t) => t[1]), JSON.stringify(targets));

  // Las anclas no quedan bajo el encabezado fijo
  const anchorTop = (hash) => evaluate(`(() => ({y: scrollY, top: Math.round(document.querySelector("${hash}").getBoundingClientRect().top), header: Math.round(document.querySelector(".site-header").getBoundingClientRect().bottom), view: innerHeight}))()`);
  const visible = (a) => a.y > 0 && a.top >= a.header && a.top < a.view / 2;
  for (const [hash, title] of [["#pakar", "#titulo-pakar"], ["#pakar-premium", "#pakar-premium"], ["#cklass-sportbrands", "#cklass-sportbrands"]]) {
    await evaluate(`window.scrollTo({top: 0, behavior: "instant"}); document.querySelector('.catalogs-panel a[href="${hash}"]').click()`);
    await sleep(1800);
    const a = await anchorTop(title);
    check(`ancla ${hash} visible bajo el encabezado`, visible(a), JSON.stringify(a));
  }

  // Entrada directa con ancla (enlace compartido)
  const pageUrl = url;
  await send("Page.navigate", { url: "about:blank" });
  url = pageUrl + "#pakar-premium";
  await load(1440);
  url = pageUrl;
  const direct = await anchorTop("#pakar-premium");
  check("entrada directa a una temporada", visible(direct), JSON.stringify(direct));
  await send("Page.navigate", { url: "about:blank" });

  // Si falla el JSON se oculta el panel y queda el aviso
  const stub = await send("Page.addScriptToEvaluateOnNewDocument", { source: `window.fetch = () => Promise.reject(new Error("sin red"))` });
  await load(1440);
  const failure = await evaluate(`({panel: getComputedStyle(document.querySelector(".catalogs-panel")).display, notice: !!document.querySelector(".catalogs-intro > .catalogs-notice a")})`);
  check("sin JSON: aviso en lugar del panel", failure.panel === "none" && failure.notice, JSON.stringify(failure));
  await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: stub.result.identifier });

  await load(390, 844);
  const cols = await evaluate(`getComputedStyle(document.querySelector(".catalog-grid")).gridTemplateColumns.split(" ").length`);
  check("2 columnas en 390 px", cols === 2, `columnas=${cols}`);
  for (const width of [390, 320]) {
    if (width !== 390) await load(width, 700);
    const m = await evaluate(`(() => { const rail = document.querySelector(".social-rail").getBoundingClientRect().left; const links = [...document.querySelectorAll(".catalogs-panel a")].map(a => a.getBoundingClientRect()); return {overflow: document.documentElement.scrollWidth - innerWidth, rail: Math.round(rail), right: Math.round(Math.max(...links.map(r => r.right))), minHeight: Math.min(...links.map(r => r.height))}; })()`);
    check(`panel en ${width} px: sin desborde, libre de las redes y enlaces de 44 px`, m.overflow <= 0 && m.right <= m.rail && m.minHeight >= 44, JSON.stringify(m));
  }
}

// Carga las imágenes diferidas recorriendo la página
async function scrollThrough() {
  const height = await evaluate(`document.documentElement.scrollHeight`);
  for (let y = 0; y < height; y += 600) {
    await evaluate(`window.scrollTo({top: ${y}, behavior: "instant"})`);
    await sleep(200);
  }
  await sleep(600);
}

// ================= Acerca de nosotros =================
async function aboutChecks() {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await load(width, height);
    await scrollThrough();
    const imgs = await evaluate(`[...document.querySelectorAll("main img")].map(i => ({src: i.getAttribute("src"), ok: i.complete && i.naturalWidth > 0, alt: i.alt.length > 0, w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height)}))`);
    check(`las 4 imágenes cargan, con alt y tamaño, a ${width} px`, imgs.length === 4 && imgs.every((i) => i.ok && i.alt && i.w > 200 && i.h > 120), JSON.stringify(imgs));
  }
  const titles = await evaluate(`[...document.querySelectorAll("main h2")].map(h => h.textContent)`);
  check("dos bloques: Angangueo y Familia Zepeda", titles.length === 2 && titles[0] === "Mineral de Angangueo" && titles[1].startsWith("Familia Zepeda"), JSON.stringify(titles));
  const caption = await evaluate(`document.querySelector(".family__media figcaption").textContent`);
  check("el pie aclara que la imagen es una recreación", caption === "Recreación con inteligencia artificial del Cine Palacio y su propietario", caption);
}

// ================= Servicios =================
async function servicesChecks() {
  await load(1440);
  await scrollThrough();
  const services = await evaluate(`[...document.querySelectorAll("main h2")].map(h => [h.textContent, !!h.querySelector("svg")])`);
  check("4 servicios con icono", JSON.stringify(services) === JSON.stringify(["Línea de crédito", "Plan de pagos", "Formas de pago", "Entrega a domicilio"].map((t) => [t, true])), JSON.stringify(services));
  const text = await evaluate(`document.querySelector("main").textContent.replace(/\\s+/g, " ")`);
  const facts = ["Nuestra tienda pide comprar un producto de contado o sistema de apartado para registrarlo en nuestra cartera de clientes", "Efectivo", "Transferencia bancaria", "Pago con tarjeta Solo Angangueo", "Meses sin intereses Consulta condiciones"];
  check("requisitos de crédito y formas de pago", facts.every((f) => text.includes(f)), facts.filter((f) => !text.includes(f)).join(" | "));
  const places = await evaluate(`[...document.querySelectorAll(".delivery__places li")].map(li => { const i = li.querySelector("img"); return [li.querySelector("p").textContent.trim(), i.complete && i.naturalWidth > 0 && i.alt.length > 0]; })`);
  check("zona de entrega: 3 municipios con foto", JSON.stringify(places) === JSON.stringify(["San José del Rincón Estado de México", "Ocampo Michoacán", "Angangueo Michoacán"].map((t) => [t, true])), JSON.stringify(places));
  const cta = await evaluate(`document.querySelector(".services__note .btn").href`);
  check("botón a WhatsApp", cta === "https://wa.me/527152535823", cta);
}

// ================= Contacto =================
// fetch se sustituye en la página: las pruebas nunca envían nada a FormSubmit
async function contactChecks() {
  await load(1440);
  const fields = await evaluate(`[...document.querySelectorAll(".field input, .field textarea")].map(f => [f.name, f.maxLength, f.required, f.labels.length])`);
  const expected = [["nombre", 38, true, 1], ["email", 60, true, 1], ["whatsapp", 12, false, 1], ["comentarios", 80, true, 1]];
  check("campos con límite, obligatorios y etiqueta", JSON.stringify(fields) === JSON.stringify(expected), JSON.stringify(fields));

  const target = await evaluate(`(() => { const f = document.querySelector("form"); return [f.action, f.method, f.dataset.ajax]; })()`);
  check("destino del formulario", target[0] === "https://formsubmit.co/boutiquezepeda@gmail.com" && target[1] === "post" && target[2] === "https://formsubmit.co/ajax/boutiquezepeda@gmail.com", JSON.stringify(target));

  await evaluate(`window.__calls = []; window.fetch = (url, opts) => { window.__calls.push({url, data: Object.fromEntries(opts.body)}); return window.__reply(); }; 0`);
  const reply = (body, status = 200) => evaluate(`window.__reply = () => Promise.resolve(new Response(${JSON.stringify(JSON.stringify(body))}, {status: ${status}})); 0`);
  const submit = async () => { await evaluate(`document.querySelector("form [type=submit]").click()`); await sleep(400); };
  const state = () => evaluate(`({calls: window.__calls.length, cls: document.querySelector(".contact-form__status").className, text: document.querySelector(".contact-form__status").textContent, link: document.querySelector(".contact-form__status a")?.href, nombre: document.getElementById("nombre").value, btn: document.querySelector("form [type=submit]").textContent, disabled: document.querySelector("form [type=submit]").disabled})`);

  await reply({ success: "true" });
  await submit();
  let s = await state();
  check("vacío no se envía", s.calls === 0 && s.text === "", JSON.stringify(s));

  await evaluate(`document.getElementById("nombre").value = "Prueba"; document.getElementById("email").value = "prueba@example.com"; document.getElementById("comentarios").value = "Hola"; 0`);
  const failures = [["rechazo del servicio", { success: "false", message: "x" }, 200], ["error 500", {}, 500]];
  for (const [name, body, status] of failures) {
    await reply(body, status);
    await submit();
    s = await state();
    check(`${name}: avisa, ofrece WhatsApp y conserva lo escrito`, s.cls.includes("is-error") && s.link === "https://wa.me/527152535823" && s.nombre === "Prueba" && s.btn === "Enviar" && !s.disabled, JSON.stringify(s));
  }
  await evaluate(`window.__reply = () => Promise.reject(new TypeError("sin red")); 0`);
  await submit();
  s = await state();
  check("sin red: avisa y conserva lo escrito", s.cls.includes("is-error") && s.nombre === "Prueba" && !s.disabled, JSON.stringify(s));

  await evaluate(`window.__reply = () => new Promise((r) => { window.__finish = () => r(new Response('{"success":"true"}')); }); 0`);
  await submit();
  s = await state();
  check("muestra \"Enviando…\" con el botón bloqueado", s.btn === "Enviando…" && s.disabled, JSON.stringify(s));
  await evaluate(`window.__finish()`);
  await sleep(300);
  s = await state();
  const last = await evaluate(`window.__calls.at(-1)`);
  check("éxito: confirma y limpia el formulario", s.cls.includes("is-ok") && s.nombre === "" && s.btn === "Enviar" && !s.disabled, JSON.stringify(s));
  check("envía los datos al endpoint", last.url === target[2] && last.data.nombre === "Prueba" && last.data.email === "prueba@example.com" && last.data.comentarios === "Hola" && last.data._honey === "", JSON.stringify(last));
}

// ================= Reyes (campaña) =================
async function reyesChecks() {
  await load(390, 844);
  const initial = await evaluate(`performance.getEntriesByType("resource").concat(performance.getEntriesByType("navigation")).reduce((n, r) => n + r.encodedBodySize, 0)`);
  check("primera carga menor a 1 MB en 390 px", initial > 0 && initial < 1048576, `${Math.round(initial / 1024)} KiB`);
  await scrollThrough();
  const cards = await evaluate(`[...document.querySelectorAll(".catalog-card")].map(c => { const i = c.querySelector("img"), a = c.querySelector(".btn"), u = new URL(a.href); return {name: c.querySelector("h3").textContent, img: i.complete && i.naturalWidth > 0 && i.alt.length > 0, base: u.origin + u.pathname, target: a.target, text: u.searchParams.get("text"), label: a.ariaLabel, sizes: c.querySelector(".product__sizes").textContent, price: c.querySelector(".product__price").textContent, ids: c.querySelector(".product__id").textContent.match(/\\d{7}/g)}; })`);
  check("12 productos con foto y alt", cards.length === 12 && cards.every((c) => c.img), JSON.stringify(cards.filter((c) => !c.img).map((c) => c.name)));
  check("cada botón abre WhatsApp con el ID y el precio de su tarjeta", cards.length > 0 && cards.every((c) => c.base === "https://wa.me/527152535823" && c.target === "_blank" && c.ids?.length && c.ids.every((i) => c.text.includes(i)) && c.text.includes(c.price)), JSON.stringify(cards.map((c) => c.text)));
  // Decisión del usuario: "Tallas: 3/4, 5/6, 7/8", nunca un rango ni "años", tampoco en el mensaje
  const sizes = cards.map((c) => c.sizes);
  check("tallas una por una, sin rangos", sizes.every((t) => t === "Una pieza" || /^Tallas: [\w/]+(, [\w/]+)+$/.test(t)) && !cards.some((c) => /\baños\b|[\dHG] a [\dXG]/.test(c.text + c.label)), sizes.join(" | "));
  const all = cards.flatMap((c) => c.ids ?? []);
  check("sin ID repetidos", new Set(all).size === all.length, all.join(" "));

  // El aviso depende de la fecha: se prueba con el reloj antes y después del cierre
  for (const [name, now, expected] of [["antes", "2027-01-03T11:59:00-06:00", "Pide antes del domingo 3 de enero"], ["después", "2027-01-03T12:00:00-06:00", "ya terminó"]]) {
    const stub = await send("Page.addScriptToEvaluateOnNewDocument", { source: `Date.now = () => ${Date.parse(now)}` });
    await load(390, 844);
    const text = await evaluate(`document.querySelector(".deadline").textContent`);
    check(`aviso de plazo ${name} del cierre`, text.includes(expected), text);
    await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: stub.result.identifier });
  }
}

// ================= Comunes a todas las páginas =================
// label null: página de campaña, fuera del menú
async function commonChecks(label) {
  await load(1440);
  const fonts = await evaluate(`Promise.all(["400 16px Montserrat", "600 16px 'Cormorant Garamond'", "italic 500 16px 'Cormorant Garamond'", "16px 'Great Vibes'"].map(f => document.fonts.load(f).then(l => l.length === 1 && l[0].status === "loaded")))`);
  check("tipografías propias cargadas", fonts.every(Boolean), JSON.stringify(fonts));
  check("sin recursos de terceros", external.size === 0, [...external].join(", "));
  const active = await evaluate(`[...document.querySelectorAll(".site-nav__link[aria-current=page]")].map(a => a.textContent)`);
  check(label ? `enlace activo = ${label}` : "fuera del menú: sin enlace activo", label ? active.length === 1 && active[0] === label : active.length === 0, JSON.stringify(active));

  const footer = await evaluate(`document.querySelectorAll("footer").length`);
  check(label === "HOME" ? "con pie de página" : "sin pie de página", footer === (label === "HOME" ? 1 : 0), `footer=${footer}`);

  const social = await evaluate(`[...document.querySelectorAll(".social-rail a")].map(a => [a.getAttribute("aria-label"), a.href, a.target, a.rel])`);
  const expected = [
    ["WhatsApp", "https://wa.me/527152535823"],
    ["Facebook", "https://www.facebook.com/boutiquezepeda17"],
    ["Instagram", "https://www.instagram.com/boutiquezepeda17/"],
  ];
  check("enlaces de redes correctos", expected.every(([l, h], i) => social[i]?.[0] === l && social[i]?.[1] === h && social[i]?.[2] === "_blank" && social[i]?.[3] === "noopener"), JSON.stringify(social));

  const rail = await evaluate(`(() => { const r = document.querySelector(".social-rail").getBoundingClientRect(); return {right: Math.round(window.innerWidth - r.right), pos: getComputedStyle(document.querySelector(".social-rail")).position}; })()`);
  check("redes fijas pegadas al borde derecho", rail.right === 0 && rail.pos === "fixed", JSON.stringify(rail));

  await evaluate(`window.scrollTo({top: 300, behavior: "instant"})`);
  await sleep(500);
  const scrolled = await evaluate(`document.querySelector(".site-header").classList.contains("is-scrolled")`);
  check("encabezado compacto al hacer scroll", scrolled);

  // El encabezado fijo no debe entrar en bucle de compactar/expandir cerca del umbral
  await evaluate(`window.scrollTo({top: 30, behavior: "instant"})`);
  await sleep(600);
  const headerSamples = [];
  for (let i = 0; i < 10; i++) {
    headerSamples.push(await evaluate(`[Math.round(scrollY), document.querySelector(".site-header").classList.contains("is-scrolled")].join(":")`));
    await sleep(100);
  }
  const headerPos = await evaluate(`getComputedStyle(document.querySelector(".site-header")).position`);
  check("encabezado fijo y estable junto al umbral (sin temblor)", headerPos === "fixed" && new Set(headerSamples).size === 1 && headerSamples[0] === "30:true", `${headerPos} ${headerSamples.join(" ")}`);

  await load(390, 844);
  const small = await evaluate(`[...document.querySelectorAll(".btn, .contact-panel a, .site-footer__info a")].map(b => [b.textContent.trim(), Math.round(b.getBoundingClientRect().height), parseFloat(getComputedStyle(b).fontSize)]).filter(b => b[1] < 44 || b[2] < 14)`);
  check("botones y enlaces de contacto: 44 px de alto y 14 px de texto", small.length === 0, JSON.stringify(small));
  const tapArea = await evaluate(`[...document.querySelectorAll(".social-rail a")].every(a => { const r = a.getBoundingClientRect(), x = r.left + r.width / 2; return [r.top - 2, r.bottom + 2].every(y => document.elementFromPoint(x, y)?.closest("a") === a); })`);
  check("redes con área táctil de 44 px", tapArea);
  await load(390, 844);
  const before = await evaluate(`({vis: getComputedStyle(document.getElementById("menu-principal")).visibility, toggle: getComputedStyle(document.querySelector(".nav-toggle")).display})`);
  await evaluate(`document.querySelector(".nav-toggle").click()`);
  await sleep(700);
  const after = await evaluate(`({vis: getComputedStyle(document.getElementById("menu-principal")).visibility, exp: document.querySelector(".nav-toggle").getAttribute("aria-expanded"), links: [...document.querySelectorAll(".site-nav__link")].map(a => Math.round(a.getBoundingClientRect().height))})`);
  check("menú hamburguesa abre en 390 px", before.toggle === "block" && before.vis === "hidden" && after.vis === "visible" && after.exp === "true", JSON.stringify({ before, after }));
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await sleep(600);
  const closed = await evaluate(`document.querySelector(".nav-toggle").getAttribute("aria-expanded")`);
  check("Escape cierra el menú", closed === "false", closed);

  const overflow = await evaluate(`document.documentElement.scrollWidth - window.innerWidth`);
  check("sin desbordamiento horizontal en móvil", overflow <= 0, `overflow=${overflow}px`);
}

const suites = {
  "/": ["HOME", homeChecks],
  "/catalogos": ["Catálogos", catalogChecks],
  "/acerca": ["Acerca de nosotros", aboutChecks],
  "/servicios": ["Servicios", servicesChecks],
  "/contacto": ["Contacto", contactChecks],
  "/reyes": [null, reyesChecks],
};

for (url of pages) {
  errors.length = 0;
  failed.length = 0;
  const [label, pageChecks] = suites[new URL(url).pathname.replace(/(index)?\.html$/, "")] ?? suites["/"];
  await pageChecks();
  await commonChecks(label);
  check("sin errores de consola", errors.length === 0, errors.join("\n"));
  check("sin recursos con error (4xx/5xx)", failed.length === 0, failed.join("\n"));
}

ws.close();
chrome.kill();
await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch {}

for (const page of pages) {
  console.log(`\n== ${page}${reduced ? " (prefers-reduced-motion)" : ""}`);
  for (const r of results.filter((x) => x.url === page)) console.log(`${r.ok ? "OK  " : "FAIL"} ${r.name}${r.detail && (!r.ok || process.argv.includes("-v")) ? "\n       " + r.detail : ""}`);
}
process.exit(results.every((r) => r.ok) ? 0 : 1);
