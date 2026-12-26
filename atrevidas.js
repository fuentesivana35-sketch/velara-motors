/* Capa de intensidad: estelas, túnel de luz, haces de faros y ciudad nocturna.
   Solo actúa si animaciones.js está activo (html.anim). Para quitarla: borrar sus dos líneas en index.html. */
(() => {
  const raiz = document.documentElement;
  if (!raiz.classList.contains("anim") || !getComputedStyle(raiz).getPropertyValue("--velara-atrevida")) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const celular = matchMedia("(max-width: 860px)").matches;
  const INV = window.INVENTARIO || [];
  const lim = (v) => Math.min(1, Math.max(0, v));
  const seguro = (n, f) => { try { f(); } catch (e) { console.warn("Efecto desactivado:", n, e); } };
  const crear = (tag, clase, padre, antes) => { const e = document.createElement(tag); e.className = clase; e.setAttribute("aria-hidden", "true"); padre.insertBefore(e, antes || null); return e; };
  const AZUL = "150,195,255", BLANCO = "240,247,255", ROJO = "255,70,90";
  // azar repetible: el dibujo es igual en cada visita y no salta entre cuadros
  const azar = (semilla) => () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const medir = (c) => { const w = c.clientWidth, h = c.clientHeight; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return [w, h]; };
  const trazo = (g, x0, y0, x1, y1, color, alfa, grosor) => {
    const d = g.createLinearGradient(x0, y0, x1, y1);
    d.addColorStop(0, `rgba(${color},0)`); d.addColorStop(1, `rgba(${color},${alfa})`);
    g.strokeStyle = d; g.lineCap = "round";
    g.lineWidth = grosor * 4; g.globalAlpha = 0.18; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); // halo
    g.lineWidth = grosor; g.globalAlpha = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  };

  /* ── Estelas de larga exposición al entrar en cada sección (detrás del contenido) ── */
  seguro("estelas", () => {
    ["presentacion", "inventario", "nosotros", "servicios", "contacto"].forEach((id, n) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      const c = crear("canvas", "estelas", sec, sec.firstChild);
      const r = azar(97 + n * 131), sentido = n % 2 ? -1 : 1;
      const lineas = Array.from({ length: celular ? 9 : 16 }, (_, i) => ({
        y: 0.08 + r() * 0.84, curva: (r() - 0.5) * 0.5, retardo: r() * 0.35, cola: 0.35 + r() * 0.4,
        color: i % 5 === 0 ? ROJO : i % 2 ? AZUL : BLANCO, grosor: 1 + r() * 2.4,
      }));
      const pintar = () => {
        const [w, h] = medir(c), g = c.getContext("2d"), t0 = performance.now();
        const punto = (l, u) => [sentido > 0 ? u * w : w - u * w, h * (l.y + l.curva * (u - 0.5) * (u - 0.5) * 2 - l.curva * 0.2)];
        const cuadro = (t) => {
          const p = (t - t0) / 2400;
          g.clearRect(0, 0, w, h);
          g.globalCompositeOperation = "lighter";
          for (const l of lineas) {
            const k = lim((p - l.retardo * 0.5) / 0.75), e = 1 - Math.pow(1 - k, 3);
            if (k <= 0 || k >= 1) continue;
            const cabeza = e * (1 + l.cola), inicio = cabeza - l.cola;
            for (let s = 0; s < 14; s++) {
              const a = inicio + (l.cola * s) / 14, b = inicio + (l.cola * (s + 1)) / 14;
              const [x0, y0] = punto(l, a), [x1, y1] = punto(l, b);
              trazo(g, x0, y0, x1, y1, l.color, (((s + 1) / 14) * 0.85 * Math.sin(Math.PI * k)).toFixed(3), l.grosor);
            }
          }
          if (p < 1.2) requestAnimationFrame(cuadro); else g.clearRect(0, 0, w, h);
        };
        requestAnimationFrame(cuadro);
      };
      new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); pintar(); } }, { rootMargin: "0px 0px -35% 0px" }).observe(c);
    });
  });

  /* ── Portada: túnel de luz que nace en el faro ── */
  seguro("tunel", () => {
    const palco = $(".cine-palco"), faro = $(".faro-portada"), cine = $(".cine");
    if (!palco || !faro) return;
    const c = crear("canvas", "tunel", palco);
    const r = azar(7);
    const rayos = Array.from({ length: celular ? 70 : 150 }, () => ({ a: r() * Math.PI * 2, d: r(), l: 0.4 + r(), g: 0.6 + r() * 2.2, color: r() > 0.85 ? ROJO : r() > 0.4 ? AZUL : BLANCO }));
    let pendiente = false;
    const pintar = () => {
      pendiente = false;
      const q = +faro.style.opacity || 0;
      const [w, h] = medir(c), g = c.getContext("2d");
      g.clearRect(0, 0, w, h);
      if (cine.getBoundingClientRect().bottom < 0) return;
      seguir();
      if (!q) return;
      const f = faro.getBoundingClientRect(), p = palco.getBoundingClientRect();
      const fx = f.left + f.width / 2 - p.left, fy = f.top + f.height / 2 - p.top, R = Math.hypot(w, h);
      g.globalCompositeOperation = "lighter";
      const avance = scrollY / 700; // los rayos avanzan y retroceden con el scroll
      for (const y of rayos) {
        const d = (y.d + avance) % 1, desde = 30 + d * d * R, largo = y.l * q * 260 * (0.3 + d);
        const cs = Math.cos(y.a), sn = Math.sin(y.a);
        trazo(g, fx + cs * desde, fy + sn * desde, fx + cs * (desde + largo), fy + sn * (desde + largo), y.color, (q * Math.sin(Math.PI * d)).toFixed(3), y.g);
      }
    };
    let quieto = 0, yAnt = -1;
    const seguir = () => { quieto = scrollY === yAnt ? quieto + 1 : 0; yAnt = scrollY; if (quieto < 60 && !pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
    addEventListener("scroll", () => { quieto = 0; if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  });

  /* ── Más que conducir: ciudad nocturna y estelas a toda velocidad ── */
  seguro("ciudad", () => {
    const palco = $(".estilo-palco"), sec = $("#estilo");
    if (!palco) return;
    const c = crear("canvas", "ciudad-viva", palco);
    const r = azar(23);
    const edificios = (n, alto) => Array.from({ length: n }, (_, i) => ({ x: i / n, w: 0.6 + r() * 0.5, h: alto * (0.35 + r() * 0.65), v: Array.from({ length: 26 }, () => r() > 0.62) }));
    const lejos = edificios(22, 0.3), cerca = edificios(13, 0.42);
    const rayos = Array.from({ length: celular ? 18 : 34 }, (_, i) => ({ x: r(), y: r(), l: 0.08 + r() * 0.25, v: 0.6 + r() * 1.8, color: i % 4 === 0 ? ROJO : i % 2 ? AZUL : BLANCO, g: 0.8 + r() * 2 }));
    let d = 0, activo = false, visible = false;
    const cuadro = () => {
      if (!visible) { activo = false; return; }
      const [w, h] = medir(c), g = c.getContext("2d");
      const rec = Math.max(1, sec.offsetHeight - innerHeight), top = sec.getBoundingClientRect().top;
      const p = lim(-top / rec), meta = p * (celular ? 2200 : 4200), paso = (meta - d) * 0.07;
      d += paso;
      const vel = lim(Math.abs(paso) / 22), luz = lim((innerHeight * 0.6 - top) / (innerHeight * 0.6));
      const piso = h * (celular ? 0.24 : 0.36), env = (x, n) => ((x % n) + n) % n;
      g.clearRect(0, 0, w, h);
      const capa = (lista, factor, color, ancho) => {
        for (const e of lista) {
          const x = env(e.x * (w + 200) - d * factor, w + 200) - 120, bw = (w / lista.length) * e.w, bh = e.h * h * 0.6;
          g.globalAlpha = luz; g.fillStyle = color;
          e.v.forEach((on, i) => { if (on && i * 5 < bh - 8) g.fillRect(x + (i % 3) * (bw / 3.4), piso - bh + Math.floor(i / 3) * 17, ancho, 4); });
        }
      };
      capa(lejos, 0.12, `rgba(${AZUL},.45)`, 3);
      capa(cerca, 0.34, "rgba(255,214,150,.6)", 5);
      g.globalCompositeOperation = "lighter";
      for (const s of rayos) {
        const x = env(s.x * w * 1.6 - d * s.v, w * 1.6) - w * 0.3, y = h * (s.y < 0.5 ? 0.1 + s.y * 0.56 : 0.68 + (s.y - 0.5) * 0.52), largo = s.l * w * (0.15 + vel);
        trazo(g, x + largo, y, x, y, s.color, (luz * (0.12 + 0.75 * vel)).toFixed(3), s.g);
      }
      g.globalCompositeOperation = "source-over";
      if (Math.abs(meta - d) > 0.5 || (luz > 0 && luz < 1)) requestAnimationFrame(cuadro); else activo = false;
    };
    const despertar = () => { if (visible && !activo) { activo = true; requestAnimationFrame(cuadro); } };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; despertar(); }).observe(sec);
    addEventListener("scroll", despertar, { passive: true });
    addEventListener("resize", despertar);
  });

  /* ── Haces que salen de los faros y foco que sigue al cursor ── */
  seguro("haces", () => {
    const haces = (auto) => (auto.luces || []).map(([x, y, t = 1]) => {
      const der = auto.mira === "der";
      return `<i class="cono${der ? " der" : ""}" style="${der ? `left:${x * 100}%` : `right:${(1 - x) * 100}%`};top:${y * 100}%;--t:${t}"></i>`;
    }).join("");
    const vitrina = $("#vitrina");
    const vestir = () => $$(".carro:not(.sale)", vitrina).forEach((card) => {
      const lienzo = $(".lienzo", card), boton = $("[data-abrir]", card);
      const auto = boton && INV.find((a) => a.id === boton.dataset.abrir);
      if (!lienzo || !auto || $(".cono", lienzo)) return;
      lienzo.insertAdjacentHTML("beforeend", haces(auto) + '<i class="foco-cursor"></i>');
    });
    vestir();
    new MutationObserver(vestir).observe(vitrina, { childList: true });
    vitrina.addEventListener("pointermove", (e) => {
      const foto = e.target.closest(".carro-foto");
      if (!foto) return;
      const b = $(".lienzo", foto).getBoundingClientRect();
      foto.style.setProperty("--mx", `${((e.clientX - b.left) / b.width) * 100}%`);
      foto.style.setProperty("--my", `${((e.clientY - b.top) / b.height) * 100}%`);
    });
    const luces = $("#ficha-luces");
    const enFicha = () => {
      if ($(".cono", luces)) return;
      const auto = INV.find((a) => a.modelo === $("#ficha-titulo").textContent);
      if (auto) luces.insertAdjacentHTML("beforeend", haces(auto));
    };
    new MutationObserver(enFicha).observe(luces, { childList: true });
  });

  /* ── Títulos: un barrido de luz cuando aparecen ── */
  seguro("titulos", () => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add("brilla"); } }), { threshold: 0.9 });
    $$("main .secao h2").forEach((h) => io.observe(h));
  });
})();
