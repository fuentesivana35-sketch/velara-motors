/* Catálogo interactivo, ficha individual, menú móvil, contadores y enlaces de contacto. */
(() => {
  const S = window.SITE || {};
  const INV = window.INVENTARIO || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Las animaciones son opcionales: si fallan, todo sigue como antes
  const fx = (n, ...a) => { try { const f = window.VelaraAnim && window.VelaraAnim[n]; if (f) { f(...a); return true; } } catch (e) { console.warn(e); } return false; };
  const money = (n) => "$" + n.toLocaleString("en-US");
  const km = (n) => n.toLocaleString("en-US") + " km";
  const nombre = (c) => `${c.marca} ${c.modelo}`;
  const numWa = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
  const wa = (txt) => `https://wa.me/${numWa}?text=${encodeURIComponent(txt)}`;
  const waCarro = (c) => wa(`Hola, me interesa el ${nombre(c)} ${c.anio} (${money(c.precio)} MXN) que vi en el sitio de VELARA MOTORS. ¿Me pueden dar más información?`);

  /* ── Enlaces de contacto ───────────────────────────────────────── */
  const lote = S.lote || {};
  const lw = $(".js-whats"); if (lw) lw.href = wa((S.whatsapp && S.whatsapp.mensagem) || "");
  const lt = $(".js-tel"); if (lt && lote.telefone) { lt.textContent = lote.telefone; lt.href = "tel:" + lote.telefone.replace(/[^\d+]/g, ""); }
  const lm = $(".js-mapa"); if (lm && lote.endereco) { lm.textContent = lote.endereco; }

  /* ── Menú móvil ────────────────────────────────────────────────── */
  const btn = $(".menu-btn"), menu = $("#menu"), topo = $(".topo");
  if (btn && menu) {
    const set = (on) => { btn.querySelector("em").textContent = on ? "Cerrar" : "Menú"; menu.classList.toggle("aberto", on); topo.classList.toggle("menu-aberto", on); btn.setAttribute("aria-expanded", String(on)); document.body.style.overflow = on ? "hidden" : ""; };
    btn.addEventListener("click", () => set(!menu.classList.contains("aberto")));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }

  /* ── Contadores (derivados del inventario real) ────────────────── */
  const cuentas = $$("[data-conta]");
  if (cuentas.length >= 3) {
    cuentas[0].dataset.conta = INV.length;
    cuentas[1].dataset.conta = new Set(INV.map((c) => c.marca)).size;
    cuentas[2].dataset.conta = $$("#servicios article").length;
    const ioC = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      ioC.unobserve(e.target);
      const fin = +e.target.dataset.conta;
      if (reduzir) { e.target.textContent = fin; return; }
      let t0 = null;
      const paso = (t) => { if (t0 === null) t0 = t; const p = Math.min(1, Math.max(0, (t - t0) / 1400)); e.target.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
    }), { threshold: 0.6 });
    cuentas.forEach((c) => { c.textContent = "0"; ioC.observe(c); });
  }

  /* ── Filtros ───────────────────────────────────────────────────── */
  const vitrina = $("#vitrina");
  const filtros = $(".filtros");
  if (!vitrina || !filtros) return;
  const uniq = (k) => [...new Set(INV.map((c) => c[k]))];
  const llenar = (k, vals) => { const s = $(`[data-filtro="${k}"]`); vals.forEach((v) => s.add(new Option(v, v))); };
  llenar("marca", uniq("marca").sort());
  llenar("categoria", uniq("categoria").sort());
  llenar("anio", uniq("anio").sort((a, b) => b - a));
  llenar("transmision", uniq("transmision").sort());

  const selVeh = $("#f-veh");
  if (selVeh) INV.forEach((c) => selVeh.add(new Option(`${nombre(c)} ${c.anio}`, `${nombre(c)} ${c.anio}`)));

  const actual = () => {
    const v = Object.fromEntries($$("[data-filtro]").map((s) => [s.dataset.filtro, s.value]));
    return INV.filter((c) => {
      if (v.marca && c.marca !== v.marca) return false;
      if (v.categoria && c.categoria !== v.categoria) return false;
      if (v.anio && String(c.anio) !== v.anio) return false;
      if (v.transmision && c.transmision !== v.transmision) return false;
      if (v.precio) { const [a, b] = v.precio.split("-").map(Number); if (c.precio < a || c.precio > b) return false; }
      return true;
    });
  };

  const tarjeta = (c, i) => `
    <article class="carro" style="animation: entra .8s var(--ease) ${i * 0.07}s both">
      ${c.destacado ? '<span class="carro-etiqueta">Destacado</span>' : ""}
      <button class="carro-foto" type="button" data-abrir="${c.id}" aria-label="Ver ficha de ${nombre(c)}">
        <span class="lienzo">
          <img src="${c.foto}" alt="${nombre(c)} ${c.anio}" loading="lazy" decoding="async"/>
          ${(c.luces || []).map(([x, y, t = 1]) => `<i class="luz" style="left:${x * 100}%;top:${y * 100}%;--t:${t}"></i>`).join("")}
          <i class="barrido"></i>
        </span>
      </button>
      <div class="carro-cuerpo">
        <div>
          <span class="carro-marca">${c.marca}</span>
          <h3>${c.modelo}</h3>
        </div>
        <div class="carro-fila">
          <span class="carro-precio">${money(c.precio)} <small>MXN</small></span>
          <span class="carro-marca" style="color:var(--texto-suave)">${c.anio}</span>
        </div>
        <dl class="carro-datos">
          <div><dt>Kilometraje</dt><dd>${km(c.km)}</dd></div>
          <div><dt>Transmisión</dt><dd>${c.transmision}</dd></div>
          <div><dt>Combustible</dt><dd>${c.motor}</dd></div>
          <div><dt>Categoría</dt><dd>${c.categoria}</dd></div>
        </dl>
        <div class="carro-acciones">
          <button class="botao botao--fino" type="button" data-abrir="${c.id}">Conocer más</button>
          <a class="botao" href="${waCarro(c)}" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>
    </article>`;

  const aplicar = () => {
    const lista = actual();
    vitrina.innerHTML = lista.length ? lista.map(tarjeta).join("") : '<p class="vacio">Ningún vehículo coincide con esos filtros. Prueba con otros criterios.</p>';
    $("#resultados").textContent = `${lista.length} de ${INV.length} vehículos`;
    encenderAlVer();
  };
  const pintar = () => { if (!vitrina.children.length || !fx("repintar", vitrina, aplicar)) aplicar(); };
  const encenderAlVer = () => {
    const cs = $$(".carro:not(.sale)", vitrina);
    if (reduzir || !("IntersectionObserver" in window)) return cs.forEach((c) => c.classList.add("on"));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      setTimeout(() => e.target.classList.add("on"), 250 + (cs.indexOf(e.target) % 3) * 200);
    }), { threshold: 0.45 });
    cs.forEach((c) => io.observe(c));
  };
  filtros.addEventListener("change", pintar);
  filtros.addEventListener("reset", () => setTimeout(pintar));
  pintar();

  // Foto ausente: tarjeta sobria en lugar de imagen rota
  vitrina.addEventListener("error", (e) => {
    if (e.target.tagName !== "IMG") return;
    const p = e.target.parentElement; p.classList.add("sin-foto"); p.textContent = "Fotografía en preparación";
  }, true);

  /* ── Ficha individual ──────────────────────────────────────────── */
  const ficha = $("#ficha");
  /* Visor: cada ángulo es una fotografía distinta. Se arma un anillo de 8 posiciones (cada 45°):
     0 frente · 45 tres cuartos · 90 lateral · 135 trasera 3/4 · 180 trasera · y la otra mitad espejando 135/90/45.
     Archivos: <foto>.webp, -frente, -lateral, -trasera34, -trasera (con el frente del auto hacia la izquierda). */
  const norm = (a) => ((a % 360) + 360) % 360;
  const dif = (a, b) => ((((a - b) % 360) + 540) % 360) - 180; // diferencia con signo, camino corto
  const sufijo = (c, suf) => c.foto.replace(/\.webp$/, suf + ".webp");
  const NOMBRES = { 0: "Frente", 45: "3/4", 315: "3/4", 90: "Lateral", 180: "Trasera" };
  let idx = 0, previo = null, anillo = [], pos = 45, baseAz = 45, completo = false, anim = null, auto = false, intro = false;
  const visor = $("#ficha-visor"), imgA = $("#ficha-img"), imgB = $("#ficha-img2");
  const rango = $("#giro-rango"), btnAuto = $("#giro-auto"), btnLuces = $("#luces-btn"), contLuces = $("#ficha-luces");
  const existe = (src) => new Promise((ok) => { const t = new Image(); t.onload = () => ok(true); t.onerror = () => ok(false); t.src = src; });

  const anillos = {}; // cada auto se comprueba una sola vez, para cambiar rápido sin esperar
  const armarAnillo = async (c) => {
    if (anillos[c.id]) return anillos[c.id];
    const izq = c.mira !== "der";
    const base = [{ az: izq ? 45 : 315, src: c.foto, flip: false }, { az: izq ? 315 : 45, src: c.foto, flip: true }];
    const par = (az, suf) => [{ az, src: sufijo(c, suf), flip: false }, ...(az > 0 && az < 180 ? [{ az: 360 - az, src: sufijo(c, suf), flip: true }] : [])];
    const todos = [...base, ...par(0, "-frente"), ...par(90, "-lateral"), ...par(135, "-trasera34"), ...par(180, "-trasera")];
    const ok = await Promise.all(todos.map((v) => existe(v.src)));
    return (anillos[c.id] = todos.filter((_, k) => ok[k]).sort((a, b) => a.az - b.az));
  };

  const pintarVisor = () => {
    if (!anillo.length) return;
    let i = 0;
    for (let k = 0; k < anillo.length; k++) if (anillo[k].az <= pos) i = k;
    const A = anillo[i], B = anillo[(i + 1) % anillo.length];
    const tramo = norm(B.az - A.az) || 360;
    const lin = anillo.length === 1 ? 0 : Math.min(1, norm(pos - A.az) / tramo);
    const u = Math.min(1, Math.max(0, (lin - 0.4) / 0.2)), t = u * u * (3 - 2 * u); // ventana de fundido del 20%
    const poner = (im, v) => { if (im.dataset.k !== v.src + v.flip) { im.dataset.k = v.src + v.flip; im.src = v.src; } im.style.transform = v.flip ? "scaleX(-1)" : ""; };
    poner(imgA, A); poner(imgB, B);
    imgB.style.opacity = A === B ? 0 : t.toFixed(3);
    imgA.alt = `${nombre(INV[idx])} ${INV[idx].anio}`;
    // faros solo cuando se ve la foto base sin espejar
    contLuces.style.setProperty("--lz", Math.max(0, 1 - Math.abs(dif(pos, baseAz)) / 9).toFixed(2));
    if (!completo) rango.value = Math.round(norm(pos)); else rango.value = Math.round(norm(pos)) % 360;
    $$("#ficha-minis button").forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(dif(pos, +b.dataset.az)) < 8)));
  };
  const limitar = (p) => { // sin vistas traseras solo se gira de lado a lado por el frente (-90° a 90°)
    if (completo) return norm(p);
    const d = Math.max(-90, Math.min(90, dif(p, 0)));
    return norm(d);
  };
  const parar = () => { if (anim) cancelAnimationFrame(anim); anim = null; auto = false; intro = false; btnAuto.setAttribute("aria-pressed", "false"); };
  const girarA = (destino, ms = 1100, extra = 0) => {
    parar();
    const desde = pos, delta = extra || dif(destino, desde);
    if (reduzir || ms <= 0) { pos = limitar(desde + delta); return pintarVisor(); }
    const t0 = performance.now();
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pos = limitar(desde + delta * e); pintarVisor();
      anim = k < 1 ? requestAnimationFrame(paso) : null; if (k >= 1) intro = false;
    };
    anim = requestAnimationFrame(paso);
  };
  const autoGiro = () => {
    if (auto) return parar();
    parar(); auto = true; btnAuto.setAttribute("aria-pressed", "true");
    let ult = performance.now();
    const paso = (t) => { pos = norm(pos + (t - ult) * 0.024); ult = t; pintarVisor(); anim = auto ? requestAnimationFrame(paso) : null; };
    anim = requestAnimationFrame(paso);
  };
  btnAuto.addEventListener("click", autoGiro);
  rango.addEventListener("input", () => { parar(); pos = limitar(+rango.value); pintarVisor(); });
  // Arrastrar para girar
  let arr = null;
  visor.addEventListener("pointerdown", (e) => { if (anillo.length < 2) return; parar(); arr = { x: e.clientX, p: pos }; visor.setPointerCapture(e.pointerId); visor.classList.add("arrastrando"); });
  visor.addEventListener("pointermove", (e) => { if (!arr) return; pos = limitar(arr.p - (e.clientX - arr.x) * 0.45); pintarVisor(); });
  const suelta = () => { arr = null; visor.classList.remove("arrastrando"); };
  visor.addEventListener("pointerup", suelta); visor.addEventListener("pointercancel", suelta);

  // Encender: luces de showroom + faros + barrido plateado
  const luces = (on) => { visor.classList.toggle("encendido", on); visor.classList.toggle("apagado", !on); btnLuces.setAttribute("aria-pressed", String(on)); btnLuces.textContent = on ? "Apagar" : "Encender"; };
  btnLuces.addEventListener("click", () => luces(!visor.classList.contains("encendido")));

  let turno = 0;
  const rellenar = async (i, dir = 0) => {
    const mioTurno = ++turno;
    fx("salir", dir);
    parar(); luces(false);
    idx = (i + INV.length) % INV.length;
    const c = INV[idx], mio = idx;
    $("#ficha-marca").textContent = c.marca;
    $("#ficha-titulo").textContent = c.modelo;
    $("#ficha-precio").textContent = `${money(c.precio)} MXN`;
    $("#ficha-desc").textContent = c.descripcion;
    $("#ficha-specs").innerHTML = [["Año", c.anio], ["Categoría", c.categoria], ["Motor", c.motor], ["Transmisión", c.transmision], ["Kilometraje", km(c.km)]]
      .map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("");
    $("#ficha-pos").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(INV.length).padStart(2, "0")}`;
    $(".js-ficha-whats").href = waCarro(c);
    contLuces.innerHTML = (c.luces || []).map(([x, y, t = 1]) => `<i class="luz" style="left:${x * 100}%;top:${y * 100}%;--t:${t}"></i>`).join("");
    const nuevo = await armarAnillo(c);
    if (mio !== idx || mioTurno !== turno) return; // el usuario ya cambió de vehículo
    anillo = nuevo;
    baseAz = c.mira === "der" ? 315 : 45;
    completo = anillo.some((v) => v.az > 112 && v.az < 248);
    pos = baseAz; imgA.dataset.k = imgB.dataset.k = "";
    // botones de ángulo: solo los que tienen foto propia (sin espejo)
    const rango360 = { 0: 0, 45: 1, 315: 1, 90: 2, 180: 3 };
    const propios = anillo.filter((v) => !v.flip && rango360[v.az] !== undefined).sort((a, b) => rango360[a.az] - rango360[b.az]);
    const minis = $("#ficha-minis");
    minis.innerHTML = propios.length > 1 ? propios.map((v) => `<button type="button" data-az="${v.az}" aria-pressed="false">${NOMBRES[v.az]}</button>`).join("") : "";
    minis.hidden = propios.length <= 1;
    rango.hidden = btnAuto.hidden = !completo;
    visor.classList.toggle("girable", anillo.length > 1);
    pintarVisor();
    fx("entrar", dir);
    // secuencia de entrada: se enciende y, si hay vistas traseras, da una vuelta completa
    setTimeout(() => { if (mio !== idx || mioTurno !== turno || !ficha.classList.contains("abierta")) return; luces(true);
      if (completo && !reduzir) setTimeout(() => { if (mio === idx && !arr && !anim) { intro = true; girarA(0, 5200, 360); } }, 1300); }, 550);
  };
  const abrir = (id) => {
    previo = document.activeElement;
    rellenar(Math.max(0, INV.findIndex((c) => c.id === id)));
    ficha.classList.add("abierta"); ficha.setAttribute("aria-hidden", "false");
    document.body.classList.add("ficha-abierta");
    fx("abrir", id);
    $(".ficha-cerrar").focus();
  };
  const cerrar = (sinRegreso) => {
    fx("cerrar", INV[idx].id, sinRegreso);
    parar(); ficha.classList.remove("abierta"); ficha.setAttribute("aria-hidden", "true");
    document.body.classList.remove("ficha-abierta");
    if (previo) previo.focus();
  };
  vitrina.addEventListener("click", (e) => { const b = e.target.closest("[data-abrir]"); if (b) abrir(b.dataset.abrir); });
  ficha.addEventListener("click", (e) => {
    if (e.target.closest("[data-cerrar]")) return cerrar();
    const m = e.target.closest("[data-az]"); if (m) girarA(+m.dataset.az);
  });
  $("#ficha-prev").addEventListener("click", () => rellenar(idx - 1, -1));
  $("#ficha-next").addEventListener("click", () => rellenar(idx + 1, 1));
  $(".js-ficha-form").addEventListener("click", () => {
    const c = INV[idx];
    if (selVeh) { selVeh.value = `${nombre(c)} ${c.anio}`; selVeh.dispatchEvent(new Event("change")); }
    cerrar(true);
  });
  addEventListener("keydown", (e) => {
    if (!ficha.classList.contains("abierta")) return;
    if (e.key === "Escape") cerrar();
    if (e.key === "ArrowRight") rellenar(idx + 1, 1);
    if (e.key === "ArrowLeft") rellenar(idx - 1, -1);
    if (e.key === "Tab") { // el foco se queda dentro de la ficha
      const f = $$("button, a[href]", ficha).filter((x) => x.offsetParent !== null);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();
