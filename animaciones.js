/* Animaciones "la luz conduce". Todo cuelga de html.anim: con prefers-reduced-motion,
   o si algo falla, la página se ve y funciona sin este archivo. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;
  // sin su hoja de estilos las capas nuevas estorbarían: mejor dejar la página como estaba
  if (!getComputedStyle(document.documentElement).getPropertyValue("--velara-anim")) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const celular = matchMedia("(max-width: 860px)").matches;
  const INV = window.INVENTARIO || [];
  const raiz = document.documentElement;
  const lim = (v) => Math.min(1, Math.max(0, v));
  const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
  const SALIDA = "cubic-bezier(.16,.8,.24,1)";   // frena con peso, sin rebote
  const PESO = "cubic-bezier(.65,0,.25,1)";      // acelera y frena
  const seguro = (nombre, fn) => { try { fn(); } catch (e) { console.warn("Animación desactivada:", nombre, e); } };
  const crear = (tag, clase, padre) => { const e = document.createElement(tag); e.className = clase; e.setAttribute("aria-hidden", "true"); if (padre) padre.appendChild(e); return e; };
  const NS = "http://www.w3.org/2000/svg";
  // Capa SVG con el mismo encuadre que object-fit: cover, así las coordenadas son píxeles de la foto
  const capa = (clase, w, h, html, padre, antes) => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", `0 0 ${w} ${h}`);
    s.setAttribute("preserveAspectRatio", "xMidYMid slice");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("class", clase);
    s.innerHTML = html;
    padre.insertBefore(s, antes || null);
    return s;
  };
  const alVer = (el, fn, umbral = 0.35) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold: umbral });
    io.observe(el);
  };
  // Un solo ciclo que corre mientras alguna animación ligada al scroll no haya terminado de asentarse
  const tareas = [];
  let corriendo = false;
  const ciclo = () => {
    let sigue = false;
    for (const t of tareas) { try { sigue = t() || sigue; } catch (e) { console.warn(e); } }
    corriendo = sigue;
    if (sigue) requestAnimationFrame(ciclo);
  };
  const despertar = () => { if (!corriendo) { corriendo = true; requestAnimationFrame(ciclo); } };
  addEventListener("scroll", despertar, { passive: true });
  addEventListener("resize", despertar);

  raiz.classList.add("anim");

  /* ── Hilo de luz entre secciones ─────────────────────────────── */
  seguro("hilos", () => {
    $$("main > .secao:not(#presentacion)").forEach((s) => { const h = crear("i", "hilo", s); alVer(h, () => h.classList.add("pasa"), 0.9); });
    $$(".revelar").forEach((el) => el.addEventListener("transitionend", (e) => { if (e.target === el && el.classList.contains("visto")) el.classList.add("revelado"); }));
  });

  /* ── 1. Portada: acercamiento al faro y luz ──────────────────── */
  seguro("portada", () => {
    const cine = $(".cine"), lienzo = $(".cine-canvas"), palco = $(".cine-palco");
    if (!cine || !lienzo) return;
    cine.style.setProperty("--altura", celular ? "500vh" : "560vh");
    const faroDom = crear("i", "faro-portada", palco);
    const velo = crear("div", "luz-portada", document.body);
    const FARO = [0.241, 0.491], W = 1920, H = 1080; // faro en el último cuadro del video
    const fraccion = () => Math.min(0.95, (innerHeight * 3.4) / Math.max(1, cine.offsetHeight - innerHeight));
    let veloAct = 0, q = 0, yAnt = scrollY;
    tareas.push(() => {
      const r = cine.getBoundingClientRect();
      const bruto = lim(-r.top / Math.max(1, cine.offsetHeight - innerHeight));
      const f = fraccion();
      const meta = lim((bruto - f) / (1 - f));
      q += (meta - q) * 0.14;
      if (Math.abs(meta - q) < 0.001) q = meta;
      const salto = Math.abs(scrollY - yAnt) > innerHeight * 0.45; // al saltar desde el menú no hay destello
      yAnt = scrollY;

      const cw = lienzo.clientWidth, ch = lienzo.clientHeight;
      const esc = Math.max(cw / W, ch / H);
      const fx = (cw - W * esc) / 2 + FARO[0] * W * esc, fy = (ch - H * esc) / 2 + FARO[1] * H * esc;
      const z = suave(q), k = 1 + 2.4 * z;
      const dx = (cw / 2 - fx) * z, dy = (ch / 2 - fy) * z;
      lienzo.style.transformOrigin = `${fx}px ${fy}px`;
      lienzo.style.transform = q ? `translate3d(${dx}px,${dy}px,0) scale(${k.toFixed(3)})` : "";
      faroDom.style.transform = `translate3d(${fx + dx}px,${fy + dy}px,0) translate(-50%,-50%) scale(${(0.35 + 1.3 * suave((q - 0.2) / 0.8)).toFixed(3)})`;
      faroDom.style.opacity = suave((q - 0.2) / 0.4).toFixed(3);
      cine.classList.toggle("fase-luz", bruto > f + 0.01);

      // La luz sube al final del acercamiento y se disipa mientras llega la sección siguiente
      const b = r.bottom / innerHeight;
      let v = bruto < 1 ? 0.94 * suave((q - 0.45) / 0.55) : 0.94 * suave((b - 0.2) / 0.8);
      if (salto || document.body.classList.contains("ficha-abierta")) v = 0;
      veloAct += (v - veloAct) * 0.12;
      if (Math.abs(v - veloAct) < 0.004) veloAct = v;
      velo.style.opacity = veloAct.toFixed(3);
      velo.style.visibility = veloAct ? "visible" : "hidden";
      return q !== meta || veloAct !== v;
    });
    // app.js pregunta qué parte del video toca: el video termina antes para dejar sitio al faro
    window.VelaraCine = (bruto) => Math.min(1, bruto / fraccion());
  });

  /* ── 2. El lujo: la línea de luz y sus tres paradas ──────────── */
  seguro("detalle", () => {
    const sec = $("#presentacion"), arte = sec && $(".arte", sec);
    if (!arte) return;
    const pasos = $$(".passos li", sec);
    const s = capa("arte-capa arte--direita detalle", 2400, 1350, `
      <path class="trazo" pathLength="1" d="M886 929 Q780 925 732 890 Q712 850 716 783 L709 700 Q730 668 767 652 Q830 618 999 577 Q1140 560 1284 557 Q1400 480 1545 418 Q1620 390 1771 383 Q1900 383 1984 394 Q2100 410 2151 424 L2281 454 L2234 470 Q2330 505 2400 542"/>
      <circle class="parada p1" cx="844" cy="668" r="46"/>
      <circle class="aro p2" cx="1085" cy="866" r="134" pathLength="1"/>
      <path class="aro p3" pathLength="1" d="M1300 562 Q1600 552 1806 551 Q1990 545 2150 528"/>`, sec, arte.nextSibling);
    const trazo = $(".trazo", s), marcas = [".p1", ".p2", ".p3"].map((c) => $(c, s));
    let p = 0;
    tareas.push(() => {
      const top = sec.getBoundingClientRect().top;
      const meta = lim((innerHeight * 0.75 - top) / (innerHeight * (celular ? 0.75 : 0.95)));
      p += (meta - p) * 0.1;
      if (Math.abs(meta - p) < 0.002) p = meta;
      trazo.style.strokeDashoffset = (1 - p).toFixed(4);
      trazo.style.opacity = p > 0.005 ? 1 : 0;
      [0.2, 0.52, 0.84].forEach((en, i) => {
        marcas[i].classList.toggle("encendida", p >= en);
        pasos[i] && pasos[i].classList.toggle("iluminado", p >= en);
      });
      s.style.transform = arte.style.transform;
      return p !== meta;
    });
  });

  /* ── 3. Inventario ───────────────────────────────────────────── */
  const vitrina = $("#vitrina");
  const vigia = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("fuera", !e.isIntersecting)));
  const vigilar = () => $$(".carro", vitrina).forEach((c) => {
    const lienzo = $(".lienzo", c);
    if (lienzo && !$(".piso", c)) crear("i", "piso", lienzo);
    vigia.observe(c);
  });
  seguro("tarjetas", vigilar);

  const idDe = (c) => { const b = $("[data-abrir]", c); return b && b.dataset.abrir; };
  const repintar = (cont, aplicar) => {
    const antes = new Map($$(".carro", cont).map((c) => [idDe(c), { el: c, r: c.getBoundingClientRect(), on: c.classList.contains("on") }]));
    const base = cont.getBoundingClientRect();
    $$(".sale", cont).forEach((g) => g.remove());
    aplicar();
    const quedan = new Set();
    $$(".carro", cont).forEach((c, i) => {
      const id = idDe(c), a = antes.get(id);
      quedan.add(id);
      if (a) {
        if (a.on) c.classList.add("on", "ya");
        const r = c.getBoundingClientRect();
        const dx = a.r.left - r.left, dy = a.r.top - r.top;
        if (dx || dy) c.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }], { duration: celular ? 420 : 620, easing: PESO });
      } else {
        c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: i * 50, easing: "ease-out", fill: "backwards" });
      }
    });
    // Los que no coinciden apagan sus faros y salen (copias que no reciben clics)
    antes.forEach((a, id) => {
      if (quedan.has(id)) return;
      const g = a.el;
      g.classList.add("sale");
      g.classList.remove("on");
      g.setAttribute("aria-hidden", "true");
      g.inert = true;
      Object.assign(g.style, { left: `${a.r.left - base.left}px`, top: `${a.r.top - base.top}px`, width: `${a.r.width}px`, height: `${a.r.height}px` });
      cont.prepend(g);
      g.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0.55, translate: "0 0", offset: 0.4 }, { opacity: 0, translate: "-40px 0" }],
        { duration: celular ? 320 : 420, easing: "ease-in", fill: "forwards" }).onfinish = () => g.remove();
    });
    vigilar();
  };

  /* Ficha: se expande desde la tarjeta, prende faros, pasan dos haces y llegan los datos */
  const ficha = $("#ficha"), caja = $(".ficha-caja"), visor = $("#ficha-visor"), lienzoVisor = $("#visor-lienzo");
  const recorte = (tarjeta) => {
    const a = tarjeta.getBoundingClientRect(), b = caja.getBoundingClientRect();
    if (a.bottom < 0 || a.top > innerHeight) return null;
    const t = Math.min(b.height * 0.45, Math.max(0, a.top - b.top)), l = Math.min(b.width * 0.7, Math.max(0, a.left - b.left));
    const ab = Math.min(b.height * 0.45, Math.max(0, b.bottom - a.bottom)), d = Math.min(b.width * 0.7, Math.max(0, b.right - a.right));
    return `inset(${t}px ${d}px ${ab}px ${l}px round 4px)`;
  };
  const tarjetaDe = (id) => { const b = vitrina && $(`.carro:not(.sale) [data-abrir="${id}"]`, vitrina); return b && b.closest(".carro"); };
  let relojDatos = 0;
  const secuencia = (espera) => {
    clearTimeout(relojDatos);
    ficha.classList.remove("secuencia", "secuencia-corta");
    void ficha.offsetWidth;
    ficha.classList.add(espera ? "secuencia-corta" : "secuencia");
    relojDatos = setTimeout(() => ficha.classList.remove("secuencia", "secuencia-corta"), 2600);
  };
  const acabarYa = () => ficha.classList.remove("secuencia", "secuencia-corta");
  seguro("ficha", () => {
    if (!ficha) return;
    crear("i", "haz haz-1", lienzoVisor); crear("i", "haz haz-2", lienzoVisor);
    ficha.addEventListener("pointerdown", acabarYa);
    ficha.addEventListener("keydown", acabarYa);
  });
  const abrir = (id) => {
    caja.scrollTop = 0;
    const t = tarjetaDe(id), de = t && recorte(t);
    if (de) caja.animate([{ clipPath: de }, { clipPath: "inset(0px 0px 0px 0px round 4px)" }], { duration: celular ? 420 : 640, easing: PESO });
    secuencia(false);
  };
  const cerrar = (id, sinRegreso) => {
    acabarYa();
    const t = tarjetaDe(id), a = t && !sinRegreso && recorte(t);
    if (!a) return;
    const copia = ficha.cloneNode(true);
    copia.classList.add("abierta", "ficha-copia");
    copia.removeAttribute("role");
    $$("[id]", copia).forEach((e) => e.removeAttribute("id"));
    copia.removeAttribute("id");
    copia.inert = true;
    document.body.appendChild(copia);
    const c = $(".ficha-caja", copia);
    c.scrollTop = caja.scrollTop;
    const ms = celular ? 340 : 480;
    c.animate([{ clipPath: "inset(0px 0px 0px 0px round 4px)", opacity: 1 }, { clipPath: a, opacity: 0.15 }], { duration: ms, easing: PESO, fill: "forwards" });
    copia.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in", fill: "forwards" }).onfinish = () => copia.remove();
    setTimeout(() => copia.remove(), ms + 400);
  };
  /* Flechas: el actual sale de lado con su estela; el siguiente entra y frena */
  let relojEspera = 0;
  const salir = (dir) => {
    if (!dir || !lienzoVisor) return;
    $$(".fantasma, .estela", visor).forEach((e) => e.remove());
    const g = lienzoVisor.cloneNode(true);
    g.removeAttribute("id");
    $$("[id]", g).forEach((e) => e.removeAttribute("id"));
    $$(".haz", g).forEach((e) => e.remove());
    g.classList.add("fantasma");
    g.classList.remove("esperando");
    visor.appendChild(g);
    const ms = celular ? 300 : 420;
    g.animate([{ translate: "0% 0", opacity: 1 }, { translate: `${-70 * dir}% 0`, opacity: 0 }], { duration: ms, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }).onfinish = () => g.remove();
    const e = crear("i", "estela", visor);
    e.style.scale = `${dir} 1`;
    e.animate([{ translate: `${55 * dir}% 0`, opacity: 0 }, { opacity: 0.8, offset: 0.35 }, { translate: `${-75 * dir}% 0`, opacity: 0 }], { duration: ms + 250, easing: SALIDA, fill: "forwards" }).onfinish = () => e.remove();
    lienzoVisor.classList.add("esperando");
    clearTimeout(relojEspera);
    relojEspera = setTimeout(() => lienzoVisor.classList.remove("esperando"), 1500);
  };
  const entrar = (dir) => {
    if (!dir) return;
    clearTimeout(relojEspera);
    lienzoVisor.classList.remove("esperando");
    lienzoVisor.animate([{ translate: `${60 * dir}% 0`, opacity: 0 }, { opacity: 1, offset: 0.4 }, { translate: "0% 0", opacity: 1 }],
      { duration: celular ? 480 : 720, easing: SALIDA });
    secuencia(true);
  };
  window.VelaraAnim = { repintar, abrir, cerrar, salir, entrar };

  /* ── 4. Más que conducir ─────────────────────────────────────── */
  seguro("conducir", () => {
    const sec = $("#estilo"), arte = sec && $(".arte", sec), grade = sec && $(".secao-grade", sec);
    if (!arte || !grade || grade.offsetHeight > innerHeight * 0.9) return; // si no cabe, no se fija
    const palco = document.createElement("div");
    palco.className = "estilo-palco";
    sec.insertBefore(palco, arte);
    palco.append(arte, grade);
    sec.classList.add("fijada");
    const RUEDAS = [[662, 681], [1262, 681]], R = 60;
    const s = capa("arte-capa arte--esquerda conducir", 2400, 1350, `
      <defs>
        ${RUEDAS.map(([x, y], i) => `<clipPath id="rin${i}"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath>`).join("")}
        <linearGradient id="raya"><stop offset="0" stop-color="#dbe9ff" stop-opacity="0"/><stop offset=".5" stop-color="#dbe9ff"/><stop offset="1" stop-color="#dbe9ff" stop-opacity="0"/></linearGradient>
        <radialGradient id="foco"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#cfe2ff" stop-opacity=".7"/><stop offset="1" stop-color="#a8beE6" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="ciudad">${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${i * 190}" cy="${330 + (i * 97) % 170}" rx="${14 + (i * 7) % 22}" ry="${5 + (i * 5) % 9}" fill="url(#foco)" opacity="${0.35 + ((i * 3) % 5) / 10}"/>`).join("")}</g>
      <g class="suelo">${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 180}" y="${775 + (i * 53) % 130}" width="${110 + (i * 31) % 120}" height="3" fill="url(#raya)" opacity="${0.3 + ((i * 7) % 6) / 14}"/>`).join("")}</g>
      <rect class="reflejo" x="-500" y="420" width="260" height="300" fill="url(#raya)" opacity=".14" transform="skewX(-18)"/>
      ${RUEDAS.map(([x, y], i) => `<g clip-path="url(#rin${i})"><image class="rueda" href="assets/img/estilo.webp" width="2400" height="1350" style="transform-origin:${x}px ${y}px"/></g>`).join("")}
      <circle class="faro" cx="1364" cy="579" r="50" fill="url(#foco)"/>
      <circle class="faro cola" cx="531" cy="540" r="34" fill="url(#foco)"/>
      <rect class="estela-v" x="1364" y="570" width="1036" height="4" fill="url(#raya)"/>`, palco, arte.nextSibling);
    const ruedas = $$(".rueda", s), ciudad = $(".ciudad", s), suelo = $(".suelo", s), reflejo = $(".reflejo", s),
      faros = $$(".faro", s), estela = $(".estela-v", s), cita = $(".cita", sec);
    let d = 0, ang = 0, visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; despertar(); }).observe(sec);
    tareas.push(() => {
      if (!visible) return false;
      const r = sec.getBoundingClientRect();
      const recorrido = Math.max(1, sec.offsetHeight - innerHeight);
      const p = lim(-r.top / recorrido);
      const meta = p * (celular ? 1500 : 2800);
      const paso = (meta - d) * 0.075; // inercia: acelera y frena con peso; al subir, va en reversa
      d += paso;
      if (Math.abs(meta - d) < 0.4) d = meta;
      // el giro por cuadro se limita para que los rines nunca parezcan parpadear
      ang += Math.max(-11, Math.min(11, paso * 0.75));
      const v = lim(Math.abs(paso) / 14);
      ruedas.forEach((e) => (e.style.transform = `rotate(${ang.toFixed(2)}deg)`));
      const envolver = (x, n) => ((x % n) + n) % n;
      ciudad.setAttribute("transform", `translate(${envolver(-d * 0.55, 190 * 1) - 190} 0)`);
      suelo.setAttribute("transform", `translate(${envolver(-d * 1.4, 180) - 180} 0)`);
      reflejo.setAttribute("x", (envolver(-d * 1.1, 3200) - 400).toFixed(1));
      const encendido = suave((innerHeight * 0.45 - r.top) / (innerHeight * 0.45));
      faros.forEach((f) => (f.style.opacity = (encendido * (f.classList.contains("cola") ? 0.45 : 0.9)).toFixed(3)));
      ciudad.style.opacity = (encendido * (0.35 + 0.65 * v)).toFixed(3);
      suelo.style.opacity = (encendido * (0.25 + 0.75 * v)).toFixed(3);
      reflejo.style.opacity = (0.16 * v).toFixed(3);
      estela.style.opacity = (0.8 * suave((p - 0.6) / 0.25)).toFixed(3);
      cita && cita.classList.toggle("llega", p > 0.7);
      s.style.transform = arte.style.transform;
      return d !== meta;
    });
  });

  /* ── 5. Una alternativa moderna ──────────────────────────────── */
  seguro("alternativa", () => {
    const sec = $("#nosotros"), arte = sec && $(".arte", sec), lista = sec && $(".valores", sec);
    if (!arte || !lista) return;
    const s = capa("arte-capa arte--direita alternativa", 2400, 1350, `
      <defs>
        <clipPath id="carroceria"><path d="M975 949 L809 884 L764 718 L844 649 L1046 581 L1331 561 L1557 427 Q1688 385 1806 385 L2044 403 L2210 438 L2400 545 L2400 955 L2163 931 L2079 919 L1331 931 Z"/></clipPath>
        <linearGradient id="brillo"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#dbe9ff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      </defs>
      <g clip-path="url(#carroceria)"><rect class="pasada" x="300" y="300" width="380" height="750" fill="url(#brillo)"/></g>`, sec, arte.nextSibling);
    const items = $$("li", lista);
    items.forEach((li, i) => li.style.setProperty("--i", i));
    lista.classList.add("por-encender");
    alVer(lista, () => { s.style.transform = arte.style.transform; s.classList.add("pasa"); lista.classList.add("encendiendo"); }, 0.6);
  });

  /* ── 6. Servicios: un haz baja por la lista ──────────────────── */
  seguro("servicios", () => {
    const lista = $(".servicos");
    if (!lista) return;
    const items = $$("article", lista);
    let ant = -1;
    tareas.push(() => {
      const r = lista.getBoundingClientRect();
      const p = (innerHeight * 0.72 - r.top) / (r.height + innerHeight * 0.18);
      const i = p < 0 || r.bottom < 0 ? -1 : Math.min(items.length - 1, Math.floor(p * items.length));
      if (i !== ant) { items.forEach((a, k) => a.classList.toggle("activo", k === i)); ant = i; }
      return false;
    });
  });

  /* ── 7. Contacto ─────────────────────────────────────────────── */
  seguro("contacto", () => {
    const sec = $("#contacto"), arte = sec && $(".arte", sec), sel = $("#f-veh"), form = $(".form");
    if (!arte || !sel || !form) return;
    const foco = (id) => `<radialGradient id="${id}"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#cfe2ff" stop-opacity=".65"/><stop offset="1" stop-color="#a8bee6" stop-opacity="0"/></radialGradient>`;
    // destello sobre el fondo original
    const fondo = capa("arte-capa arte--fundo destello-fondo", 2400, 1350, `<defs>${foco("fc0")}</defs><circle cx="620" cy="630" r="190" fill="url(#fc0)"/>`, sec, arte.nextSibling);
    let actual = null, n = 0;
    const poner = () => {
      const c = INV.find((x) => `${x.marca} ${x.modelo} ${x.anio}` === sel.value);
      const viejo = actual;
      actual = null;
      if (viejo) { viejo.classList.remove("entra"); setTimeout(() => viejo.remove(), 900); }
      sec.classList.toggle("con-auto", !!c);
      if (!c) return;
      const id = `fc${++n}`;
      const s = capa("arte-capa auto-fondo", 2400, 1340, `<defs>${foco(id)}</defs><image href="${c.foto}" width="2400" height="1340"/>
        ${(c.luces || []).map(([x, y, t = 1]) => `<circle class="faro" cx="${x * 2400}" cy="${y * 1340}" r="${105 * t}" fill="url(#${id})"/>`).join("")}`, sec, fondo);
      actual = s;
      if (innerWidth <= 960) s.style.top = `${Math.max(0, sel.getBoundingClientRect().top - sec.getBoundingClientRect().top - innerWidth * 0.42)}px`;
      requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add("entra")));
    };
    sel.addEventListener("change", poner);
    form.addEventListener("reset", () => setTimeout(poner, 2600));
    document.addEventListener("velara:enviado", () => {
      const s = actual || fondo;
      s.classList.remove("destella");
      void s.getBoundingClientRect();
      s.classList.add("destella");
    });
  });

  addEventListener("load", despertar);
  despertar();
})();
