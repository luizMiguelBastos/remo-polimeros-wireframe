// Interações e rolagens do wireframe v0.9 (GSAP + ScrollTrigger + Lenis)
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  // v6.14 desempenho: as fotos de fundo das seções abaixo da primeira tela só carregam quando a seção chega perto
  // (o script do <head> põe html.lzb; o CSS zera background-image até a seção ganhar .lz-in)
  (() => {
    const root = document.documentElement;
    window.remoLz = true;
    if (!root.classList.contains("lzb")) return;
    if (!("IntersectionObserver" in window)) { root.classList.remove("lzb"); return; }
    const io = new IntersectionObserver(ens => ens.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("lz-in"); io.unobserve(en.target); }
    }), { rootMargin: "150% 0px 150% 0px" });
    $$("main > section ~ section, .contact-band").forEach(el => io.observe(el));
    addEventListener("beforeprint", () => root.classList.remove("lzb"));
  })();
  const M = window.REMO_MATERIALS || [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = hasGsap && !reduced;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  // Sem animação (movimento reduzido no sistema ou GSAP ausente): as esteiras presas à rolagem viram rolagem lateral comum
  if (!motion) {
    document.documentElement.classList.add("no-motion");
    [[$("#steps"), "Como trabalhamos"]].forEach(([el, name]) => {
      if (el) { el.tabIndex = 0; el.setAttribute("role", "region"); el.setAttribute("aria-label", name + ", role para o lado"); }
    });
  }

  // Aparência de cada resina no card flutuante do índice (sem imagens nesta fase)
  const LOOK = {
    "abs": "rgba(232,228,216,1)", "abs-pc": "rgba(58,63,74,1)", "asa": "rgba(214,209,196,1)",
    "pbt": "rgba(30,30,32,1)", "pc": "rgba(200,225,255,.32)", "pc-compostos": "rgba(91,98,112,1)",
    "pmma": "rgba(255,255,255,.22)", "poe": "rgba(244,244,238,.6)", "pom": "rgba(242,242,242,1)", "pp": "rgba(236,234,226,1)",
    "tpu": "rgba(232,238,244,.45)", "san": "rgba(190,230,255,.3)"
  };

  // ---------- Menu mobile ----------
  const mt = $(".menu-toggle"), nav = $("#nav");
  if (mt && nav) {
    mt.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      mt.setAttribute("aria-expanded", String(open));
    });
    const closeNav = () => { nav.classList.remove("open"); mt.setAttribute("aria-expanded", "false"); };
    $$("a", nav).forEach(a => a.addEventListener("click", closeNav));
    // Menu do celular fecha com Esc e com toque fora dele
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { closeNav(); mt.focus(); } });
    document.addEventListener("click", e => { if (nav.classList.contains("open") && !nav.contains(e.target) && !mt.contains(e.target)) closeNav(); });
  }

  // ---------- Rolagem suave (Lenis) ----------
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollToEl = el => {
    if (lenis) lenis.scrollTo(el, { offset: el.id === "sobre" ? 0 : -72, duration: 1.4, force: true });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    const href = a.getAttribute("href");
    if (href.startsWith("#")) {
      // Link vazio ("#"): destino ainda não existe, então não joga a página para o topo
      if (href.length === 1) { e.preventDefault(); return; }
      const el = document.getElementById(href.slice(1));
      if (!el) return;
      e.preventDefault();
      scrollToEl(el);
      // "Pular para o conteúdo": o foco do teclado vai junto para o conteúdo principal
      if (a.classList.contains("skip-link")) el.focus({ preventScroll: true });
      return;
    }
    // Links para outras páginas do site passam pela transição com a logo
    const url = new URL(a.href, location.href);
    // Link para a própria página (com ou sem âncora) só rola: não há recarga, a folha ficaria presa
    const path = p => p.replace(/(index)?\.html$/, "").replace(/\/home\/?$/, "/");
    if (url.origin === location.origin && path(url.pathname) === path(location.pathname) && url.search === location.search && url.href !== location.href) {
      const el = url.hash.length > 1 && document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (url.hash && !el) return;
      e.preventDefault();
      if (el) scrollToEl(el);
      else if (lenis) lenis.scrollTo(0, { duration: 1.4, force: true });
      else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    // v6.23: páginas sem .html (/produtos); arquivos (PDF, imagem) não passam pela transição
    if (pageTx && url.origin === location.origin && (/\.html$/.test(url.pathname) || !/\.[a-z0-9]{2,5}$/i.test(url.pathname)) && url.href !== location.href) {
      e.preventDefault();
      pageTx.leave(url.href);
    }
  });

  // ---------- Títulos principais: o sinal final (. ! ?) fica em cor diferente da letra anterior ----------
  const pt = el => {
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let last = null, nd;
    while ((nd = tw.nextNode())) if (nd.nodeValue.trim()) last = nd;
    if (!last || last.parentElement.closest(".pt")) return;
    const txt = last.nodeValue.replace(/\s+$/, "");
    if (!/[.!?]$/.test(txt)) return;
    const sp = document.createElement("span");
    sp.className = "pt"; sp.textContent = txt.slice(-1);
    last.nodeValue = txt.slice(0, -1);
    last.parentNode.insertBefore(sp, last.nextSibling);
  };
  $$("main h1, main h2, .contact-band h2, .rail h2").forEach(h => pt(h));

  // ---------- Passar o mouse com intenção ----------
  // Quando a página rola, os itens passam por baixo do cursor parado e o navegador dispara "mouse entrou". Aqui o item só
  // reage se o cursor se moveu de verdade (a posição na tela mudou) e ficou um instante em cima dele.
  let rsx = -1, rsy = -1, realAt = 0;
  document.addEventListener("pointermove", e => { if (e.screenX !== rsx || e.screenY !== rsy) { rsx = e.screenX; rsy = e.screenY; realAt = performance.now(); } }, true);
  const hoverIntent = (el, fn) => {
    let tm = 0;
    el.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || tm || performance.now() - realAt > 80) return;
      tm = setTimeout(() => { tm = 0; fn(); }, 90);
    });
    el.addEventListener("pointerleave", () => { clearTimeout(tm); tm = 0; });
  };

  // ---------- Header que some ao descer ----------
  const header = $("#header");
  let lastY = 0;
  // Sobre seção escura lisa o vidro do header fica um tom mais escuro que o fundo; sobre foto e sobre seção clara fica como está
  let toneQ = false;
  const hdrTone = () => {
    toneQ = false;
    if (!header) return;
    const hit = document.elementsFromPoint(innerWidth / 2, header.offsetHeight / 2).find(e => !header.contains(e) && e.closest("section, footer"));
    const sec = hit && hit.closest("section, footer");
    header.classList.toggle("on-dark", !!sec && !sec.matches(".light, .footer, .hero, .page-hero") && !hit.closest(".env3-stage"));
  };
  const onScroll = y => {
    if (header) header.classList.toggle("scrolled", y > 60);
    if (!toneQ) { toneQ = true; requestAnimationFrame(hdrTone); }
    lastY = y;
  };
  addEventListener("load", hdrTone); addEventListener("resize", hdrTone); setTimeout(hdrTone, 600);
  if (lenis) lenis.on("scroll", e => onScroll(e.scroll));
  else addEventListener("scroll", () => onScroll(scrollY), { passive: true });

  // ---------- Cursor personalizado ----------
  const cur = $("#cursor"), curLabel = $("#cursor-label");
  if (cur && finePointer && hasGsap && !reduced) {
    const xTo = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
    addEventListener("pointermove", e => { xTo(e.clientX); yTo(e.clientY); });
    document.addEventListener("pointerover", e => {
      const t = e.target.closest("[data-cursor]");
      if (t) { curLabel.textContent = t.dataset.cursor; cur.classList.add("big"); }
    });
    document.addEventListener("pointerout", e => {
      const t = e.target.closest("[data-cursor]");
      if (t && !t.contains(e.relatedTarget)) cur.classList.remove("big");
    });
  } else if (cur) cur.remove();

  // ---------- Transição entre páginas (página branca com a logo) ----------
  // Moléculas da folha de transição e da abertura: poucas, lentas, nas bordas
  const molSheet = molC => {
    let molOn = false;
    const mctx = molC.getContext("2d");
    let nodes = [];
    const seed = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      molC.width = innerWidth * dpr; molC.height = innerHeight * dpr; mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Poucas moléculas, lentas, nas bordas: nunca entram na elipse central da logo
      const spot = () => { let x, y; do { x = Math.random() * innerWidth; y = Math.random() * innerHeight; } while (inCore(x, y, 1.15)); return [x, y]; };
      nodes = Array.from({ length: 11 }, () => { const [x, y] = spot(); return { x, y, vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45, r: 1.8 + Math.random() * 2.4, y2: Math.random() < .4 }; });
    };
    const inCore = (x, y, s = 1) => { const cx = innerWidth / 2, cy = innerHeight / 2, rx = Math.max(220, innerWidth * .26) * s, ry = Math.max(200, innerHeight * .3) * s; return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1; };
    const tick = () => {
      if (!molOn) return;
      mctx.clearRect(0, 0, innerWidth, innerHeight); mctx.lineCap = "round";
      for (const a of nodes) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > innerWidth) a.vx *= -1; if (a.y < 0 || a.y > innerHeight) a.vy *= -1;
        if (inCore(a.x, a.y)) { a.x -= a.vx; a.y -= a.vy; const dx = a.x - innerWidth / 2, dy = a.y - innerHeight / 2, m = Math.hypot(dx, dy) || 1, sp = Math.hypot(a.vx, a.vy); a.vx = dx / m * sp; a.vy = dy / m * sp; }
      }
      for (let i = 0; i < nodes.length; i++) for (let k = i + 1; k < nodes.length; k++) {
        const a = nodes[i], b = nodes[k], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 260) { const al = (1 - d / 260) * .3; mctx.strokeStyle = a.y2 ? `rgba(255,209,0,${al})` : `rgba(0,31,95,${al})`; mctx.lineWidth = 1.2; mctx.beginPath(); mctx.moveTo(a.x, a.y); mctx.lineTo(b.x, b.y); mctx.stroke(); }
      }
      for (const a of nodes) { mctx.fillStyle = a.y2 ? "rgba(255,209,0,.9)" : "rgba(0,31,95,.6)"; mctx.beginPath(); mctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); mctx.fill(); }
      requestAnimationFrame(tick);
    };
    const start = () => { seed(); molOn = true; tick(); };
    const stop = () => { molOn = false; };
    return { start, stop };
  };
  const pageTx = (() => {
    const sheet = $("#sheet");
    if (!sheet || !motion) { if (sheet) sheet.remove(); document.documentElement.classList.remove("tx-in"); return null; }
    const words = $$(".word span", sheet), inner = $(".sheet-inner", sheet);
    let busy = false;
    // Nome da página de destino e moléculas animadas na folha
    const PAGE = { "index.html": "Início", "": "Início", "produtos.html": "Produtos", "produto.html": "Produtos", "sobre.html": "Sobre", "historia.html": "Sobre", "valores.html": "Valores", "tecnologias.html": "Tecnologias", "onde-atuamos.html": "Onde atuamos", "contato.html": "Contato" };
    const dest = $("#sheet-dest"), meta = $(".sheet-meta", sheet), molC = $("#sheet-mol", sheet);
    const pageName = href => { const n = new URL(href, location.href).pathname.split("/").pop().replace(/\.html$/, ""); return PAGE[n === "home" ? "" : n] || PAGE[n + ".html"] || "Remo"; };
    if (molC) { const m = molSheet(molC); sheet.startMol = m.start; sheet.stopMol = m.stop; }
    const leave = url => {
      if (busy) return;
      busy = true;
      if (lenis) lenis.stop();
      if (dest) dest.textContent = pageName(url);
      if (sheet.startMol) sheet.startMol();
      gsap.timeline({ onComplete: () => { try { sessionStorage.setItem("remo-nav", "1"); } catch (e) {} location.href = url; } })
        .set(sheet, { display: "grid", yPercent: 100, opacity: 1 })
        .set(inner, { opacity: 1, y: 0 })
        .to(sheet, { yPercent: 0, duration: 0.75, ease: "expo.inOut" })
        .from([$(".sheet-mark", sheet), meta], { y: 20, opacity: 0, duration: 0.5, ease: "expo.out", stagger: 0.1 }, "-=0.3")
        .from(words, { yPercent: 110, duration: 0.6, ease: "expo.out", stagger: 0.04 }, "-=0.45");
    };
    // Chegando de outra página: a folha começa cobrindo e sai para cima
    const enter = () => {
      let from = false;
      try { from = sessionStorage.getItem("remo-nav") === "1"; sessionStorage.removeItem("remo-nav"); } catch (e) {}
      if (!from) { document.documentElement.classList.remove("tx-in"); return false; }
      // (sem contador: a folha nova só mostra a logo e o destino)
      if (dest) dest.textContent = pageName(location.href);
      if (sheet.startMol) sheet.startMol();
      gsap.set(sheet, { display: "grid", yPercent: 0, opacity: 1 });
      // A folha só sobe depois que a foto da abertura carregou (no máximo 1,5 s)
      const media = $(".page-hero .ph-media") || $(".hero-slides .slide");
      // Desde a v5.96 a foto vem do CSS (2K no desktop, 1376 px no celular): lê o estilo calculado
      const hdSlide = media && matchMedia("(min-width: 901px)").matches && media.dataset.hd;
      const src = media && (hdSlide || media.dataset.src || (getComputedStyle(media).backgroundImage.match(/url\(["']?([^"')]+)/) || [])[1]);
      const ready = new Promise(ok => {
        if (!src) return ok();
        const im = new Image(); im.onload = im.onerror = () => ok(); im.src = src;
        setTimeout(ok, 1500);
      });
      ready.then(() => gsap.timeline({ onComplete: () => { gsap.set(sheet, { display: "none" }); document.documentElement.classList.remove("tx-in"); if (sheet.stopMol) sheet.stopMol(); } })
        .to(inner, { y: -16, opacity: 0, duration: 0.35, ease: "power2.in", delay: 0.15 })
        .to(sheet, { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "-=0.15"));
      return true;
    };
    // Voltar pelo navegador pode restaurar a página com a folha cobrindo
    addEventListener("pageshow", ev => { if (ev.persisted) { busy = false; gsap.set(sheet, { display: "none" }); if (lenis) lenis.start(); } });
    return { leave, enter };
  })();
  const arrived = pageTx ? pageTx.enter() : false;

  // ---------- Abertura ----------
  const pre = $("#preloader");
  // Selo ISO: contorno inclinado medido em px para o traço e o brilho ficarem exatos
  const fitIso = () => {
    const box = $("#hero-iso"); if (!box) return;
    const svg = $("svg", box), w = box.offsetWidth, h = box.offsetHeight, k = h * .6;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    // Paralelogramo com os quatro vértices arredondados (curva no canto, raio r)
    const pts = [[k, .75], [w - .75, .75], [w - k, h - .75], [.75, h - .75]], r = 6;
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const near = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return lerp(a, b, Math.min(.5, r / d)); };
    let d = "";
    pts.forEach((p, i) => {
      const prev = pts[(i + 3) % 4], next = pts[(i + 1) % 4], a = near(p, prev), b = near(p, next);
      d += `${i ? "L" : "M"}${a[0].toFixed(2)},${a[1].toFixed(2)} Q${p[0].toFixed(2)},${p[1].toFixed(2)} ${b[0].toFixed(2)},${b[1].toFixed(2)} `;
    });
    d += "Z";
    $$("path", svg).forEach(p => p.setAttribute("d", d));
    $(".hi-glass", box).style.clipPath = `path("${d}")`;
  };
  fitIso();
  addEventListener("resize", fitIso);
  if (document.fonts) document.fonts.ready.then(fitIso);
  const heroIn = () => {
    if (!motion || !$(".hero")) return;
    gsap.from(".hero [data-lines] .line > span", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.1 });
    gsap.from(".hero [data-reveal]", { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.12, delay: 0.35 });
    if ($(".hero .h-sep")) gsap.from(".hero .h-sep", { scaleX: 0, duration: 1, ease: "expo.inOut", delay: 0.5 });
    if ($("#hero-iso")) {
      gsap.timeline({ delay: 0.6 })
        .from("#hero-iso .hi-line", { strokeDashoffset: 100, duration: 1.4, ease: "power2.inOut" })
        .from("#hero-iso .hi-run", { opacity: 0, duration: 0.6 }, "-=0.3")
        .from("#hero-iso .hi-dot", { scale: 0, duration: 0.5, ease: "back.out(3)" }, "-=1")
        .from("#hero-iso .hi-in", { yPercent: 110, duration: 0.9, ease: "expo.out" }, "-=0.8");
    }
    if ($(".hero-scroll")) gsap.fromTo(".hero-scroll", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "expo.out", delay: 0.9, clearProps: "opacity,visibility,transform" });
  };
  const endIntro = () => {
    document.body.classList.remove("is-loading");
    if (lenis) lenis.start();
    if (hasGsap) ScrollTrigger.refresh();
  };
  if (pre) {
    if (!motion || arrived) { pre.remove(); endIntro(); heroIn(); }
    else {
      if (lenis) lenis.stop();
      // sessionStorage pode estar bloqueado: a abertura não pode travar por isso
      let short = false;
      try { short = sessionStorage.getItem("remo-intro") === "1"; } catch (e) {}
      try { sessionStorage.setItem("remo-intro", "1"); } catch (e) {}
      const d = short ? 0.5 : 1;
      // Abertura igual à folha de transição: marca empilhada, destino e pontilhado (v6.10: sem moléculas, o canvas saiu do HTML)
      const pm = $(".sheet-mol", pre), mol = pm ? molSheet(pm) : null;
      if (mol) mol.start();
      const tl = gsap.timeline({ onComplete: () => { if (mol) mol.stop(); pre.remove(); endIntro(); } });
      tl.from($(".sheet-mark", pre), { y: 20, opacity: 0, duration: 0.6 * d, ease: "expo.out" }, 0.1)
        .from($$(".word span", pre), { yPercent: 110, duration: 0.7 * d, ease: "expo.out", stagger: 0.05 * d }, "-=0.35")
        .from($(".sheet-meta", pre), { y: 14, opacity: 0, duration: 0.5 * d, ease: "expo.out" }, "-=0.4")
        .to($(".pre-inner", pre), { y: -16, opacity: 0, duration: 0.35, ease: "power2.in" }, "+=" + (0.6 * d))
        .to(pre, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, "-=0.15")
        .add(heroIn, "-=0.45");
    }
  } else if (arrived) heroIn();

  // ---------- Fundo do hero: campo de grânulos (substitui o vídeo nesta fase) ----------
  // v5.99: o campo só existe quando o hero fica sem fotos. Antes ele animava até as 5 fotos carregarem
  // e os grânulos apareciam "caindo" por um instante ao recarregar a página.
  const cv = $("#field");
  const startField = () => {
    if (!cv) return;
    cv.classList.add("on");
    const ctx = cv.getContext("2d");
    let W, H, dpr, parts = [], mx = 0, my = 0, visible = true;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(140, W * H / 9000));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, z: 0.3 + Math.random() * 0.9,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.004,
        vy: 0.08 + Math.random() * 0.25, y2: Math.random() < 0.08
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        if (!reduced) { p.y += p.vy * p.z; p.r += p.vr; if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; } }
        const px = p.x + mx * 18 * p.z, py = p.y + my * 12 * p.z, s = 7 * p.z;
        ctx.save(); ctx.translate(px, py); ctx.rotate(p.r);
        ctx.fillStyle = p.y2 ? `rgba(255,209,0,${0.35 + p.z * 0.4})` : `rgba(163,171,188,${0.08 + p.z * 0.22})`;
        ctx.beginPath(); ctx.ellipse(0, 0, s * 1.25, s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${0.05 + p.z * 0.12})`;
        ctx.beginPath(); ctx.ellipse(-s * 0.35, -s * 0.35, s * 0.4, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    };
    const loop = () => { if (visible) draw(); requestAnimationFrame(loop); };
    resize(); addEventListener("resize", resize);
    addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(cv);
    if (reduced) draw(); else loop();
  };
  if (cv && !$("#hero-slides .slide")) startField();

  // ---------- Fundo do hero: fotos dos setores alternando ----------
  const slidesBox = $("#hero-slides");
  if (slidesBox) {
    const all = $$(".slide", slidesBox);
    const sector = $("#hero-sector");
    // Só entram as fotos que existem; sem fotos, fica o campo de grânulos
    // v5.96: no desktop entra a versão 2K (data-hd); no celular, a de 1376 px (data-src)
    const slideHD = matchMedia("(min-width: 901px)").matches;
    // v6.14: as outras fotos só começam a baixar depois da primeira, que vem pré-carregada no <head>
    const loadSlide = sl => new Promise(ok => {
      const img = new Image();
      const url = (slideHD && sl.dataset.hd) || sl.dataset.src;
      // A primeira foto aparece assim que carrega, sem esperar as outras quatro
      img.onload = () => { sl.style.backgroundImage = `url(${url})`; if (sl === all[0]) sl.classList.add("on"); ok(sl); };
      img.onerror = () => { sl.remove(); ok(null); };
      img.src = url;
    });
    const first = loadSlide(all[0]);
    // v6.14: as outras quatro só começam depois do load da página (a primeira troca é aos 8 s), para não atrasar o resto
    const loaded = new Promise(ok => document.readyState === "complete" ? ok() : addEventListener("load", ok, { once: true }));
    const rest = Promise.all([first, loaded]);
    Promise.all([first, ...all.slice(1).map(sl => rest.then(() => loadSlide(sl)))]).then(list => {
      const slides = list.filter(Boolean);
      if (!slides.length) { sector.remove(); startField(); return; }
      document.querySelector(".hero").classList.add("has-photos");
      let i = 0;
      const DUR = 8;
      const show = n => {
        slides.forEach((sl, k) => sl.classList.toggle("on", k === n));
        $("#hs-no").textContent = String(n + 1).padStart(2, "0");
        $("#hs-label").textContent = slides[n].dataset.label;
        if (hasGsap && motion) {
          gsap.fromTo(slides[n], { scale: 1.03 }, { scale: 1, duration: DUR + 1.5, ease: "none" });
          gsap.fromTo("#hs-label", { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: "expo.out" });
          gsap.fromTo("#hs-bar", { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: "none" });
        }
      };
      show(0);
      if (slides.length > 1 && motion) setInterval(() => { i = (i + 1) % slides.length; show(i); }, DUR * 1000);
    });
  }

  // ---------- Molécula da marca: fundo de pontos e linhas nas seções escuras ----------
  const molField = host => {
    const cv = document.createElement("canvas");
    const ink = host.dataset.mol === "ink";
    // No fundo azul a rede fica atrás de todo o conteúdo da seção
    cv.className = ink ? "mol-bg" : "mol-bg flow-bg"; cv.setAttribute("aria-hidden", "true");
    host.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, nodes = [], clusters = [], mx = -999, my = -999, on = false;
    // Fundo azul: as moléculas não passam por cima da tipografia. De tempos em tempos a seção é varrida e cada bloco de
    // texto, botão, imagem ou card perto da tela vira um obstáculo: os nós desviam dele e as ligações não o atravessam.
    const AVOID = "h1,h2,h3,h4,h5,p,li,dt,dd,a,button,label,input,select,textarea,img,figure,svg,table,span,small,strong,b,time,.eyebrow,.mono,[class*='card']";
    // data-mol-avoid="text": só a tipografia e os controles viram obstáculo (não a linha inteira da lista), para as moléculas
    // andarem pelos vãos entre as colunas de texto sem nunca passar por cima delas
    const AVOID_TEXT = "h1,h2,h3,h4,h5,p,span,small,strong,b,time,a,label,input,select,textarea,img,svg,figure,li:not(.mat-row),dt,dd,.eyebrow,.mono,.mat-cmp,.mat-body";
    let obs = [], tick = 0;
    // No fundo claro o desvio só vale onde for pedido (data-mol-avoid), como no manifesto de História
    const avoid = host.dataset.mol !== "ink" || "molAvoid" in host.dataset;
    const scan = () => {
      const hr = host.getBoundingClientRect();
      obs = [];
      // no modo "text" a folga é menor, para sobrar vão entre as linhas da lista
      const txt = host.dataset.molAvoid === "text", px = txt ? 12 : 20, py = txt ? 7 : 16;
      host.querySelectorAll(txt ? AVOID_TEXT : AVOID).forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || r.bottom < -240 || r.top > innerHeight + 240) return;
        obs.push([r.left - hr.left - px, r.top - hr.top - py, r.right - hr.left + px, r.bottom - hr.top + py]);
      });
    };
    const inObs = (x, y) => { for (const o of obs) if (x > o[0] && x < o[2] && y > o[1] && y < o[3]) return o; return null; };
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const pW = W, pH = H;
      W = host.clientWidth; H = host.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Já desenhadas e mesma largura (só a altura mudou, ex.: conteúdo trocando): reposiciona na proporção, sem sortear de novo
      if (nodes.length && pW === W && pH) { const k = H / pH; nodes.forEach(a => { a.y *= k; }); clusters.forEach(c => { c.y *= k; }); return; }
      // data-mol-edge: moléculas só nas faixas laterais, deixando o miolo livre para o conteúdo
      // No celular a faixa fica só na margem de 24 px, sem passar por cima dos botões das linhas
      band = !edge ? 0 : W < 700 ? 22 : Math.min(W / 2, Math.max(120, (W - Math.min(W, 1320)) / 2 + 40));
      const area = edge ? 2 * band * H : W * H;
      // No azul a rede é um detalhe: 60% da densidade dos fundos claros
      const n = Math.round(Math.min(ink ? 90 : 150, area / 16000) * (+host.dataset.molDensity || (ink ? 1 : .6)));
      nodes = Array.from({ length: n }, (_, i) => {
        const x = edge ? (i % 2 ? W - Math.random() * band : Math.random() * band) : Math.random() * W;
        return { x, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 1.2 + Math.random() * 2.2, rot: Math.random() * Math.PI * 2, y2: Math.random() < .45, right: edge && i % 2 === 1 };
      });
      // Fundo azul: em vez de partículas soltas e distantes, pequenos aglomerados de 4 ou 5 que ficam juntos e por isso
      // se ligam, formando polígonos que mudam de forma; cada aglomerado vaga devagar pela seção
      clusters = [];
      if (!ink && n) {
        clusters = Array.from({ length: Math.max(1, Math.round(n / 4.5)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .14, vy: (Math.random() - .5) * .14 }));
        nodes.forEach((a, i) => { a.c = clusters[i % clusters.length]; const an = Math.random() * Math.PI * 2, d = 20 + Math.random() * 62; a.x = a.c.x + Math.cos(an) * d; a.y = a.c.y + Math.sin(an) * d; });
      }
    };
    const edge = "molEdge" in host.dataset;
    let band = 0;
    const LINK = 130;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      if (!reduced) for (const c of clusters) {
        c.x += c.vx; c.y += c.vy;
        if (c.x < 40 || c.x > W - 40) c.vx *= -1; if (c.y < 40 || c.y > H - 40) c.vy *= -1;
      }
      for (const a of nodes) {
        if (!reduced) {
          if (a.c) {
            // preso por um elástico fraco ao centro do aglomerado: passa de 88 px, é puxado de volta
            const dx = a.x - a.c.x, dy = a.y - a.c.y, d = Math.hypot(dx, dy);
            if (d > 88) { a.vx -= dx / d * .012; a.vy -= dy / d * .012; }
            const sp = Math.hypot(a.vx, a.vy); if (sp > .3) { a.vx *= .3 / sp; a.vy *= .3 / sp; }
            a.x += a.c.vx; a.y += a.c.vy;
          }
          a.x += a.vx; a.y += a.vy;
          if (!a.c) { if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1; }
          if (edge && (a.right ? a.x < W - band : a.x > band)) { a.x -= a.vx; a.vx *= -1; }
        }
        if (!avoid) continue;
        // Dentro de um obstáculo: sai pela borda mais próxima e segue na direção contrária
        const o = inObs(a.x, a.y);
        if (o) {
          const dl = a.x - o[0], dr = o[2] - a.x, dt = a.y - o[1], db = o[3] - a.y, m = Math.min(dl, dr, dt, db), st = reduced ? m + 1 : Math.min(m + 1, 4);
          if (m === dl) { a.x -= st; a.vx = -Math.abs(a.vx); } else if (m === dr) { a.x += st; a.vx = Math.abs(a.vx); }
          else if (m === dt) { a.y -= st; a.vy = -Math.abs(a.vy); } else { a.y += st; a.vy = Math.abs(a.vy); }
        }
      }
      ctx.lineCap = "round";
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) { if (avoid && (inObs(a.x + (b.x - a.x) * .25, a.y + (b.y - a.y) * .25) || inObs((a.x + b.x) / 2, (a.y + b.y) / 2) || inObs(a.x + (b.x - a.x) * .75, a.y + (b.y - a.y) * .75))) continue; const al = (1 - d / LINK) * (ink ? .28 : .11); ctx.strokeStyle = a.y2 ? `rgba(255,209,0,${al})` : (ink ? `rgba(0,31,95,${al})` : `rgba(244,245,247,${al})`); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const dm = Math.hypot(a.x - mx, a.y - my);
        // a ligação até o cursor também não cruza a tipografia
        if (dm < 180 && !(avoid && (inObs(mx, my) || inObs((a.x + mx) / 2, (a.y + my) / 2) || inObs(a.x + (mx - a.x) * .25, a.y + (my - a.y) * .25) || inObs(a.x + (mx - a.x) * .75, a.y + (my - a.y) * .75)))) { ctx.strokeStyle = `rgba(255,209,0,${(1 - dm / 180) * (ink ? .35 : .18)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke(); }
      }
      for (const a of nodes) {
        if (ink) {
          if (avoid && inObs(a.x, a.y)) continue;
          ctx.fillStyle = a.y2 ? "rgba(255,209,0,.85)" : "rgba(0,31,95,.55)";
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        // Fundo azul: a mesma rede em negativo, só em branco e amarelo e bem apagada; cada nó é um hexágono pequeno e cheio
        if (inObs(a.x, a.y)) continue;
        const R = 1.5 + a.r * .65;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) { const an = a.rot + k * Math.PI / 3; k ? ctx.lineTo(a.x + Math.cos(an) * R, a.y + Math.sin(an) * R) : ctx.moveTo(a.x + Math.cos(an) * R, a.y + Math.sin(an) * R); }
        ctx.closePath();
        ctx.fillStyle = a.y2 ? "rgba(255,209,0,.3)" : "rgba(244,245,247,.2)"; ctx.fill();
      }
    };
    const loop = () => { if (on) { if (avoid && tick++ % 24 === 0) scan(); draw(); } requestAnimationFrame(loop); };
    size(); addEventListener("resize", size);
    // A seção muda de altura depois da carga (conteúdo animado, fontes): redesenha no tamanho novo para não esticar
    if (window.ResizeObserver) { let lw = W, lh = H; new ResizeObserver(() => { if (host.clientWidth !== lw || host.clientHeight !== lh) { size(); lw = W; lh = H; } }).observe(host); }
    host.addEventListener("pointermove", e => { const r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener("pointerleave", () => { mx = my = -999; });
    new IntersectionObserver(([en]) => { on = en.isIntersecting; }).observe(host);
    if (reduced) { on = true; if (avoid) { scan(); for (let k = 0; k < 40; k++) draw(); } else draw(); } else loop();
  };
  // Toda seção azul-escura sem foto de fundo ganha a rede de moléculas em negativo, com nós em hexágono
  $$("main section:not(.light):not(.hero):not(.page-hero):not(.day2):not([data-mol])").forEach(sec => sec.setAttribute("data-mol", ""));
  $$("[data-mol]").forEach(host => molField(host));

  // ---------- Molécula fixa dos manifestos (feita da textura: hexágonos pequenos e ligações) ----------
  // Valores: dois anéis de carbono ligados por uma cadeia com ligação dupla, quase de frente, com as ligações duplas
  // desenhadas por dentro do anel, como na química de caderno. História (data-molfix="dna"): fita de DNA girando,
  // porque o manifesto diz que o plástico e a química são o DNA da Remo. data-ink = versão para fundo claro.
  $$("canvas[data-molfix]").forEach(cv => {
    const ctx = cv.getContext("2d"), TAU = Math.PI * 2;
    const ink = "ink" in cv.dataset, dna = cv.dataset.molfix === "dna", BASE = ink ? "0,31,95" : "244,245,247", BA = ink ? 1.5 : 1, GA = ink ? 1.7 : 1;
    let W = 0, H = 0, on = false, t = 0, vel = 0, lastY = scrollY;
    const hex = (x, y, R) => { ctx.beginPath(); for (let q = 0; q < 6; q++) { const an = q * TAU / 6; q ? ctx.lineTo(x + Math.cos(an) * R, y + Math.sin(an) * R) : ctx.moveTo(x + Math.cos(an) * R, y + Math.sin(an) * R); } ctx.closePath(); ctx.fill(); };
    const seg = (a, b, col, al, w) => { ctx.strokeStyle = `rgba(${col},${Math.min(1, al)})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };

    // --- Anel com cadeia ---
    const P = [], E = [];
    const add = (p, c) => { P.push({ p, c }); return P.length - 1; };
    // Dois anéis de seis carbonos ligados por uma cadeia curta com ligação dupla (a estrutura do estilbeno)
    const gold = new Set();
    const mkRing = (cx, join, odd) => {
      const r = []; r.ring = []; r.extra = [];
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; r.push(add([cx + Math.cos(a) * .58, Math.sin(a) * .58, 0], 1)); }
      for (let k = 0; k < 6; k++) {
        r.ring[k] = E.push([r[k], r[(k + 1) % 6], 1]) - 1;
        if (k !== join) { const a = k * TAU / 6; r.extra.push(E.push([r[k], add([cx + Math.cos(a) * .95, Math.sin(a) * .95, 0], 0), 0]) - 1); }
        // ligação dupla por dentro do anel, em lados alternados (pontos invisíveis: c = -1)
        if (k % 2 === odd) { const a1 = k * TAU / 6 + .2, a2 = (k + 1) * TAU / 6 - .2; r.extra.push(E.push([add([cx + Math.cos(a1) * .42, Math.sin(a1) * .42, 0], -1), add([cx + Math.cos(a2) * .42, Math.sin(a2) * .42, 0], -1), 3]) - 1); }
      }
      return r;
    };
    const rL = mkRing(-1.25, 0, 0), rR = mkRing(1.25, 3, 1);
    const c1 = add([-.25, .27, .14], 1), c2 = add([.25, -.27, -.14], 1);
    E.push([rL[0], c1, 1], [c1, c2, 2], [c2, rR[3], 1]);
    E.push([c1, add([-.22, .66, .24], 0), 0], [c2, add([.22, -.66, -.24], 0), 0]);
    [rL[3], rR[0], c1].forEach(i => gold.add(i));
    // Montagem (data-build de 0 a 1, como na fita de DNA): cada ligação tem o seu trecho e cresce do átomo de origem
    // ao seguinte. Ordem: anel da esquerda, cadeia do meio com a ligação dupla, anel da direita e, por último,
    // os átomos das pontas e as ligações duplas de dentro dos anéis. Sem data-build a molécula aparece inteira.
    const NE = E.length, TB = [], TP = P.map(() => 9), SK = .7 / 15, ORD = [3, 4, 5, 0, 1, 2];
    let nb = 0;
    const put = i => { TB[i] = [nb * SK, SK * 1.2]; nb++; };
    ORD.forEach(k => put(rL.ring[k])); [NE - 5, NE - 4, NE - 3].forEach(put); ORD.forEach(k => put(rR.ring[k]));
    const extra = rL.extra.concat([NE - 2, NE - 1], rR.extra);
    extra.forEach((i, q) => { TB[i] = [.68 + .24 * q / (extra.length - 1), .08]; });
    E.forEach((e, i) => { TP[e[0]] = Math.min(TP[e[0]], TB[i][0]); TP[e[1]] = Math.min(TP[e[1]], TB[i][0] + TB[i][1] * .85); });
    const drawRing = () => {
      const build = reduced || cv.dataset.build == null ? 1 : Math.max(0, Math.min(1, +cv.dataset.build));
      const S = Math.min(W, H), k = S * .215, u = Math.max(.55, S / 420);
      // Em diagonal (o anel da direita fica acima do da esquerda) e girando na horizontal, em torno do eixo vertical
      const roll = Math.max(-.5, Math.min(.5, vel * .008)), yaw = t * .9, pit = .1 + Math.sin(t * .4) * .08, spin = -1.08;
      const pr = P.map(o => {
        const x0 = o.p[0] * Math.cos(spin) - o.p[1] * Math.sin(spin), y0 = o.p[0] * Math.sin(spin) + o.p[1] * Math.cos(spin), z = o.p[2];
        const y1 = y0 * Math.cos(roll) - z * Math.sin(roll), z1 = y0 * Math.sin(roll) + z * Math.cos(roll);
        const x2 = x0 * Math.cos(yaw) + z1 * Math.sin(yaw), z2 = -x0 * Math.sin(yaw) + z1 * Math.cos(yaw);
        const y3 = y1 * Math.cos(pit) - z2 * Math.sin(pit), z3 = y1 * Math.sin(pit) + z2 * Math.cos(pit), f = 1 + z3 * .16;
        return [W / 2 + x2 * k * f, H / 2 + y3 * k * f, Math.max(0, Math.min(1, (z3 + .9) / 1.8))];
      });
      ctx.lineCap = "round";
      E.forEach((e, i) => {
        const g = Math.min(1, (build - TB[i][0]) / TB[i][1]);
        if (g <= 0) return;
        const a = pr[e[0]], b = g < 1 ? [a[0] + (pr[e[1]][0] - a[0]) * g, a[1] + (pr[e[1]][1] - a[1]) * g, a[2] + (pr[e[1]][2] - a[2]) * g] : pr[e[1]], d = (a[2] + b[2]) / 2;
        if (e[2] === 2) {
          const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, o = 3.2 * u;
          [1, -1].forEach(sg => seg([a[0] - dy / L * o * sg, a[1] + dx / L * o * sg], [b[0] - dy / L * o * sg, b[1] + dx / L * o * sg], "255,209,0", (.4 + d * .4) * GA, 1.3 * u));
        } else if (e[2] === 3) seg(a, b, "255,209,0", (.34 + d * .36) * GA, 1.2 * u);
        else if (e[2] === 1) seg(a, b, BASE, (.26 + d * .3) * BA, 1.3 * u);
        else seg(a, b, BASE, (.1 + d * .14) * BA, 1);
      });
      P.map((o, i) => i).filter(i => P[i].c >= 0 && build > TP[i]).sort((a, b) => pr[a][2] - pr[b][2]).forEach(i => {
        // o átomo surge quando a ligação chega nele: cresce e ganha cor em um trecho curto da montagem
        const p = pr[i], c = P[i].c, g = c && gold.has(i), q = Math.min(1, (build - TP[i]) / .03);
        ctx.fillStyle = g ? `rgba(255,209,0,${Math.min(1, (.55 + p[2] * .4) * GA) * q})` : `rgba(${BASE},${Math.min(1, (c ? .4 + p[2] * .4 : .2 + p[2] * .2) * BA) * q})`;
        hex(p[0], p[1], (c ? 3.6 + p[2] * 1.8 : 2 + p[2] * .8) * u * (.45 + .55 * q));
      });
    };

    // --- Fita de DNA arredondada: duas fitas em curva contínua, nós redondos e degraus de ponta arredondada.
    // A fita da frente é mais grossa e a de trás mais fina. data-build (0 a 1) diz quanto da fita já está montada.
    const NS = 72, NR = 15;
    const drawDna = () => {
      const build = reduced ? 1 : Math.max(0, Math.min(1, +(cv.dataset.build || 1)));
      const R = W * .34, len = H * .84, u = Math.max(.6, W / 300), tilt = .2;
      const pt = (f, ph) => {
        const an = f * 8.74 + t * .75 + ph, y = (f - .5) * len, x = Math.cos(an) * R, z = Math.sin(an);
        return [W / 2 + x * Math.cos(tilt) - y * Math.sin(tilt) * .3, H / 2 + y + x * Math.sin(tilt), (z + 1) / 2];
      };
      const fade = f => Math.max(0, Math.min(1, (build - f) * 9));
      const prim = [];
      [0, Math.PI * .92].forEach(ph => {
        for (let i = 0; i < NS; i++) { const f = i / NS, a = pt(f, ph), b = pt((i + 1) / NS, ph), k = fade(f); if (k > 0) prim.push([(a[2] + b[2]) / 2, 0, a, b, k]); }
      });
      for (let i = 0; i < NR; i++) {
        const f = (i + .5) / NR, k = fade(f + .02); if (k <= 0) continue;
        const a = pt(f, 0), b = pt(f, Math.PI * .92);
        prim.push([Math.min(a[2], b[2]) - .01, 1, a, b, k], [a[2] + .01, 2, a, null, k], [b[2] + .01, 2, b, null, k]);
      }
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      prim.sort((p, q) => p[0] - q[0]).forEach(([d, kind, a, b, k]) => {
        if (kind === 0) seg(a, b, BASE, (.24 + d * .5) * BA * k, (1.6 + d * 3) * u);
        else if (kind === 1) seg(a, b, BASE, (.12 + (a[2] + b[2]) / 2 * .26) * BA * k, 1.7 * u);
        else { ctx.fillStyle = `rgba(${BASE},${Math.min(1, (.42 + a[2] * .5) * BA * k)})`; ctx.beginPath(); ctx.arc(a[0], a[1], (2.6 + a[2] * 2.6) * u, 0, TAU); ctx.fill(); }
      });
    };
    const N = 20;
    const drawDnaOld = () => {
      const R = W * .34, len = H * .84, u = Math.max(.6, W / 300), tilt = .2;
      const pt = (i, ph) => {
        const an = i * .46 + t * .75 + ph, y = (i / (N - 1) - .5) * len, x = Math.cos(an) * R, z = Math.sin(an);
        return [W / 2 + x * Math.cos(tilt) - y * Math.sin(tilt) * .3, H / 2 + y + x * Math.sin(tilt), (z + 1) / 2];
      };
      const A = [], B = [];
      for (let i = 0; i < N; i++) { A.push(pt(i, 0)); B.push(pt(i, Math.PI * .92)); }
      ctx.lineCap = "round";
      // degraus e fitas só em azul (sem amarelo), com traço mais grosso
      for (let i = 0; i < N; i++) { const a = A[i], b = B[i]; seg(a, b, BASE, (.16 + (a[2] + b[2]) / 2 * .3) * BA, 1.9 * u); }
      [A, B].forEach(s => { for (let i = 0; i < N - 1; i++) seg(s[i], s[i + 1], BASE, (.3 + (s[i][2] + s[i + 1][2]) / 2 * .45) * BA, 2.6 * u); });
      A.concat(B).sort((p, q) => p[2] - q[2]).forEach(p => {
        ctx.fillStyle = `rgba(${BASE},${Math.min(1, (.4 + p[2] * .5) * BA)})`;
        hex(p[0], p[1], (2.8 + p[2] * 2.4) * u);
      });
    };

    const draw = () => {
      if (!W) return;
      if (!reduced) {
        const y = scrollY, dy = Math.max(-90, Math.min(90, y - lastY));
        lastY = y; vel = vel * .93 + dy * .07;
        if (Math.abs(vel) < .01) vel = 0;
        t += .0055 + vel * (dna ? .0034 : .0022);
      }
      ctx.clearRect(0, 0, W, H); (dna ? drawDna : drawRing)();
    };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); };
    const loop = () => { if (on) draw(); else lastY = scrollY; requestAnimationFrame(loop); };
    size(); addEventListener("resize", size);
    new IntersectionObserver(([en]) => { on = en.isIntersecting; }).observe(cv);
    if (!reduced) loop();
  });

  // ---------- Cursor: rastro de moléculas atrás do ponto amarelo ----------
  if (finePointer && !reduced && $("#cursor")) {
    const tc = document.createElement("canvas");
    tc.className = "cursor-trail"; tc.setAttribute("aria-hidden", "true");
    document.body.appendChild(tc);
    const tx = tc.getContext("2d");
    const pts = [];
    const sizeT = () => { const dpr = Math.min(devicePixelRatio || 1, 2); tc.width = innerWidth * dpr; tc.height = innerHeight * dpr; tx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    sizeT(); addEventListener("resize", sizeT);
    addEventListener("pointermove", e => { pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (pts.length > 26) pts.shift(); });
    const trail = () => {
      const now = performance.now();
      while (pts.length && now - pts[0].t > 520) pts.shift();
      tx.clearRect(0, 0, innerWidth, innerHeight);
      tx.lineCap = "round"; tx.lineJoin = "round";
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k], life = 1 - (now - b.t) / 520;
        tx.strokeStyle = `rgba(255,209,0,${life * .55})`; tx.lineWidth = 2 * life + .4;
        tx.beginPath(); tx.moveTo(a.x, a.y); tx.lineTo(b.x, b.y); tx.stroke();
        if (k % 5 === 0) { tx.fillStyle = `rgba(255,209,0,${life * .8})`; tx.beginPath(); tx.arc(b.x, b.y, 2.6 * life + 1, 0, Math.PI * 2); tx.fill(); }
      }
      requestAnimationFrame(trail);
    };
    trail();
  }

  // ---------- Hero: parallax em camadas seguindo o mouse ----------
  const heroBox = $(".hero");
  if (heroBox && motion && finePointer) {
    const layers = [[".hero-slides", -8, -5], ["#field", -8, -5], [".hero-inner", 5, 3], [".hero-sector", 8, 4], [".hero-iso", 10, 6]]
      .map(([sel, ax, ay]) => { const el = $(sel, heroBox); return el && { x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }), ax, ay }; })
      .filter(Boolean);
    gsap.set($(".hero-slides", heroBox), { scale: 1.02 });
    heroBox.addEventListener("pointermove", e => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      layers.forEach(l => { l.x(nx * l.ax); l.y(ny * l.ay); });
    });
    heroBox.addEventListener("pointerleave", () => layers.forEach(l => { l.x(0); l.y(0); }));
  }

  // ---------- Header: nome da seção atual ----------
  const hdrSec = $("#hdr-sec");
  if (hdrSec && hasGsap) {
    $$("main section, section.contact-band, section.end-manifesto, section.rail").forEach(sec => {
      const eb = $(".eyebrow", sec);
      const name = eb ? eb.textContent.trim() : (sec.getAttribute("aria-label") || "");
      if (!name || sec.classList.contains("hero")) return;
      ScrollTrigger.create({ trigger: sec, start: "top 50%", end: "bottom 50%", onToggle: st => { if (st.isActive) { hdrSec.textContent = name; hdrSec.classList.add("on"); } } });
    });
    // Na home, o primeiro trecho também tem nome: "Home"
    const homeHero = $("section.hero");
    ScrollTrigger.create({ start: 0, end: () => innerHeight * .6, onToggle: st => {
      if (!st.isActive) return;
      if (homeHero) { hdrSec.textContent = "Home"; hdrSec.classList.add("on"); } else hdrSec.classList.remove("on");
    } });
    if (homeHero && scrollY < innerHeight * .6) { hdrSec.textContent = "Home"; hdrSec.classList.add("on"); }
  }

  // ---------- Fotos: aberturas, cards da home, faixa do institucional ----------
  if (motion) {
    $$(".page-hero.photo .ph-media").forEach(m => {
      gsap.fromTo(m, { scale: 1.15 }, { scale: 1, duration: 2.4, ease: "expo.out" });
      gsap.to(m, { yPercent: 12, ease: "none", scrollTrigger: { trigger: m.parentElement, start: "top top", end: "bottom top", scrub: true } });
    });
    const grid = $(".hub-grid");
    if (grid) {
      const cards = $$(".hub-card", grid);
      gsap.set(cards, { y: 80, opacity: 0 });
      gsap.set($$(".hc-img", grid), { clipPath: "inset(100% 0 0 0)" });
      ScrollTrigger.batch(cards, {
        start: "top 88%", once: true,
        onEnter: batch => {
          gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.12 });
          gsap.to(batch.map(c => $(".hc-img", c)), { clipPath: "inset(0% 0 0 0)", duration: 1.3, ease: "expo.inOut", stagger: 0.12, delay: 0.15 });
        }
      });
    }
    // Sobre, Quem faz a Remo: a foto de fundo desliza de leve com a rolagem (v6.10)
    $$(".vis .vis-media").forEach(m => gsap.fromTo(m, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: m.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    $$(".contact-band .cb-media").forEach(m => {
      gsap.fromTo(m, { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: m.parentElement, start: "top bottom", end: "bottom bottom", scrub: true } });
    });
  }

  // ---------- Cards de segmentos e do meio ambiente entram em cascata ----------
  if (motion) {
    [".seg-grid", ".env-grid"].forEach(sel => {
      const g = $(sel);
      if (!g) return;
      const items = [...g.children];
      gsap.from(items, { y: 70, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: g, start: "top 85%" } });
    });
  }

  // ---------- Aberturas das páginas: mesmo movimento do hero principal ----------
  $$(".page-hero").forEach(ph => {
    if (!motion) return;
    gsap.from($$("h1 .line > span", ph), { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: 0.1 });
    gsap.from($$(".eyebrow, .crumbs", ph), { y: 20, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 });
    if ($(".h-sep", ph)) gsap.from($(".h-sep", ph), { scaleX: 0, duration: 1, ease: "expo.inOut", delay: 0.5 });
    if ($(".page-cue", ph)) gsap.fromTo($(".page-cue", ph), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "expo.out", delay: 0.9, clearProps: "opacity,visibility,transform" });
  });

  // ---------- Hero e aberturas: subtítulo com a mesma largura da linha grande do título ----------
  $$(".ph-home").forEach(box => {
    const bigLine = $(".h-big", box), lead = $(".ph-side .lead", box);
    if (!bigLine || !lead) return;
    // Deixa espaço à direita para o "Explore" quando a frase grande é muito longa
    const fit = () => { lead.style.width = Math.max(280, Math.round(bigLine.getBoundingClientRect().width)) + "px"; lead.style.maxWidth = innerWidth > 700 ? "calc(100% - 160px)" : "100%"; };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
    addEventListener("resize", fit);
  });

  // ---------- Palavra que troca por sinônimos (hero e aberturas) ----------
  $$(".swap[data-words]").forEach((swap, n) => {
    const WORDS = swap.dataset.words.split("|");
    let wi = 0;
    if (!motion || WORDS.length < 2) return;
    let busy = false;
    setTimeout(() => setInterval(() => {
      if (busy || document.hidden) return;
      busy = true;
      const sep = swap.closest(".ph-home, .ph-txt, .vis-in") && $(".h-sep", swap.closest(".ph-home, .ph-txt, .vis-in"));
      if (sep) gsap.to(sep, { width: 96, duration: 0.35, ease: "power2.out", yoyo: true, repeat: 1 });
      $$(".sw-word", swap).slice(0, -1).forEach(w => w.remove());
      wi = (wi + 1) % WORDS.length;
      const cur = $(".sw-word", swap);
      const next = document.createElement("span");
      next.className = "sw-word"; next.textContent = WORDS[wi]; pt(next);
      next.style.position = "absolute"; next.style.left = "0"; next.style.top = "0"; next.style.whiteSpace = "nowrap";
      swap.appendChild(next);
      gsap.timeline({ onComplete: () => { cur.remove(); next.style.position = ""; next.style.whiteSpace = ""; busy = false; } })
        .to(cur, { yPercent: -110, opacity: 0, duration: 0.6, ease: "expo.in" })
        .fromTo(next, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: "expo.out" }, 0.35)
        .to(swap, { width: () => next.offsetWidth, duration: 0.6, ease: "expo.inOut" }, 0.2)
        .set(swap, { clearProps: "width" });
    }, 3000), 1800 + n * 150);
  });

  // ---------- Atalhos do hero: os três nomes ficam à mostra e só um por vez vira botão; o destaque alterna ----------
  $$(".ph-jump").forEach(nav => {
    const links = $$(".pj", nav);
    let k = 0, hold = false;
    const pick = n => { k = n; links.forEach((a, i) => a.classList.toggle("on", i === n)); };
    links.forEach((a, n) => {
      a.addEventListener("focus", () => pick(n));
      if (finePointer) hoverIntent(a, () => pick(n));
    });
    nav.addEventListener("pointerenter", () => { hold = true; });
    nav.addEventListener("pointerleave", () => { hold = false; });
    // Mesmo ritmo da palavra do título, que troca a cada 3 s; para com o mouse em cima e com a aba oculta
    if (motion && links.length > 1) setInterval(() => { if (!hold && !document.hidden && !nav.contains(document.activeElement)) pick((k + 1) % links.length); }, 3000);
  });

  // ---------- Botões magnéticos ----------
  if (motion && finePointer) {
    $$(".btn").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: "power3.out" });
      });
      btn.addEventListener("pointerleave", () => gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }));
    });
  }

  // ---------- Escolha por onde começar: detalhes ----------
  if (motion && $(".hub-deco")) {
    gsap.from(".hub-deco .hd-blue", { scaleX: 0, duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: ".hub-head", start: "top 85%" } });
    gsap.from(".hub-dot", { scale: 0, rotate: 90, duration: 0.8, ease: "back.out(3)", delay: 0.5, scrollTrigger: { trigger: ".hub-head", start: "top 85%" } });
  }

  // ---------- Escolha por onde começar: cards em velocidades diferentes ----------
  if ($(".hub-grid") && motion) {
    gsap.matchMedia().add("(min-width: 901px)", () => {
      $$(".hub-grid .hub-card").forEach((c, k) => {
        const amt = [8, -6, 12][k % 3];
        gsap.fromTo(c, { yPercent: amt }, { yPercent: -amt, ease: "none", scrollTrigger: { trigger: ".hub-grid", start: "top bottom", end: "bottom top", scrub: 1 } });
      });
    });
  }

  // ---------- Hero: a seta de rolagem some quando a pessoa começa a rolar ----------
  const cue = $(".hero-scroll");
  if (cue) {
    const hideCue = y => cue.classList.toggle("gone", y > 40);
    if (lenis) lenis.on("scroll", e => hideCue(e.scroll)); else addEventListener("scroll", () => hideCue(scrollY), { passive: true });
  }

  // ---------- Hero e aberturas: "Explore" centralizado na altura do subtítulo ----------
  $$(".hero-inner > .hero-scroll, .ph-wrap > .hero-scroll").forEach(cueEl => {
    const leadEl = $(".ph-home .ph-side .lead", cueEl.parentElement);
    if (!leadEl) return;
    const alignCue = () => {
      // Desconta o deslocamento das animações de entrada para medir a posição final
      const ly = hasGsap ? (gsap.getProperty(leadEl, "y") || 0) : 0, cy = hasGsap ? (gsap.getProperty(cueEl, "y") || 0) : 0;
      const box = cueEl.parentElement.getBoundingClientRect(), l = leadEl.getBoundingClientRect(), c = cueEl.getBoundingClientRect();
      cueEl.style.bottom = Math.round(box.bottom - (l.bottom - ly) + (l.height - c.height) / 2) + "px";
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(alignCue);
    setTimeout(alignCue, 2600);
    addEventListener("resize", alignCue);
  });

  // ---------- Aberturas internas: "Explore" leva à próxima seção e some ao rolar ----------
  $$(".page-cue").forEach(pc => {
    const next = pc.closest("section").nextElementSibling;
    pc.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); if (next) scrollToEl(next); });
    const hide = y => pc.classList.toggle("gone", y > 40);
    if (lenis) lenis.on("scroll", e => hide(e.scroll)); else addEventListener("scroll", () => hide(scrollY), { passive: true });
  });

  // ---------- Footer: voltar ao topo ----------
  $$("[data-top]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault(); e.stopPropagation();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else scrollTo({ top: 0, behavior: "smooth" });
  }));

  // ---------- Esteira de seções: rolagem lateral presa à rolagem (desktop) ----------
  const railTrack = $(".rail:not(.rail-free) .rail-track");
  if (railTrack && motion) {
    gsap.matchMedia().add("(min-width: 901px)", () => {
      const dist = () => Math.max(0, railTrack.scrollWidth - innerWidth + 24);
      gsap.to(railTrack, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: railTrack.closest(".rail-pin"), start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    });
    gsap.from($$(".rail-card", railTrack), { y: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: railTrack, start: "top 85%" } });
  }


  // ---------- Rolagens (em ordem de página, para os pins calcularem certo) ----------
  if (motion) {
    // Progresso (barra superior no celular + trilho lateral no desktop)
    if ($("#progress")) gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });


    // Manifesto: o texto acende por trechos (até cada vírgula ou ponto), não palavra a palavra, e a fita de DNA
    // ao lado se monta no mesmo ritmo (data-build no canvas, lido pelo desenho da fita)
    const mf = $("#manifesto");
    if (mf) {
      mf.innerHTML = mf.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ");
      const words = $$(".w", mf), groups = [[]];
      words.forEach(w => { groups[groups.length - 1].push(w); if (/[.,;:]$/.test(w.textContent)) groups.push([]); });
      if (!groups[groups.length - 1].length) groups.pop();
      const dnaCv = $("#sobre canvas[data-molfix]");
      if (dnaCv) dnaCv.dataset.build = ".22";
      const mt = gsap.timeline({ scrollTrigger: { trigger: "#sobre", start: "top top", end: () => "+=" + innerHeight * .95, pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: sT => { if (dnaCv) dnaCv.dataset.build = (.22 + .78 * sT.progress).toFixed(3); } } });
      groups.forEach(g => mt.to(g, { opacity: 1, duration: 1, stagger: .06, ease: "power1.out" }, ">-0.35"));
      mt.to("#m-bar", { scaleX: 1, ease: "none", duration: mt.duration() }, 0);
    }

    // Títulos em linhas e revelação genérica (fora do hero)
    $$("[data-lines]").forEach(h => {
      if (h.closest(".hero") || h.closest(".page-hero")) return;
      gsap.from($$(".line > span", h), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: h, start: "top 85%" } });
    });
    $$("[data-reveal]").forEach(el => {
      if (el.closest(".hero")) return;
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });

    // Contadores
    $$("[data-count]").filter(el => !el.closest(".hero")).forEach(el => {
      const o = { v: 0 };
      gsap.to(o, { v: +el.dataset.count, duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" }, onUpdate: () => { el.textContent = Math.round(o.v); } });
    });

    // Seções horizontais fixas (somente desktop)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const undo = [];
      const steps = $("#steps");
      if (steps) {
        const dist = () => steps.scrollWidth - innerWidth;
        const cards = $$(".step", steps);
        // O grão: a linha acima das etapas enche com a rolagem e o grão anda de parada em parada
        const hsEl = $("#hscroll"), stops = $$("#gr-rail .gr-stop");
        hsEl.classList.add("gr-live"); undo.push(() => hsEl.classList.remove("gr-live"));
        const setStep = i => {
          stops.forEach((s, k) => s.classList.toggle("on", k <= i));
          cards.forEach((c, k) => c.classList.toggle("active", k === i));
          $("#step-count").textContent = `0${Math.min(i + 1, 4)} / 04`;
        };
        const tw = gsap.to(steps, {
          x: () => -dist(), ease: "none",
          scrollTrigger: {
            trigger: "#hscroll", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
            onUpdate: s => { hsEl.style.setProperty("--gp", s.progress.toFixed(4)); setStep(Math.min(cards.length - 1, Math.round(s.progress * (cards.length - 1)))); }
          }
        });
        setStep(0);
        // Clicar num card leva a esteira até ele
        const onClick = e => {
          const c = e.target.closest(".step");
          if (!c) return;
          const st = tw.scrollTrigger, i = cards.indexOf(c);
          lenis ? lenis.scrollTo(st.start + (st.end - st.start) * i / (cards.length - 1), { duration: 1.2 }) : scrollTo(0, st.start + (st.end - st.start) * i / (cards.length - 1));
        };
        steps.addEventListener("click", onClick);
        // ao sair do desktop o clique é desligado: sem isso ele se acumulava a cada troca de largura e dava erro
        undo.push(() => steps.removeEventListener("click", onClick));
      }
      return () => undo.forEach(f => f());
    });

    mm.add("(max-width: 900px)", () => {
      $$("#steps .step").forEach(c => ScrollTrigger.create({ trigger: c, start: "top 70%", end: "bottom 30%", toggleClass: "active" }));
    });

    // Selo ISO gira com a rolagem
    if ($("#qualidade")) gsap.to("#ring-g", { rotation: 200, transformOrigin: "50% 50%", ease: "none", scrollTrigger: { trigger: "#qualidade", start: "top bottom", end: "bottom top", scrub: true } });
    // Certificado ISO: a barra mostra em que ponto da vigência o certificado está hoje
    const life = $("#iso-life");
    if (life) {
      const a = +new Date(life.dataset.from), b = +new Date(life.dataset.to), f = Math.max(0, Math.min(1, (Date.now() - a) / (b - a)));
      if (Date.now() > b && $("#iso-status")) $("#iso-status").hidden = true;
      gsap.fromTo(life, { scaleX: 0 }, { scaleX: f, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: life, start: "top 88%" } });
      gsap.fromTo("#iso-card", { clipPath: "inset(100% 0 0 0 round 10px)", y: 50 }, { clipPath: "inset(0% 0 0 0 round 10px)", y: 0, duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: "#iso-card", start: "top 85%" } });
    }
    if ($("#seal")) gsap.from("#seal .core", { scale: 0.7, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: "#seal", start: "top 75%" } });

  } else {
    $$("[data-count]").forEach(el => { el.textContent = el.dataset.count; });
  }



  // ---------- Índice que abre ao clicar (Produtos e Tecnologias) ----------
  // Uma linha aberta por vez; altura animada; a foto (.mi-media) entra como cortina.
  function matAccordion(list) {
    if (motion) gsap.from($$(".mat-row", list), { y: 50, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: list, start: "top 85%" } });
    const refresh = () => { if (hasGsap) ScrollTrigger.refresh(); };
    const toggle = row => {
      const body = $(".mat-body", row), btn = $(".mat-head", row);
      const open = !row.classList.contains("open");
      $$(".mat-row.open", list).forEach(r => {
        if (r === row) return;
        r.classList.remove("open"); $(".mat-head", r).setAttribute("aria-expanded", "false");
        if (motion) gsap.to($(".mat-body", r), { height: 0, duration: 0.6, ease: "expo.inOut" }); else $(".mat-body", r).style.height = "0";
      });
      row.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open));
      if (!motion) { body.style.height = open ? "auto" : "0"; return; }
      if (open) {
        gsap.fromTo(body, { height: 0 }, { height: "auto", duration: 0.8, ease: "expo.inOut", onComplete: refresh });
        gsap.from($$(".grade, p, ul, .chip, .btn", body), { y: 24, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.03, delay: 0.2 });
        const media = $(".mi-media", body);
        if (media) gsap.fromTo(media, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "expo.inOut", delay: 0.15 });
      } else gsap.to(body, { height: 0, duration: 0.6, ease: "expo.inOut", onComplete: refresh });
    };
    list.addEventListener("click", e => { const h = e.target.closest(".mat-head"); if (h && list.contains(h)) toggle(h.closest(".mat-row")); });
  }

  // ---------- Materiais: índice interativo ----------
  const idx = $("#mat-index");
  if (idx) {
    idx.innerHTML = M.map((m, i) => `
      <li class="mat-row" data-id="${m.id}">
        <div class="mat-top">
          <button class="mat-head" type="button" aria-expanded="false">
            <span class="no"><i class="no-mol" aria-hidden="true"><b></b></i>${String(i + 1).padStart(2, "0")}</span><span class="nm">${m.name}</span><span class="fl">${m.full}</span>
            <span class="gc">${m.sheets} fichas</span><span class="pl">+</span>
          </button>
          <button class="mat-cmp" type="button" aria-pressed="false" data-cmp="${m.id}"><i aria-hidden="true"></i><span>Comparar</span></button>
        </div>
        <div class="mat-body"><div class="mat-inner">
          <div>
            <p>${m.desc}</p>
            <b style="font:12px var(--f-mono);text-transform:uppercase;letter-spacing:.08em;color:var(--slate)">Principais aplicações</b>
            <ul>${m.apps.map(a => `<li>${a}</li>`).join("")}</ul>
            <div>${m.traits.map(t => `<span class="chip">${t}</span>`).join("")}</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px">
              <a class="btn" href="produto?linha=${m.id}" data-cursor="Ver">Ver linha ${m.name} <span class="arr">→</span></a>
              <a class="btn ghost" href="contato?tipo=amostra">Solicitar amostra</a>
            </div>
          </div>
          <div>
            <div class="mono" style="color:var(--slate);margin-bottom:8px">GRADES EM DESTAQUE</div>
            <div class="grade-list">${m.grades.slice(0, 5).map(g => `<div class="grade"><div><b>${g[0]}</b><small>${g[1]}</small></div><a href="${(window.REMO_TDS || "") + g[2]}" target="_blank" rel="noopener">Ficha PDF ↓</a></div>`).join("")}</div>${m.grades.length > 5 ? `<a class="grade-more mono" href="produto?linha=${m.id}#grades-t">+ ${m.grades.length - 5} grades na página da linha →</a>` : ""}
          </div>
        </div></div>
      </li>`).join("");

    matAccordion(idx);
  }

  // ---------- Valores: visão centralizada no topo da seção escura ----------
  const vmi = $(".vm-intro");
  if (vmi && motion) {
    gsap.timeline({ scrollTrigger: { trigger: vmi, start: "top 80%" } })
      .from([$(".eyebrow", vmi)], { y: 16, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.08 })
      .from($$(".vm-h .mw > span", vmi), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.14 }, 0.1)
      .from($(".vm-vis", vmi), { y: 20, opacity: 0, duration: 0.9, ease: "expo.out" }, 0.55);
  }

  // ---------- Valores: missão como manifesto (travado na tela até a última palavra acender) ----------
  const mf2 = $("#mf2-text");
  if (mf2) {
    // Quebra em palavras, mantendo as palavras-chave (.kw) que ganham o sublinhado amarelo
    [...mf2.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const sp = document.createElement("span"); sp.className = "w"; sp.textContent = t; frag.append(sp);
        });
        n.replaceWith(frag);
      } else if (n.classList && n.classList.contains("kw")) {
        const ws = n.textContent.trim().split(/\s+/);
        n.textContent = "";
        ws.forEach((t, k) => { if (k) n.append(" "); const sp = document.createElement("span"); sp.className = "w"; sp.textContent = t; n.append(sp); });
      }
    });
    const words = $$(".w", mf2);
    if (!motion) { mf2.classList.add("lit"); }
    else {
      // a molécula ao fundo se monta no ritmo da leitura (começa com um pedaço pronto e fecha um pouco antes da última palavra)
      const molCv = $("#mf2 canvas[data-molfix]");
      if (molCv) molCv.dataset.build = ".2";
      const tl = gsap.timeline({ scrollTrigger: { trigger: "#mf2", start: "top top", end: () => "+=" + innerHeight * 1.4, pin: true, scrub: 0.6, invalidateOnRefresh: true, refreshPriority: 2,
        onUpdate: sT => { if (molCv) molCv.dataset.build = (.2 + .8 * Math.min(1, sT.progress / .92)).toFixed(3); } } });
      words.forEach((w, n) => {
        tl.to(w, { opacity: 1, duration: 0.1, ease: "none" }, n * 0.1);
      });
      tl.to("#mf2-bar", { scaleX: 1, ease: "none", duration: words.length * 0.1 }, 0);
    }
  }

  // ---------- Valores: compromisso ambiental (temas à esquerda, ficha à direita; troca ao passar o mouse, por toque ou sozinha a cada 7 s) ----------
  const env3 = $("#env3");
  if (env3) {
    const tabs = $$(".env3-tab", env3), panes = $$(".env3-p", env3), bgs = $$("#env-bg i"), wipe = $(".env3-wipe", env3), tabBox = $(".env3-tabs", env3), card = $(".env3-card", env3);
    const n = panes.length, DUR = 7, bars = tabs.map(b => $("i", b)), sep = $("#env-sep");
    let cur = 0, inView = false, hold = false, tl = null;
    // O 50% conta na primeira vez que o tema Energia aparece
    const count = p => {
      const c = $("[data-env-count]", p);
      if (!c || c.dataset.done) return;
      c.dataset.done = "1";
      if (!motion) { c.textContent = c.dataset.envCount; return; }
      const o = { v: 0 };
      gsap.to(o, { v: +c.dataset.envCount, duration: 1.6, ease: "power3.out", onUpdate: () => { c.textContent = Math.round(o.v); } });
    };
    // Barra de tempo no tema ativo; ao encher, passa para o próximo. Para quando a seção sai da tela ou o mouse está em cima
    const run = () => {
      if (!motion) return;
      gsap.killTweensOf(bars); gsap.set(bars, { scaleX: 0 });
      if (!inView || hold) return;
      gsap.to(bars[cur], { scaleX: 1, duration: DUR, ease: "none", onComplete: () => show((cur + 1) % n) });
    };
    const show = i => {
      if (i === cur) { run(); return; }
      const from = panes[cur], to = panes[i];
      cur = i;
      tabs.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i ? "true" : "false"); });
      bgs.forEach((b, k) => b.classList.toggle("on", k === i));
      // O separador sob o título muda de tamanho a cada tema, como o do hero muda a cada foto
      if (sep) motion ? gsap.to(sep, { width: 44 + i * 30, duration: .9, ease: "expo.inOut" }) : (sep.style.width = 44 + i * 30 + "px");
      if (tabBox.scrollWidth > tabBox.clientWidth) tabBox.scrollTo({ left: tabs[i].offsetLeft - tabBox.offsetLeft - 24, behavior: "smooth" });
      if (tl) tl.progress(1);
      if (!motion) { from.classList.remove("on"); to.classList.add("on"); count(to); return; }
      // A ficha atual sai para a esquerda, uma linha amarela cruza o topo e o conteúdo novo entra em cascata pela direita
      const kids = [...$(".env2-body", to).children];
      tl = gsap.timeline({ onComplete: () => { gsap.set([from, wipe, ...kids], { clearProps: "all" }); tl = null; } })
        .to(from, { autoAlpha: 0, x: -32, duration: .32, ease: "power2.in" })
        .fromTo(wipe, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: .42, ease: "expo.inOut" }, 0)
        .add(() => {
          // A ficha tem a altura do próprio conteúdo: a altura anima da ficha que sai para a que entra
          const h0 = card.offsetHeight;
          from.classList.remove("on"); to.classList.add("on"); count(to);
          const h1 = card.offsetHeight;
          if (h0 !== h1) gsap.fromTo(card, { height: h0 }, { height: h1, duration: .6, ease: "expo.inOut", clearProps: "height" });
        })
        .set(wipe, { transformOrigin: "100% 50%" })
        .to(wipe, { scaleX: 0, duration: .55, ease: "expo.inOut" })
        .fromTo(kids, { x: 48, opacity: 0 }, { x: 0, opacity: 1, duration: .75, ease: "expo.out", stagger: .07 }, "<");
      run();
    };
    // Passar o mouse num tema já troca (como na lista dos valores, logo acima); o toque e o teclado trocam pelo clique
    tabs.forEach((b, k) => {
      b.addEventListener("click", () => show(k));
      hoverIntent(b, () => show(k));
    });
    if (finePointer) [tabBox, $(".env3-card", env3)].forEach(el => {
      el.addEventListener("pointerenter", () => { hold = true; run(); });
      el.addEventListener("pointerleave", () => { hold = false; run(); });
    });
    if (window.IntersectionObserver) new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) count(panes[cur]); run(); }, { threshold: 0.35 }).observe(env3);
    else { inView = true; run(); }
    document.addEventListener("visibilitychange", () => { hold = document.hidden; run(); });
  }

  // ---------- Valores: a lista avança com a rolagem e o card claro troca (desktop); no celular, lista aberta ----------
  const vr = $("#vr");
  if (vr) {
    const items = $$(".vr-item", vr), ticks = $$(".vr-card .vr-ticks i", vr);
    // Celular: esteira que se arrasta com o dedo (sem rolagem automática); o próximo card aparece na borda direita
    const sw = $(".vr-sw", vr);
    if (sw) {
      const track = $(".vr-sw-track", sw), swCur = $("#vr-sw-cur"), swTicks = $$(".vr-sw-ticks i", sw);
      items.forEach(b => {
        const d = b.dataset, c = document.createElement("article");
        c.className = "vr-sc";
        c.innerHTML = `<div class="vr-media" role="img" aria-label="${d.short}" style="background-image:url(assets/img/vr-${d.no}.webp)"></div>
          <div class="vr-cota" aria-hidden="true"><i></i><span>Valor ${d.no} / 10 · ${d.short}</span></div>
          <h3 class="vr-title">${$(".vr-nm", b).textContent}</h3>
          <span class="h-sep vr-sep" aria-hidden="true" style="width:${36 + (+d.no) * 12}px"></span>
          <span class="vr-lbl">Na prática</span>
          <p class="vr-proof">${d.proof}</p>`;
        track.appendChild(c);
      });
      const cards = $$(".vr-sc", track);
      let si = -1;
      const upd = () => {
        const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
        const n = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / step)));
        if (n === si) return;
        si = n;
        swCur.textContent = String(n + 1).padStart(2, "0");
        swTicks.forEach((t, k) => t.classList.toggle("on", k <= n));
      };
      upd();
      track.addEventListener("scroll", () => { upd(); sw.classList.add("used"); }, { passive: true });
    }
    // Tabela periódica dos valores (desktop): cada valor é uma célula com número, símbolo e nome curto
    const SYM = { "Integridade": "In", "Indústria brasileira": "Ib", "Ética": "Ét", "Compromisso": "Co", "Agilidade": "Ag", "Eficiência": "Ef", "Confiança": "Cf", "Flexibilidade": "Fl", "Qualidade": "Qu", "Persistência": "Pe" };
    items.forEach(b => {
      const sy = document.createElement("span"), sh = document.createElement("span");
      sy.className = "vr-sym"; sy.setAttribute("aria-hidden", "true"); sy.textContent = SYM[b.dataset.short] || b.dataset.short.slice(0, 2);
      sh.className = "vr-sh"; sh.setAttribute("aria-hidden", "true"); sh.textContent = b.dataset.short;
      b.append(sy, sh);
    });
    const title = $("#vr-title"), proof = $("#vr-proof"), cota = $("#vr-cota"), cur = $("#vr-cur");
    const media = $("#vr-media"), card = $(".vr-card", vr), inner = $(".vr-in", vr), wipe = $(".vr-wipe", vr), ind = $(".vr-ind", vr), list = $(".vr-list", vr);
    let i = 0, tl = null;
    const live = card && card.hasAttribute("aria-live") ? card : null;
    // O separador sob o título cresce a cada valor, como uma barra de progresso (mesma ideia do compromisso ambiental)
    const vsep = $("#vr-sep");
    // Troca automática a cada 6 s (barra de progresso no card); pausa no hover/foco e fora da tela
    const bar = $("#vr-bar"), desk = matchMedia("(min-width: 901px)");
    let visible = false, paused = false, tw = null;
    const run = () => {
      if (!motion || !bar) return;
      if (tw) tw.kill();
      gsap.set(bar, { scaleX: 0 });
      tw = gsap.to(bar, { scaleX: 1, duration: 6, ease: "none", paused: !visible || paused || !desk.matches, onComplete: () => { if (live) live.setAttribute("aria-live", "off"); show((i + 1) % items.length); } });
    };
    const sync = () => { if (tw) (visible && !paused && desk.matches) ? tw.resume() : tw.pause(); };
    // Indicador que desliza até o valor ativo na lista
    const moveInd = (anim = true) => {
      const li = items[i].parentElement;
      const v = { y: li.offsetTop, height: li.offsetHeight };
      if (anim && motion) gsap.to(ind, { ...v, duration: 0.7, ease: "expo.out", overwrite: true });
      else if (hasGsap) gsap.set(ind, v);
      else { ind.style.transform = `translateY(${v.y}px)`; ind.style.height = v.height + "px"; }
    };
    const show = n => {
      if (n === i) return;
      const dir = n > i ? 1 : -1;
      i = n;
      const b = items[i], d = b.dataset;
      items.forEach((x, k) => { x.classList.toggle("on", k === i); x.setAttribute("aria-pressed", String(k === i)); });
      ticks.forEach((t, k) => t.classList.toggle("on", k <= i));
      moveInd();
      run();
      const set = () => { if (vsep) gsap.to(vsep, { width: 36 + (+d.no) * 12, duration: .9, ease: "expo.inOut" }); title.textContent = $(".vr-nm", b).textContent; proof.textContent = d.proof; cota.textContent = `Valor ${d.no} / 10 · ${d.short}`; if (cur) cur.textContent = d.no; if (media) { media.style.backgroundImage = `url(assets/img/vr-${d.no}.webp)`; media.setAttribute("aria-label", d.short); } };
      if (!motion) { set(); return; }
      // Troca do card: conteúdo sai na direção da rolagem, uma cortina Navy cruza o card, o novo conteúdo entra e o card balança de leve
      if (tl) tl.progress(1).kill();
      tl = gsap.timeline()
        .to(inner, { yPercent: -10 * dir, opacity: 0, duration: 0.28, ease: "power2.in" }, 0)
        .fromTo(wipe, { scaleX: 0, transformOrigin: dir > 0 ? "0% 50%" : "100% 50%" }, { scaleX: 1, duration: 0.32, ease: "expo.in" }, 0)
        .add(set)
        .set(wipe, { transformOrigin: dir > 0 ? "100% 50%" : "0% 50%" })
        .to(wipe, { scaleX: 0, duration: 0.6, ease: "expo.out" })
        .fromTo(inner, { yPercent: 12 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.85, ease: "expo.out" }, "<0.05")
        .fromTo($$(".vr-cota, .vr-title, .vr-sep, .vr-lbl, .vr-proof", inner), { y: 22 * dir }, { y: 0, duration: 0.9, ease: "expo.out", stagger: 0.05 }, "<")
        .fromTo(card, { rotation: 0.8 * dir, y: 14 * dir }, { rotation: 0, y: 0, duration: 1.1, ease: "elastic.out(1, 0.55)" }, 0);
    };
    ticks[0].classList.add("on");
    moveInd(false);
    addEventListener("resize", () => moveInd(false));
    // O usuário escolhe: clique, ou passar o mouse com intenção (rolar a página com o cursor parado em cima não troca)
    items.forEach((b, n) => {
      // Troca pedida pela pessoa é anunciada ao leitor de tela; a troca automática, não
      b.addEventListener("click", () => { if (live) live.setAttribute("aria-live", "polite"); show(n); });
      if (finePointer) hoverIntent(b, () => show(n));
    });
    const grid = $(".vr-grid", vr);
    grid.addEventListener("mouseenter", () => { paused = true; sync(); });
    grid.addEventListener("mouseleave", () => { paused = grid.contains(document.activeElement); sync(); });
    grid.addEventListener("focusin", () => { paused = true; sync(); });
    grid.addEventListener("focusout", e => { if (!grid.contains(e.relatedTarget)) { paused = false; sync(); } });
    if (desk.addEventListener) desk.addEventListener("change", sync);
    // Card com altura fixa (a do maior valor): nada muda de tamanho ao trocar
    const fit = () => {
      const b = items[i];
      [[title, x => $(".vr-nm", x).textContent, $(".vr-nm", b).textContent], [proof, x => x.dataset.proof, b.dataset.proof]].forEach(([node, get, now]) => {
        node.style.minHeight = "0";
        let max = 0;
        items.forEach(x => { node.textContent = get(x); max = Math.max(max, node.offsetHeight); });
        node.textContent = now; node.style.minHeight = max + "px";
      });
      moveInd(false);
    };
    fit();
    if (document.fonts) document.fonts.ready.then(fit);
    let fitT; addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(fit, 150); });
    if (motion) {
      run();
      ScrollTrigger.create({ trigger: vr, start: "top 75%", end: "bottom 25%", onToggle: s => { visible = s.isActive; sync(); } });
      gsap.timeline({ scrollTrigger: { trigger: vr, start: "top 80%" } })
        .fromTo($$(".vr-list li:not(.vr-ind)", vr), { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.04 }, 0.1)
        .fromTo(card, { clipPath: "inset(100% 0 0 0 round 10px)", y: 60 }, { clipPath: "inset(0% 0 0 0 round 10px)", y: 0, duration: 1.3, ease: "expo.inOut" }, 0.2)
        .from($$(".vr-cota, .vr-title, .vr-lbl, .vr-proof, .vr-foot", card), { y: 30, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.07 }, 0.8);
    }
  }

  // ---------- Produtos: comparar até 3 linhas a partir do índice ----------
  if (idx) {
    const PROPS = [["impacto", "Resistência ao impacto"], ["chama", "Anti-chama"], ["transparencia", "Transparência"], ["temperatura", "Alta temperatura"], ["rigidez", "Rigidez"], ["uv", "Uso externo (UV)"]];
    const SEGN = { automotivo: "Automotivo", eletro: "Eletroeletrônicos", "linha-branca": "Linha branca", construcao: "Construção civil", embalagens: "Embalagens e cosméticos" };
    const MAX = 3;
    let picked = [];
    document.body.insertAdjacentHTML("beforeend", `
      <div class="cmp-bar-fix" id="cmp-bar" aria-live="polite">
        <span class="cb-lbl mono">Comparar</span><div class="cb-chips" id="cb-chips"></div>
        <span class="cb-msg mono" id="cb-msg"></span>
        <button type="button" class="cb-clear mono" id="cb-clear">Limpar</button>
        <button type="button" class="btn sm cb-go" id="cb-go">Comparar <span class="arr">→</span></button>
      </div>
      <div class="cmp-drawer" id="cmp-drawer" role="dialog" aria-modal="true" aria-labelledby="cd-title" hidden>
        <div class="cd-scrim" data-close></div>
        <div class="cd-panel" tabindex="-1">
          <div class="cd-head"><h3 id="cd-title">Comparação</h3><button type="button" class="cd-x" data-close aria-label="Fechar">×</button></div>
          <div class="cd-body" id="cd-body" data-lenis-prevent></div>
          <p class="cd-foot mono">A indicação final é sempre validada pela equipe técnica.</p>
        </div>
      </div>`);
    const bar = $("#cmp-bar"), chips = $("#cb-chips"), msg = $("#cb-msg"), go = $("#cb-go"), drawer = $("#cmp-drawer"), panel = $(".cd-panel", drawer);
    const sync = () => {
      $$(".mat-cmp", idx).forEach(b => { const on = picked.includes(b.dataset.cmp); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); $("span", b).textContent = on ? "Comparando" : "Comparar"; });
      chips.innerHTML = picked.map(id => `<button type="button" class="cb-chip" data-rm="${id}" aria-label="Tirar ${M.find(m => m.id === id).name}">${M.find(m => m.id === id).name}<b aria-hidden="true">×</b></button>`).join("");
      go.disabled = picked.length < 2;
      go.firstChild.textContent = `Comparar (${picked.length}) `;
      bar.classList.toggle("show", picked.length > 0);
    };
    const say = t => { msg.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { msg.textContent = ""; }, 2600); };
    idx.addEventListener("click", e => {
      const b = e.target.closest(".mat-cmp");
      if (!b) return;
      const id = b.dataset.cmp;
      if (picked.includes(id)) picked = picked.filter(x => x !== id);
      else if (picked.length >= MAX) { say("Máximo de 3 linhas"); return; }
      else picked.push(id);
      if (picked.length === 1) say("Marque mais uma para comparar");
      sync();
    });
    chips.addEventListener("click", e => { const c = e.target.closest("[data-rm]"); if (c) { picked = picked.filter(x => x !== c.dataset.rm); sync(); } });
    $("#cb-clear").addEventListener("click", () => { picked = []; sync(); });
    let lastFocus = null;
    const close = () => {
      if (drawer.hidden) return;
      drawer.classList.remove("open");
      setTimeout(() => { drawer.hidden = true; }, 450);
      if (lenis) lenis.start();
      if (lastFocus) lastFocus.focus();
    };
    go.addEventListener("click", () => {
      if (picked.length < 2) return;
      const L = picked.map(id => M.find(m => m.id === id));
      const row = (label, f) => `<tr><th scope="row">${label}</th>${L.map(m => `<td>${f(m)}</td>`).join("")}</tr>`;
      $("#cd-body").innerHTML = `<table class="cd-table">
        <thead><tr><td></td>${L.map(m => `<th scope="col"><b>${m.name}</b><small>${m.full}</small></th>`).join("")}</tr></thead>
        <tbody>
          ${PROPS.map(([k, label]) => row(label, m => m.props.includes(k) ? '<span class="ok" aria-label="Atende">✓</span>' : '<span class="no" aria-label="Não indicado">–</span>')).join("")}
          ${row("Segmentos", m => m.segments.map(x => SEGN[x]).join(", "))}
          ${row("Grades e fichas", m => `${m.grades.length} grades · ${m.sheets} fichas`)}
          ${row("", m => `<a class="cd-link" href="produto?linha=${m.id}">Ver ${m.name} →</a>`)}
        </tbody></table>`;
      lastFocus = document.activeElement;
      drawer.hidden = false;
      requestAnimationFrame(() => { drawer.classList.add("open"); panel.focus(); });
      if (lenis) lenis.stop();
    });
    drawer.addEventListener("click", e => { if (e.target.closest("[data-close]")) close(); });
    addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    sync();
  }

  // ---------- Onde atuamos: "Um dia com a Remo" em seis cenas presas à rolagem ----------
  // A rolagem troca de cena e faz o relógio correr; o vídeo da cena ativa toca sozinho, em laço (não é a rolagem que avança os quadros).
  // Peso: a página abre só com as fotos; cada vídeo é baixado quando a cena chega (e o da cena seguinte, adiantado); um toca por vez.
  const day2 = $(".day2");
  if (day2) {
    const pinEl = $(".day2-pin", day2), scenes = $$(".d2-scene", day2), n = scenes.length;
    const mins = scenes.map(sc => { const [h, m] = sc.dataset.time.split(":"); return +h * 60 + +m; });
    // Movimento reduzido ou economia de dados: ficam só as fotos
    const lite = reduced || !!(navigator.connection && navigator.connection.saveData);
    const vid = i => scenes[i] ? $("video", scenes[i]) : null;
    const load = i => {
      const v = vid(i);
      if (!v || lite || v.getAttribute("src") || !v.dataset.src) return;
      v.addEventListener("playing", () => v.classList.add("ready"), { once: true });
      v.src = v.dataset.src; v.load();
    };
    const play = i => { const v = vid(i); if (v && v.getAttribute("src")) { const p = v.play(); if (p) p.catch(() => {}); } };
    const pauseAll = except => scenes.forEach((sc, k) => { const v = vid(k); if (v && k !== except && !v.paused) v.pause(); });
    // Hero e palco no mesmo bloco preso: o primeiro trecho da rolagem desliza o hero para a esquerda e traz o palco pela direita
    const stage = day2.closest(".day-stage"), heroEl = stage ? $(".page-hero", stage) : null;
    if (motion) {
      day2.classList.add("live");
      if (stage) stage.classList.add("live");
      const hud = document.createElement("div");
      hud.className = "wrap d2-hud";
      hud.innerHTML = `<div class="eyebrow">Aplicações por segmento</div><div class="d2-clock" aria-hidden="true"><b id="d2-clock">${scenes[0].dataset.time}</b></div>
        <ol class="d2-rail">${scenes.map((sc, i) => `<li><button type="button" data-i="${i}" aria-label="Cena das ${sc.dataset.time}: ${$(".d2-title", sc).textContent}"><i></i>${sc.dataset.time}</button></li>`).join("")}</ol>
        <div class="d2-prog" aria-hidden="true"><i id="d2-prog"></i></div>`;
      pinEl.append(hud);
      const clock = $("#d2-clock", hud), btns = $$(".d2-rail button", hud), prog = $("#d2-prog", hud);
      let cur = -1, seen = false, inView = false, entered = !stage;
      const see = () => { const v = inView && entered; if (v === seen) return; seen = v; if (seen) { load(cur); load(cur + 1); play(cur); } else pauseAll(-1); };
      const show = i => {
        if (i === cur) return;
        cur = i;
        scenes.forEach((sc, k) => sc.classList.toggle("on", k === i));
        btns.forEach((b, k) => { b.classList.toggle("on", k === i); b.classList.toggle("done", k < i); });
        pauseAll(i);
        // só baixa vídeo quando o palco está perto da tela
        if (seen) { load(i); load(i + 1); }
        if (seen) play(i);
      };
      // T = trecho da transição lateral (em telas de rolagem); S = trecho de cada cena
      const T = stage ? .6 : 0, S = .85, p1 = T / (T + n * S);
      const slide = p => {
        if (!stage) return;
        const e = Math.min(1, p / p1), k = e * e * (3 - 2 * e);
        heroEl.style.transform = `translate3d(${-k * 100}%, 0, 0)`;
        day2.style.transform = `translate3d(${(1 - k) * 100}%, 0, 0)`;
        stage.style.setProperty("--seam", Math.min(1, 4 * k * (1 - k) * 1.4).toFixed(3));
        entered = k > .02; see();
      };
      const st = ScrollTrigger.create({
        trigger: stage || pinEl, start: "top top", end: () => "+=" + Math.round(innerHeight * (T + n * S)), pin: true, invalidateOnRefresh: true,
        onUpdate: sT => {
          slide(sT.progress);
          const q = Math.max(0, (sT.progress - p1) / (1 - p1));
          const f = Math.min(n - .0001, q * n), i = Math.floor(f), fr = f - i;
          show(i);
          // o relógio fica parado no horário da cena e só corre no trecho final, até o horário da cena seguinte
          const run = Math.max(0, (fr - .72) / .28), t = Math.round(mins[i] + ((mins[i + 1] || mins[i]) - mins[i]) * run * run);
          clock.textContent = String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
          prog.style.transform = `scaleX(${q})`;
        }
      });
      show(0); slide(0);
      // "Explore" do hero leva ao começo das cenas (o destino padrão seria a seção seguinte, que aqui está dentro do bloco preso)
      const cue2 = heroEl && $(".page-cue", heroEl);
      if (cue2) cue2.addEventListener("click", e => {
        e.preventDefault(); e.stopImmediatePropagation();
        const y = st.start + (st.end - st.start) * (p1 + (1 - p1) * (.4 / n));
        lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: "smooth" });
      }, true);
      const goScene = i => {
        const y = st.start + (st.end - st.start) * (p1 + (1 - p1) * ((i + .5) / n));
        lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: "smooth" });
      };
      btns.forEach((b, i) => b.addEventListener("click", () => goScene(i)));
      // Prévia das cenas no hero: cada miniatura leva direto à sua cena
      $$(".day-prev [data-i]", stage || document).forEach(a => a.addEventListener("click", e => { e.preventDefault(); goScene(+a.dataset.i); }));
      // Fora da tela nenhum vídeo toca
      new IntersectionObserver(([en]) => { inView = en.isIntersecting; see(); }, { rootMargin: "200px 0px" }).observe(stage || day2);
    } else if (!lite) {
      // Sem animação mas com vídeo permitido (GSAP ausente): as cenas ficam empilhadas e cada vídeo toca quando a cena está na tela
      const io2 = new IntersectionObserver(es => es.forEach(en => { const i = scenes.indexOf(en.target); if (en.isIntersecting) { load(i); play(i); } else { const v = vid(i); if (v) v.pause(); } }), { threshold: .35 });
      scenes.forEach(sc => io2.observe(sc));
    }
  }

  // ---------- História: resumo da Remo em mosaico vivo (prévias que se mexem só quando o bloco está na tela) ----------
  // Tecnologias: vitrine dos efeitos especiais. Passa sozinha (a barra da miniatura ativa marca o tempo);
  // para com o mouse em cima ou fora da tela; o clique ou o mouse numa miniatura pula para o efeito.
  const fxs = $("#fxs");
  if (fxs) {
    const th = $$(".fxs-t", fxs), ps = $$(".fxs-p", fxs), ms = $$(".fxs-media i", fxs), box = $(".fxs-thumbs", fxs);
    let cur = 0;
    const go = i => {
      cur = (i + th.length) % th.length;
      th.forEach((b, k) => { b.classList.toggle("on", k === cur); b.setAttribute("aria-pressed", k === cur); });
      ps.forEach((p, k) => p.classList.toggle("on", k === cur)); ms.forEach((m, k) => m.classList.toggle("on", k === cur));
      if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: th[cur].offsetLeft - box.offsetLeft - 16, behavior: reduced ? "auto" : "smooth" });
    };
    th.forEach((b, k) => { b.addEventListener("click", () => go(k)); if (finePointer) b.addEventListener("mouseenter", () => { if (k !== cur) go(k); }); $("em", b).addEventListener("animationend", () => go(k + 1)); });
    if (!reduced && "IntersectionObserver" in window) new IntersectionObserver(([en]) => fxs.classList.toggle("live", en.isIntersecting), { threshold: .25 }).observe(fxs);
  }

  // Tecnologias: faixa única com os 12 ícones do laboratório. As setas passam a faixa, os atalhos levam ao grupo
  // e o atalho ativo acompanha a rolagem.
  const icr = $("#icr");
  if (icr) {
    const tr = $(".icr-track", icr), its = $$(".ic", tr), tbs = $$(".icr-tab", icr), prev = $(".icr-prev", icr), next = $(".icr-next", icr);
    const to = x => tr.scrollTo({ left: x, behavior: reduced ? "auto" : "smooth" });
    const sync = () => {
      const x = tr.scrollLeft, max = tr.scrollWidth - tr.clientWidth, mid = x + tr.clientWidth * .35;
      let g = 0; its.forEach(it => { if (it.offsetLeft - tr.offsetLeft <= mid) g = +it.dataset.g; });
      if (x >= max - 2) g = +its[its.length - 1].dataset.g;
      tbs.forEach((b, k) => { b.classList.toggle("on", k === g); b.setAttribute("aria-pressed", k === g); });
      prev.disabled = x <= 2; next.disabled = x >= max - 2;
    };
    prev.addEventListener("click", () => to(tr.scrollLeft - tr.clientWidth * .8));
    next.addEventListener("click", () => to(tr.scrollLeft + tr.clientWidth * .8));
    tbs.forEach(b => b.addEventListener("click", () => { const f = its.find(it => it.dataset.g === b.dataset.g); to(f.offsetLeft - tr.offsetLeft); }));
    tr.addEventListener("scroll", sync, { passive: true }); addEventListener("resize", sync); sync();
  }

  // Tecnologias: os desenhos da bancada de ensaios só se mexem com a bancada na tela
  const tbGrid = $("#tb-grid");
  if (tbGrid && !reduced) new IntersectionObserver(([en]) => tbGrid.classList.toggle("live", en.isIntersecting), { threshold: .08 }).observe(tbGrid);

  // ---------- História (v6.06): duas esteiras presas à rolagem em sentidos opostos ----------
  // "A Remo em resumo" anda para a direita (os painéis entram pela esquerda); a linha do tempo anda para a esquerda.
  // Só no desktop e com movimento; no celular cada esteira rola de lado com o dedo.
  const hxAll = $$(".hx");
  if (hxAll.length && motion) {
    const hxMM = gsap.matchMedia();
    hxMM.add("(min-width: 901px)", () => {
      const hdrEl = $(".site-header"), pinTop = () => (hdrEl ? hdrEl.offsetHeight : 64), undoHx = [];
      hxAll.forEach(sec => {
        const pin = $(".hx-pin", sec), view = $(".hx-view", sec), track = $(".hx-track", sec), cards = $$(".hx-card", track);
        const right = track.dataset.dir === "right", wide = cards[0].classList.contains("hx-rs"), bar = $(".hx-bar i", sec), count = $(".hx-count", sec);
        sec.classList.add("hx-live");
        view.scrollLeft = 0;
        const dist = () => Math.max(0, track.scrollWidth - view.clientWidth);
        // v6.08: o foco segue o avanço da esteira (do primeiro ao último painel), não a posição na tela.
        // Assim o trilho termina encostado na margem, sem sobra em branco para o último marco "chegar" ao foco.
        let tw = null;
        const focus = () => {
          const best = Math.round((tw ? tw.progress() : 0) * (cards.length - 1));
          cards.forEach((c, i) => c.classList.toggle("on", i === best));
          if (count) count.textContent = String(best + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
        };
        tw = gsap.fromTo(track, { x: () => (right ? -dist() : 0) }, {
          x: () => (right ? 0 : -dist()), ease: "none",
          // o foco e a barra seguem a posição real do trilho (a rolagem tem suavização, então o trilho chega depois)
          onUpdate() { if (bar) bar.style.setProperty("--hx-k", this.progress().toFixed(3)); focus(); },
          scrollTrigger: {
            trigger: pin, start: () => "top " + pinTop(), end: () => "+=" + dist() * (wide ? .7 : 1), pin: true, scrub: 1, invalidateOnRefresh: true,
            onRefresh: focus
          }
        });
        focus();
        undoHx.push(() => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gsap.set(track, { clearProps: "transform" }); sec.classList.remove("hx-live"); cards.forEach(c => c.classList.remove("on")); });
      });
      // Estas esteiras são criadas depois das outras seções presas (a esteira "Continue explorando" vem abaixo na página):
      // reordena pela posição na página e recalcula, senão a seção de baixo prende no lugar errado e fica por cima
      ScrollTrigger.sort(); ScrollTrigger.refresh();
      return () => undoHx.forEach(f => f());
    });
  }
  // ---------- Formulário ----------
  const form = $("#contact-form");
  if (form) {
    // Os campos mudam conforme o assunto; ?tipo= (e ?doc=) na URL chegam com o assunto já escolhido
    const tipo = $("#tipo"), sets = $$("[data-for]", form), msg = $("#msg"), pre = $("#prefill"), q = new URLSearchParams(location.search);
    const HINT = { "amostra": "Aplicação da peça, processo, resina atual e acabamento desejado…", "sob-medida": "Exigências técnicas: impacto, temperatura, UV, chama, aparência, normas…", "cotacao": "Cor, embalagem, local de entrega e prazo desejado…", "documentacao": "Conte para que precisa do documento (auditoria, homologação, cadastro)…", "suporte": "Descreva o que está acontecendo no processo ou na peça…", "outro": "Como podemos ajudar?" };
    const syncTipo = () => {
      sets.forEach(s => { const on = s.dataset.for === tipo.value; s.hidden = !on; $$("input, select, textarea", s).forEach(f => { f.disabled = !on; }); });
      if (msg) msg.placeholder = HINT[tipo.value] || HINT.outro;
    };
    const has = (sel, v) => sel && [...sel.options].some(o => o.value === v);
    const t = q.get("tipo"), d = q.get("doc"), docSel = $("#doc");
    if (has(tipo, t)) {
      tipo.value = t;
      if (t === "documentacao" && has(docSel, d)) docSel.value = d;
      if (pre) { $("#prefill-txt").textContent = "Assunto já escolhido: " + (t === "documentacao" && has(docSel, d) ? docSel.selectedOptions[0].textContent : tipo.selectedOptions[0].textContent); pre.classList.add("show"); }
    }
    if (tipo) { tipo.addEventListener("change", () => { if (pre) pre.classList.remove("show"); syncTipo(); }); syncTipo(); }
    // Envio pelo e-mail da própria pessoa (v6.16): o site monta a mensagem e abre o e-mail dela já preenchido
    // (Gmail, Outlook ou o programa de e-mail do computador). Nada passa pelo servidor do site.
    const ok = $("#form-ok"), btn = $('button[type="submit"]', form);
    const MAIL = "remo@remopolimeros.com.br";
    // Validação própria: campo só com espaços não vale; e-mail precisa de domínio com ponto (nome@empresa.com.br)
    const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
    const box = el => el.type === "checkbox" ? el.parentElement : el.closest(".field");
    const check = el => {
      let bad = false;
      if (el.type === "checkbox") bad = !el.checked;
      else if (!el.value.trim()) bad = true;
      else if (el.type === "email") bad = !EMAIL.test(el.value.trim());
      el.setCustomValidity(bad ? "invalido" : "");
      el.setAttribute("aria-invalid", String(bad));
      box(el).classList.toggle("bad", bad);
      return !bad;
    };
    const fields = $$("[required]", form).filter(el => el.tagName !== "SELECT");
    fields.forEach(el => el.addEventListener(el.type === "checkbox" ? "change" : "input", () => {
      if (el.getAttribute("aria-invalid") === "true") check(el);
    }));
    // Painel com as opções de envio, logo abaixo do botão
    const pane = document.createElement("div");
    pane.className = "form-mail"; pane.id = "form-mail"; pane.hidden = true;
    pane.setAttribute("role", "region"); pane.setAttribute("aria-label", "Enviar pelo seu e-mail");
    pane.innerHTML = `<p class="fm-t">Sua mensagem está pronta. Escolha onde você usa e-mail para enviar à Remo:</p>
      <div class="fm-btns">
        <a class="btn ghost sm fm-b" data-via="gmail" target="_blank" rel="noopener"><svg class="fm-ic" viewBox="52 42 88 66" aria-hidden="true"><path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/><path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/></svg><span>Gmail</span></a>
        <a class="btn ghost sm fm-b" data-via="outlook" target="_blank" rel="noopener"><svg class="fm-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="4" width="13" height="16" rx="2" fill="#28a8ea"/><path d="M9 6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v5H9z" fill="#0078d4"/><path d="M9 14l6.5 4L22 14v4a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z" fill="#14447d" opacity=".55"/><rect x="2" y="6" width="12" height="12" rx="2" fill="#0364b8"/><ellipse cx="8" cy="12" rx="2.9" ry="3.3" fill="none" stroke="#fff" stroke-width="1.8"/></svg><span>Outlook</span></a>
        <a class="btn ghost sm fm-b" data-via="app">Outro</a>
        <button class="btn ghost sm fm-b" type="button" data-via="copy">Copiar mensagem</button>
      </div>
      <p class="fm-note">Confira e clique em <b>Enviar</b> no seu e-mail. Se preferir, escreva para <a href="mailto:${MAIL}">${MAIL}</a>.</p>`;
    (ok || btn).insertAdjacentElement("afterend", pane);
    // v6.19: no celular, o aplicativo de e-mail do aparelho vem primeiro (Gmail e Outlook abrem a versão web)
    if (matchMedia("(max-width: 760px)").matches) { const app = $('[data-via="app"]', pane); app.textContent = "Aplicativo de e-mail"; app.parentElement.prepend(app); }
    const label = el => { const l = el.id && form.querySelector(`label[for="${el.id}"]`); return l ? l.textContent.replace(/\s*\*$/, "").trim() : el.name; };
    const value = el => el.tagName === "SELECT" ? el.selectedOptions[0].textContent.trim() : el.value.trim();
    const compose = () => {
      const assunto = value(tipo), empresa = form.elements.empresa.value.trim(), nome = form.elements.nome.value.trim();
      const linhas = [`Olá, equipe Remo Polímeros.`, ``, `Assunto: ${assunto}`];
      $$(".field-set:not([hidden]) input, .field-set:not([hidden]) select", form).forEach(el => { if (value(el)) linhas.push(`${label(el)}: ${value(el)}`); });
      linhas.push(``, `Nome: ${nome}`, `Empresa: ${empresa}`, `E-mail: ${form.elements.email.value.trim()}`);
      ["tel", "cidade", "uf"].forEach(n => { const el = form.elements[n]; if (el && el.value.trim()) linhas.push(`${label(el)}: ${el.value.trim()}`); });
      const m = form.elements.msg.value.trim();
      if (m) linhas.push(``, `Mensagem:`, m);
      linhas.push(``, `Enviado a partir do formulário do site www.remopolimeros.com.br (${location.pathname.split("/").pop().replace(/\.html$/, "") || "início"}).`);
      return { su: `[Site] ${assunto} · ${empresa || nome}`, body: linhas.join("\r\n") };
    };
    const enc = encodeURIComponent;
    const links = c => ({
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(MAIL)}&su=${enc(c.su)}&body=${enc(c.body)}`,
      outlook: `https://outlook.office.com/mail/deeplink/compose?to=${enc(MAIL)}&subject=${enc(c.su)}&body=${enc(c.body)}`,
      app: `mailto:${MAIL}?subject=${enc(c.su)}&body=${enc(c.body)}`
    });
    const done = copied => {
      if (ok) {
        ok.textContent = copied
          ? `Mensagem copiada. Cole no seu e-mail e envie para ${MAIL}; nossa equipe técnica responde em até 1 dia útil.`
          : "Mensagem aberta no seu e-mail. Confira e clique em Enviar; nossa equipe técnica responde em até 1 dia útil.";
        ok.classList.add("show");
      }
    };
    let last = null;
    pane.addEventListener("click", e => {
      const a = e.target.closest("[data-via]");
      if (!a || !last) return;
      if (a.dataset.via === "copy") {
        const txt = `Para: ${MAIL}\r\nAssunto: ${last.su}\r\n\r\n${last.body}`;
        const fim = () => { a.textContent = "Mensagem copiada"; setTimeout(() => { a.textContent = "Copiar mensagem"; }, 2600); done(true); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(fim, () => { window.prompt("Copie a mensagem:", txt); done(true); });
        else { window.prompt("Copie a mensagem:", txt); done(true); }
        return;
      }
      done();
    });
    // Qualquer mudança no formulário depois de montar a mensagem refaz os links na hora do clique seguinte
    form.addEventListener("input", () => { if (!pane.hidden) { last = compose(); const L = links(last); $$("a[data-via]", pane).forEach(a => { a.href = L[a.dataset.via]; }); } });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (ok) ok.classList.remove("show");
      const bad = fields.filter(el => !check(el));
      if (bad.length) { pane.hidden = true; bad[0].focus(); return; }
      last = compose();
      const L = links(last);
      $$("a[data-via]", pane).forEach(a => { a.href = L[a.dataset.via]; });
      pane.hidden = false;
      const first = $("a[data-via]", pane);
      pane.scrollIntoView({ block: "nearest", behavior: motion ? "smooth" : "auto" });
      if (first) first.focus({ preventScroll: true });
    });
  }

  // ---------- Página de produto ----------
  const pp = $("#product-page");
  if (pp) {
    const id = new URLSearchParams(location.search).get("linha") || "abs";
    const m = M.find(x => x.id === id) || M[0];
    document.title = `${m.name} | Remo Polímeros`;
    // SEO da linha aberta: descrição, endereço canônico, Open Graph e dados estruturados (Product, BreadcrumbList e WebPage)
    (() => {
      const SITE = "https://www.remopolimeros.com.br/", url = `${SITE}produto?linha=${m.id}`, hasPh = m.photos !== false, img = hasPh ? `${SITE}assets/img/pd-${m.id}.webp` : ((document.querySelector('meta[property="og:image"]') || {}).content || `${SITE}assets/logo/remo-logo-512.png`);
      // Descrição de até 160 caracteres: termina numa frase inteira quando dá; senão, corta na palavra
      let desc = `${m.name}, ${m.full}: ${m.desc}`;
      if (desc.length > 160) {
        const dot = desc.lastIndexOf(". ", 159);
        desc = dot >= 120 ? desc.slice(0, dot + 1) : desc.slice(0, desc.lastIndexOf(" ", 157)).replace(/[,;:.]$/, "") + "…";
      }
      const head = document.head;
      const meta = (attr, key, val) => {
        let el = head.querySelector(`meta[${attr}="${key}"]`);
        if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); head.appendChild(el); }
        el.setAttribute("content", val);
      };
      meta("name", "description", desc);
      meta("property", "og:title", document.title);
      meta("property", "og:description", desc);
      meta("property", "og:url", url);
      meta("property", "og:image", img);
      meta("property", "og:image:alt", hasPh ? `Grânulos e peça de ${m.name}` : "Remo Polímeros");
      meta("name", "twitter:title", document.title);
      meta("name", "twitter:description", desc);
      meta("name", "twitter:image", img);
      let can = head.querySelector('link[rel="canonical"]');
      if (!can) { can = document.createElement("link"); can.rel = "canonical"; head.appendChild(can); }
      can.href = url;
      const ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Product", "@id": `${url}#produto`, "name": m.name, "alternateName": m.full, "description": m.desc, "url": url,
            "image": hasPh ? [img, `${SITE}assets/img/pd-${m.id}-a1.webp`, `${SITE}assets/img/pd-${m.id}-a2.webp`] : [img],
            "brand": { "@type": "Brand", "name": "Remo Polímeros" },
            "manufacturer": { "@id": `${SITE}#organization` },
            "category": "Resinas e compostos de engenharia" },
          { "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`, "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Início", "item": SITE },
            { "@type": "ListItem", "position": 2, "name": "Produtos", "item": `${SITE}produtos` },
            { "@type": "ListItem", "position": 3, "name": m.name, "item": url }] },
          { "@type": "WebPage", "@id": `${url}#webpage`, "url": url, "name": document.title, "description": desc, "inLanguage": "pt-BR",
            "isPartOf": { "@id": `${SITE}#website` }, "about": { "@id": `${url}#produto` }, "breadcrumb": { "@id": `${url}#breadcrumb` } }
        ]
      });
      head.appendChild(ld);
    })();
    // Nome sempre em uma linha: a fonte diminui até caber e a altura do título não muda entre as linhas
    const nameEl = $(".p-hero .big");
    const fitName = () => {
      nameEl.style.fontSize = "";
      const max = parseFloat(getComputedStyle(nameEl).fontSize);
      const fit = max * nameEl.parentElement.clientWidth / nameEl.scrollWidth;
      nameEl.style.fontSize = Math.min(max, fit) + "px";
      nameEl.style.minHeight = max * 0.82 + "px";
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitName);
    addEventListener("resize", fitName);
    $$("[data-f]").forEach(el => {
      const k = el.dataset.f;
      if (k === "apps") {
        // Padrão: 4 aplicações visíveis; o resto abre pelo "Ver mais"
        const SHOW = 4;
        el.innerHTML = m.apps.map((a, i) => `<li class="pa-item${i >= SHOW ? " pa-extra" : ""}"><span class="pa-no">${String(i + 1).padStart(2, "0")}</span><span class="pa-name">${a}</span></li>`).join("");
        if (m.apps.length > SHOW) {
          el.insertAdjacentHTML("afterend", `<button type="button" class="pa-more mono" aria-expanded="false">Ver mais (+${m.apps.length - SHOW})</button>`);
          const more = el.nextElementSibling;
          more.addEventListener("click", () => {
            const open = more.getAttribute("aria-expanded") !== "true";
            more.setAttribute("aria-expanded", String(open));
            el.classList.toggle("show-all", open);
            more.textContent = open ? "Ver menos" : `Ver mais (+${m.apps.length - SHOW})`;
            if (open && motion) gsap.from($$(".pa-extra", el), { x: -20, opacity: 0, duration: .6, ease: "expo.out", stagger: .06 });
            if (hasGsap) ScrollTrigger.refresh();
          });
        }
      }
      else if (k === "traits") el.innerHTML = m.traits.map(t => `<span class="chip">${t}</span>`).join("");
      else if (k === "sheets") el.textContent = m.sheets;
      else el.textContent = m[k];
    });
    $("#grades").innerHTML = m.grades.map(g =>
      `<div class="grade"><div><b>${g[0]}</b><small>${g[1]}</small></div><div style="display:flex;gap:16px"><a href="${(window.REMO_TDS || "") + g[2]}" target="_blank" rel="noopener">Ficha técnica PDF ↓</a><a href="contato?tipo=amostra">Pedir amostra</a></div></div>`).join("");
    // Base do topo: volta para o índice e próxima resina
    const at = M.indexOf(m), prev = M[(at - 1 + M.length) % M.length], next = M[(at + 1) % M.length];
    $("#p-prev").href = `produto?linha=${prev.id}`;
    $("#p-prev b").textContent = prev.name;
    $("#p-next").href = `produto?linha=${next.id}`;
    $("#p-next b").textContent = next.name;
    // v5.97: fotos da linha (Flow). Topo: grânulos e uma peça (pd-<id>); "Onde é usado": duas aplicações (pd-<id>-a1 e -a2)
    const PD_ALT = {
      "abs": ["Interior de automóvel", "Compartimento de geladeira"],
      "abs-pc": ["Peças de interior automotivo", "Celulares e eletroeletrônicos"],
      "asa": ["Retrovisor automotivo", "Telhas e perfis de janela"],
      "pbt": ["Conectores", "Moldura de farol"],
      "pc": ["Caixa de energia", "Registro com tampa transparente"],
      "pc-compostos": ["Saída de ar-condicionado de automóvel", "Eletroeletrônicos"],
      "pmma": ["Lanterna automotiva", "Janela de inspeção"],
      "poe": ["Feixe de fios e cabos", "Rolo de filme para embalagens"],
      "pom": ["Engrenagens", "Peças de máquina de lavar"],
      "pp": ["Quadro de distribuição elétrica", "Peças automotivas de polipropileno com fibra de vidro"],
      "tpu": ["Tênis com solado de TPU", "Tubos e mangueiras flexíveis"],
      "san": ["Prateleiras de geladeira", "Potes e embalagens"]
    };
    const setImg = (el, src, alt) => { el.textContent = ""; el.classList.add("has-img"); el.setAttribute("role", "img"); el.setAttribute("aria-label", alt); el.style.backgroundImage = `url(${src})`; };
    // v6.21: linha ainda sem fotos (photos: false) abre sem os quadros de imagem; chips: false esconde as etiquetas genéricas dos grades
    const noPh = m.photos === false;
    document.getElementById("product-page").classList.toggle("no-photos", noPh);
    if (m.chips === false) { const ch = $(".p-grades .chip"); if (ch) ch.parentElement.style.display = "none"; }
    const pMedia = $(".p-media");
    if (pMedia && !noPh) setImg(pMedia, `assets/img/pd-${m.id}.webp`, `Grânulos e peça de ${m.name}`);
    // v5.98: "Onde é usado" com foto em camada interna (paralaxe), legenda técnica e cantoneira; altura fixa pela proporção
    const paPhotos = noPh ? [] : $$(".pa-photos .ph");
    // Qual item da lista cada foto mostra (posição em m.apps): a legenda usa o mesmo número e o mesmo nome da lista
    const PD_APP = { "abs": [0, 1], "abs-pc": [0, 1], "asa": [0, 2], "pbt": [0, 2], "pc": [3, 2], "pc-compostos": [2, 1], "pmma": [0, 3], "poe": [1, 2], "pom": [0, 3], "pp": [0, 1], "tpu": [0, 3], "san": [0, 2] };
    const paItems = $$(".pa-item");
    paPhotos.forEach((ph, i) => {
      const ai = (PD_APP[m.id] || [0, 1])[i], alt = (PD_ALT[m.id] || [])[i] || m.apps[ai] || m.name;
      ph.textContent = ""; ph.classList.add("has-img", "pa-ph"); ph.setAttribute("role", "img"); ph.setAttribute("aria-label", alt);
      ph.innerHTML = `<i class="pa-img" style="background-image:url(assets/img/pd-${m.id}-a${i + 1}.webp)"></i><span class="pa-cap mono" aria-hidden="true"><b>${String(ai + 1).padStart(2, "0")}</b>${m.apps[ai] || alt}</span>`;
      // Passar o mouse no item da lista acende a foto dele; passar na foto destaca o item
      const it = paItems[ai];
      if (!it) return;
      it.classList.add("has-ph");
      it.addEventListener("pointerenter", () => paPhotos.forEach((p, k) => { p.classList.toggle("on", k === i); p.classList.toggle("dim", k !== i); }));
      it.addEventListener("pointerleave", () => paPhotos.forEach(p => p.classList.remove("on", "dim")));
      ph.addEventListener("pointerenter", () => it.classList.add("lit"));
      ph.addEventListener("pointerleave", () => it.classList.remove("lit"));
    });
    const paMeta = $("#pa-meta");
    if (paMeta) paMeta.textContent = `${m.name} · ${String(m.apps.length).padStart(2, "0")} aplicações`;
    if (motion) {
      $$(".pa-photos .pa-img").forEach((im, i) => gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".pa-photos", start: "top bottom", end: "bottom top", scrub: true } }));
      if (!noPh) gsap.from(".pa-cap", { y: 16, opacity: 0, duration: .9, ease: "expo.out", stagger: .12, delay: .6, scrollTrigger: { trigger: ".pa-photos", start: "top 85%" } });
      gsap.from(".pa-meta", { x: 24, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".pa-head", start: "top 85%" } });
      gsap.from(".pa-head h2", { "--pa-rule": 0, duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: ".pa-head", start: "top 85%" } });
      gsap.from("#grades .grade", { y: 20, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: "#grades", start: "top 85%" } });
      gsap.from(".p-info > *", { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08, delay: 0.2 });
      gsap.fromTo(".p-media", { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 1.4, ease: "expo.inOut", delay: 0.3 });
      gsap.from(".pa-item", { x: -30, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".pa-list", start: "top 85%" } });
      gsap.from(".p-nav", { opacity: 0, duration: 1, ease: "power2.out", delay: 0.9 });
      gsap.fromTo(".pa-photos .ph", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.3, ease: "expo.inOut", stagger: 0.12, scrollTrigger: { trigger: ".pa-photos", start: "top 85%" } });
    }
  }

  // ---------- ISO: os 5 compromissos em cards; o ativo abre com o texto e, sem interação, passa para o próximo a cada 6 s ----------
  const comps = $$("#iso-comps .iso2-comp-card");
  if (comps.length) {
    const box = $("#iso-comps"), progs = comps.map(c => $(".iso2-prog", c)), deskC = matchMedia("(min-width: 901px)");
    let ci = 0, seenC = false, holdC = false;
    // A barra amarela na base do card ativo é o tempo; para com o mouse em cima, fora da tela e no celular
    const runC = () => {
      if (!motion) return;
      gsap.killTweensOf(progs); gsap.set(progs, { scaleX: 0 });
      if (!seenC || holdC || !deskC.matches) { gsap.set(progs[ci], { scaleX: 1 }); return; }
      gsap.to(progs[ci], { scaleX: 1, duration: 6, ease: "none", onComplete: () => pick((ci + 1) % comps.length) });
    };
    const pick = n => { ci = n; comps.forEach((c, k) => c.classList.toggle("on", k === n)); runC(); };
    comps.forEach((c, n) => {
      c.addEventListener("click", () => pick(n));
      c.addEventListener("focus", () => pick(n));
      if (finePointer) hoverIntent(c, () => { if (n !== ci) pick(n); });
    });
    if (finePointer) {
      box.addEventListener("pointerenter", () => { holdC = true; runC(); });
      box.addEventListener("pointerleave", () => { holdC = false; runC(); });
    }
    if (window.IntersectionObserver) new IntersectionObserver(([en]) => { seenC = en.isIntersecting; runC(); }, { threshold: 0.4 }).observe(box);
  }

  // ---------- Entrada ao rolar, no site todo: o que ainda não tinha animação própria sobe e aparece quando entra na tela ----------
  // Usa as propriedades CSS `translate` e `opacity` por classe, que não brigam com o `transform` do GSAP; quem já é
  // animado pelo GSAP (estilo em linha), está em bloco travado ou dentro de um elemento já revelado fica de fora.
  if (motion && window.IntersectionObserver) {
    const SKIP = "[data-reveal],[data-lines],.mat-body,.manifesto,#mf2,.hscroll,.rail,.vr-card,.vr-sw,.env3-card,.env3-bg,.day2,.rs-grid,.hx-track,.hub-grid,.seg-grid,.env-grid,.seal,.site-header,canvas,.rv";
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add("in");
      setTimeout(() => e.target.classList.remove("rv", "in"), 1500);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$("main section:not(.hero):not(.page-hero), section.contact-band, footer.footer").forEach(sec => {
      const seen = new Map();
      $$(".eyebrow, h2, h3, .lead, .note, .btn, article, figure, li, dl > div, table, form .field, [class*='-card'], .f-logo, .footer .grid > div", sec).forEach(el => {
        // fora também o que está oculto na carga (conteúdo de sanfona, notas): nunca entraria na tela e ficaria invisível ao abrir
        if (el.closest(SKIP) || el.style.transform || el.style.opacity || el.style.clipPath || !el.offsetWidth || !el.offsetHeight) return;
        // fora o que a própria seção já anima com GSAP: duas entradas no mesmo elemento deixavam-no preso invisível
        if (hasGsap && gsap.getTweensOf(el).length) return;
        if (el.parentElement.closest(".rv")) return;
        const n = seen.get(el.parentElement) || 0;
        seen.set(el.parentElement, n + 1);
        el.style.setProperty("--rvd", Math.min(n, 6) * 70 + "ms");
        el.classList.add("rv");
        io.observe(el);
      });
    });
  }

  // ---------- Sombras direcionais: o que está à direita da tela projeta sombra para baixo e para a direita; à esquerda, para a esquerda ----------
  const shade = () => $$(".btn, [class*='-card'], .vr-item, .env3-tab").forEach(el => {
    if (el.closest(".site-header") || !el.offsetWidth) return;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, m = innerWidth / 2;
    el.style.setProperty("--sx", cx < m - 60 ? -1 : cx > m + 60 ? 1 : 0);
    el.classList.add("shd");
  });
  shade(); addEventListener("load", shade);
  let shT; addEventListener("resize", () => { clearTimeout(shT); shT = setTimeout(shade, 200); });

  if (hasGsap) { ScrollTrigger.sort(); ScrollTrigger.refresh(); }
})();

// ---------- v6.19: apoio do celular (time de agentes, conjuntos A e B) ----------
/* Remo Polímeros · celular · conjunto A aprovado pelo juiz · JS mínimo, trecho independente.
   Colar no fim de assets/wireframe.js (ou carregar depois dele).
   Nada aqui muda o desenho do PC: o que é criado fica oculto fora do celular
   e os links de telefone e e-mail herdam a cor e o estilo do texto. */
(function () {
  if (window.__propA) return; window.__propA = true;
  var mq = matchMedia("(max-width: 760px)");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* A05 · rodapé do menu: CTA e telefone (os mesmos do rodapé do site). Oculto fora do celular. */
  var nav = $("#nav"), tel = $('.footer a[href^="tel:"]');
  if (nav && !$(".nav-foot", nav)) {
    var foot = document.createElement("div");
    foot.className = "nav-foot"; foot.style.display = "none";
    foot.innerHTML = '<a class="btn" href="contato">Fale com um especialista <span class="arr">→</span></a>' +
      (tel ? '<a class="nav-tel" href="' + tel.getAttribute("href") + '">' + tel.textContent + "</a>" : "");
    nav.appendChild(foot);
    $$("a", foot).forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        var mt = $(".menu-toggle"); if (mt) mt.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* A09 · telefone e e-mail do bloco de contato viram links (ligar e escrever) */
  $$(".contact-list li").forEach(function (li) {
    var lab = ($("span", li) || {}).textContent || "", box = $("div", li);
    if (!box || $("a", box)) return;
    var txt = box.textContent.trim(), a = document.createElement("a");
    if (/telefone/i.test(lab)) a.href = "tel:+" + txt.replace(/\D/g, "");
    else if (/e-?mail/i.test(lab)) a.href = "mailto:" + txt;
    else return;
    a.textContent = txt; a.style.color = "inherit"; a.style.textDecoration = "none";
    box.textContent = ""; box.appendChild(a);
  });

  /* A12 · ao trocar de linha no índice, a linha tocada fica parada na tela
     (a que fecha acima encolhe e, sem isso, empurra a página para fora da vista) */
  document.addEventListener("click", function (e) {
    var head = e.target.closest && e.target.closest("#materiais .mat-head");
    if (!head || !mq.matches) return;
    var y0 = head.getBoundingClientRect().top, t0 = performance.now(), stop = false;
    /* juiz: se a pessoa tocar ou rolar de novo, o ajuste para na hora (não disputa a rolagem com o dedo) */
    var halt = function () { stop = true; };
    ["touchstart", "wheel", "keydown"].forEach(function (ev) { addEventListener(ev, halt, { once: true, passive: true }); });
    (function keep(now) {
      if (stop) return;
      var d = head.getBoundingClientRect().top - y0;
      if (Math.abs(d) > 0.5) window.scrollBy(0, d);
      if (now - t0 < 1000) requestAnimationFrame(keep);
    })(t0);
  }, true);

  /* A06 · no toque não há hover: o cartão que passa pelo meio da tela ganha o estado "ativo" */
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target.classList.toggle("is-mid", mq.matches && en.isIntersecting); });
    }, { rootMargin: "-46% 0px -46% 0px" });
    $$(".hub-grid .hub-card").forEach(function (c) { io.observe(c); });
  }

  /* A12 · rótulo acessível do botão de comparar */
  $$(".mat-cmp[data-cmp]").forEach(function (b) {
    var nm = $(".mat-head .nm", b.closest(".mat-top"));
    if (nm && !b.getAttribute("aria-label")) b.setAttribute("aria-label", "Comparar " + nm.textContent.trim());
  });
})();
/* APROVADO B (juiz) · apoio do celular (trecho independente; colar no fim do assets/wireframe.js).
   So age em telas de ate 760 px. Nao muda nada no PC. */
(() => {
  const mq = matchMedia("(max-width: 760px)");
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = n => String(n).padStart(2, "0");
  // posicao (0 a n-1) e avanco (0 a 1) de uma esteira horizontal
  const pos = (box, items) => {
    const max = box.scrollWidth - box.clientWidth, x = box.scrollLeft;
    const step = items[1] ? items[1].offsetLeft - items[0].offsetLeft : 1;
    let i = Math.max(0, Math.min(items.length - 1, Math.round(x / step)));
    if (max > 0 && x >= max - 2) i = items.length - 1;
    return { i, k: max > 0 ? Math.min(1, Math.max(0, x / max)) : 0 };
  };

  // B03 · Sobre: contador e barra de "A Remo em resumo" acompanham o arraste
  $$(".hx").forEach(sec => {
    const view = $(".hx-view", sec), cards = $$(".hx-card", sec), count = $(".hx-count", sec), bar = $(".hx-bar i", sec);
    if (!view || !cards.length) return;
    const upd = () => {
      if (!mq.matches) return;
      const p = pos(view, cards);
      if (count) count.textContent = pad(p.i + 1) + " / " + pad(cards.length);
      if (bar) bar.style.setProperty("--hx-k", (.08 + .92 * p.k).toFixed(3));
    };
    view.addEventListener("scroll", upd, { passive: true }); upd();
  });

  // B08 e B10 · Tecnologias: contador + barra na faixa do laboratorio e na esteira dos ensaios
  [[".icr-track", ".ic"], ["#tb-grid", ".tb-card"]].forEach(([sel, it]) => {
    const box = $(sel); if (!box) return;
    const items = $$(it, box), m = document.createElement("div");
    m.className = "mb-meter"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<span><b>01</b> / ${pad(items.length)}</span><span class="mb-bar"><i></i></span>`;
    box.after(m);
    const b = $("b", m), bar = $("i", m);
    const upd = () => { const p = pos(box, items); b.textContent = pad(p.i + 1); bar.style.setProperty("--mb-k", (.08 + .92 * p.k).toFixed(3)); };
    const sync = () => { m.hidden = !mq.matches; if (mq.matches) upd(); };
    box.addEventListener("scroll", () => { if (mq.matches) upd(); }, { passive: true });
    mq.addEventListener("change", sync); sync();
  });

  // B04 · Valores: a tabela periodica vira indice da esteira (toque leva ao cartao; a celula ativa segue o arraste)
  const vr = $("#vr");
  if (vr) {
    const items = $$(".vr-item", vr), track = $(".vr-sw-track", vr);
    const cards = () => $$(".vr-sc", track);
    let cur = -1;
    const mark = () => {
      if (!mq.matches) return;
      const c = cards(); if (!c.length) return;
      const i = pos(track, c).i; if (i === cur) return; cur = i;
      items.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", String(k === i)); });
    };
    if (track) {
      track.addEventListener("scroll", mark, { passive: true });
      items.forEach((b, n) => b.addEventListener("click", () => {
        if (!mq.matches) return;
        const c = cards(); if (!c[n]) return;
        track.scrollTo({ left: c[n].offsetLeft - c[0].offsetLeft, behavior: reduced ? "auto" : "smooth" });
        cur = -1; setTimeout(mark, 60);
      }));
    }
  }

  // B06 · Valores: no toque, a troca automatica das abas ambientais para de vez depois que a pessoa escolhe uma aba
  // (no PC o mouse em cima segura a troca; no toque nao havia equivalente).
  // Forma mais limpa, se preferirem mexer no bloco do env3: um "hold = true" fixo no primeiro toque em .env3-tabs ou .env3-card.
  const env3 = $("#env3");
  if (env3 && window.gsap && matchMedia("(pointer: coarse)").matches) {
    const bars = $$(".env3-tab i", env3);
    let held = false;
    const stop = () => { if (!held) return; gsap.killTweensOf(bars); gsap.set(bars, { scaleX: 0 }); };
    // ajuste do juiz: so no celular (ate 760 px), para tablets e telas maiores ficarem como estao
    const hold = () => { if (!mq.matches) return; held = true; requestAnimationFrame(stop); };
    $$(".env3-tabs, .env3-card", env3).forEach(el => { el.addEventListener("click", hold); el.addEventListener("touchstart", hold, { passive: true }); });
    if (window.IntersectionObserver) new IntersectionObserver(() => requestAnimationFrame(stop), { threshold: [0, .35, .5] }).observe(env3);
    document.addEventListener("visibilitychange", () => requestAnimationFrame(stop));
  }

  // B19 · Politica: o botao da secao que esta na tela fica marcado e vem para a vista na faixa do indice
  const toc = $(".pp-toc");
  if (toc) {
    const links = $$("a[href^='#']", toc), ol = $("ol", toc);
    const secs = links.map(a => document.getElementById(a.getAttribute("href").slice(1)));
    let on = -1;
    const set = i => {
      if (i === on) return; on = i;
      links.forEach((a, k) => { a.classList.toggle("on", k === i); if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (i >= 0 && ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: links[i].getBoundingClientRect().left - ol.getBoundingClientRect().left + ol.scrollLeft - 12, behavior: reduced ? "auto" : "smooth" });
    };
    const pick = () => {
      if (!mq.matches) { if (on !== -1) set(-1); return; }
      let i = -1; secs.forEach((s, k) => { if (s && s.getBoundingClientRect().top < 190) i = k; });
      set(i);
    };
    let tick = false;
    addEventListener("scroll", () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; pick(); }); }, { passive: true });
    pick();
  }
})();
