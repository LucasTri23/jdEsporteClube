(async () => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";

  if (hasGsap) gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
  $("#year").textContent = new Date().getFullYear();

  /* ================= Smooth scroll (Lenis) ================= */
  let lenis = null;
  if (hasGsap && window.Lenis && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ================= Nav ================= */
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const closeMenu = () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { offset: -60 });
      else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ================= Helpers ================= */
  const splitChars = (el) => {
    const text = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", text);
    for (const ch of text) {
      const s = document.createElement("span");
      s.className = "char";
      s.setAttribute("aria-hidden", "true");
      s.textContent = ch === " " ? " " : ch;
      el.appendChild(s);
    }
  };

  /* ================= Hero ================= */
  $$(".hero__title .split").forEach(splitChars);

  if (hasGsap && !reduceMotion) {
    const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
    intro
      .from("#heroBadge img", { scale: 0.3, rotation: -200, opacity: 0, duration: 1.3, ease: "back.out(1.6)" })
      .from(".hero__title .char", { yPercent: 120, rotation: 10, opacity: 0, duration: 0.9, stagger: 0.035 }, 0.25)
      .from(".hero__eyebrow, .hero__lead, .hero__actions", { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 }, 0.8)
      .from(".hero__stripes i", { scaleY: 0, transformOrigin: "50% 0%", duration: 1.2, stagger: 0.06, ease: "expo.out" }, 0);

    // escudo flutuando + inclinação com o mouse
    const badge = $("#heroBadge img");
    gsap.to(badge, { y: -12, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.4 });
    $(".hero").addEventListener("pointermove", (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(badge, { rotationY: dx * 26, rotationX: -dy * 26, duration: 0.6, ease: "power2.out" });
    });

    // parallax
    gsap.to(".hero__stripes", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__inner", { yPercent: 14, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* ================= Reveal + contadores ================= */
  const revealAll = () => {
    if (!hasGsap || reduceMotion) return;
    $$("[data-reveal]:not([data-revealed])").forEach((el) => {
      el.setAttribute("data-revealed", "");
      gsap.from(el, { y: 40, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
  };

  const yearsSince = (iso) => {
    const d = new Date(iso + "T12:00:00"), now = new Date();
    let y = now.getFullYear() - d.getFullYear();
    if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) y--;
    return y;
  };
  $$("[data-count], [data-count-years]").forEach((el) => {
    const target = el.dataset.count ? Number(el.dataset.count) : yearsSince(el.dataset.countYears);
    if (!hasGsap || reduceMotion) { el.textContent = target; return; }
    const o = { v: target > 1000 ? target - 60 : 0 };
    gsap.to(o, {
      v: target, duration: 2, ease: "power2.out",
      onUpdate: () => (el.textContent = Math.round(o.v)),
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });

  /* ================= LANCE DE GOL ================= */
  const stage = $("#goalStage");
  const caption = $("#caption");
  const scoreHome = $("#scoreHome");
  const clock = $("#clock");
  const goalText = $("#goalText");
  splitChars(goalText);

  const START = {
    "#p-a": [200, 420], "#p-b": [450, 168], "#p-c": [600, 400],
    "#p-d1": [580, 190], "#p-d2": [740, 365], "#p-d3": [705, 250], "#p-gk": [930, 300],
    "#ball": [214, 430],
  };
  const placeStatic = () => {
    for (const [sel, [x, y]] of Object.entries(START)) $(sel).setAttribute("transform", `translate(${x} ${y})`);
  };

  // Trajetórias (coordenadas do SVG — usadas pela bola e pelos rastros)
  const PATH = {
    aRun:   "M200,420 C240,410 280,400 320,395",
    ballA:  "M214,430 C254,420 294,410 334,405",
    pass:   "M334,405 Q400,260 484,160",
    bRun:   "M470,150 C560,110 660,120 760,175",
    dribble:"M484,160 C574,120 674,130 774,185",
    cRun:   "M600,400 C680,390 760,340 812,302",
    cross:  "M774,185 Q838,214 822,290",
    shot:   "M822,290 Q900,262 980,272",
  };

  const trails = [["#trail1", PATH.pass], ["#trail2", PATH.dribble], ["#trail3", PATH.cross], ["#trail4", PATH.shot]].map(([sel, d]) => {
    const el = $(sel);
    el.setAttribute("d", d);
    const len = el.getTotalLength();
    return { el, len };
  });

  let goalTl = null;
  const say = (t) => { caption.textContent = t; };

  const confetti = () => {
    const box = $("#confetti");
    const colors = ["#d7262e", "#1f4fbf", "#ffffff", "#ffd23f", "#f07a1a"];
    const r = stage.getBoundingClientRect();
    for (let i = 0; i < 90; i++) {
      const p = document.createElement("i");
      p.style.background = colors[i % colors.length];
      box.appendChild(p);
      gsap.set(p, { x: r.width * 0.42, y: -r.height * 0.05, scale: gsap.utils.random(0.5, 1.2) });
      gsap.timeline({ onComplete: () => p.remove() })
        .to(p, { x: `+=${gsap.utils.random(-r.width * 0.6, r.width * 0.5)}`, y: `-=${gsap.utils.random(40, r.height * 0.45)}`, rotation: gsap.utils.random(-540, 540), duration: 0.7, ease: "power3.out" })
        .to(p, { y: `+=${r.height * 0.9}`, rotation: "+=360", opacity: 0, duration: gsap.utils.random(1.4, 2.4), ease: "power1.in" });
    }
  };

  const resetGoal = () => {
    scoreHome.textContent = "0";
    clock.textContent = "89'";
    $("#confetti").innerHTML = "";
  };

  const buildGoal = () => {
    for (const [sel, [x, y]] of Object.entries(START)) gsap.set(sel, { x, y });
    trails.forEach(({ el, len }) => gsap.set(el, { strokeDasharray: len, strokeDashoffset: len }));
    gsap.set(goalText, { autoAlpha: 0 });

    const draw = (i, dur, ease) => gsap.fromTo(trails[i].el, { strokeDashoffset: trails[i].len }, { strokeDashoffset: 0, duration: dur, ease });
    const mp = (d) => ({ path: d });

    const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
    tl
      .call(say, ["Camisa 8 puxa o contra-ataque…"], 0)
      .to("#ballPatch", { rotation: 1800, transformOrigin: "50% 50%", duration: 4, ease: "none" }, 0)
      .to("#p-a", { motionPath: mp(PATH.aRun), duration: 1.1 }, 0)
      .to("#ball", { motionPath: mp(PATH.ballA), duration: 1.1 }, 0)
      .to("#p-b", { x: 470, y: 150, duration: 0.9 }, 0.5)
      .to("#p-d3", { x: 690, y: 230, duration: 1.2 }, 0.4)

      // lançamento
      .call(say, ["…lançamento para o camisa 10!"], 1.1)
      .to("#ball", { motionPath: mp(PATH.pass), duration: 0.75, ease: "power2.out" }, 1.1)
      .add(draw(0, 0.75, "power2.out"), 1.1)
      .to("#p-a", { x: 430, y: 330, duration: 2.2 }, 1.15)

      // drible
      .call(say, ["Drible desconcertante no zagueiro!"], 1.85)
      .to("#p-b", { motionPath: mp(PATH.bRun), duration: 1.3 }, 1.85)
      .to("#ball", { motionPath: mp(PATH.dribble), duration: 1.3 }, 1.85)
      .add(draw(1, 1.3, "sine.inOut"), 1.85)
      .to("#p-d1", { x: 612, y: 136, duration: 0.35, ease: "power2.out" }, 2.1)
      .to("#p-d1", { rotation: 80, opacity: 0.55, duration: 0.3, ease: "power2.in" }, 2.45)
      .to("#p-d3", { x: 740, y: 210, duration: 0.9 }, 2.2)

      // infiltração do 9 + cruzamento
      .to("#p-c", { motionPath: mp(PATH.cRun), duration: 1.95 }, 1.6)
      .to("#p-d2", { x: 795, y: 345, duration: 1.7 }, 1.9)
      .to("#p-gk", { x: 922, y: 262, duration: 0.8 }, 2.3)
      .call(say, ["Cruzamento na área…"], 3.1)
      .to("#ball", { motionPath: mp(PATH.cross), duration: 0.5, ease: "power1.out" }, 3.1)
      .to("#ballBody", { y: -26, scale: 1.6, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.out" }, 3.1)
      .add(draw(2, 0.5, "power1.out"), 3.1)

      // chute
      .call(say, ["O camisa 9 bate de primeira…"], 3.6)
      .to("#p-c", { x: 832, y: 292, duration: 0.3, ease: "power2.out" }, 3.6)
      .to("#ball", { motionPath: mp(PATH.shot), duration: 0.32, ease: "power1.in" }, 3.6)
      .add(draw(3, 0.32, "power1.in"), 3.6)
      .to("#p-gk", { x: 936, y: 340, rotation: 40, duration: 0.42, ease: "power2.out" }, 3.58)

      // GOL!
      .to("#net", { scaleX: 1.4, transformOrigin: "0% 50%", duration: 0.09, ease: "power2.out" }, 3.92)
      .to("#net", { scaleX: 1, duration: 0.9, ease: "elastic.out(1.2, 0.25)" }, 4.01)
      .to("#ball", { x: 978, y: 292, duration: 0.5, ease: "bounce.out" }, 3.92)
      .fromTo(stage, { x: 0 }, { keyframes: { x: [-12, 10, -8, 6, -3, 0] }, duration: 0.5, ease: "none" }, 3.92)
      .fromTo("#goalFlash", { opacity: 0 }, { opacity: 0.85, duration: 0.08, yoyo: true, repeat: 1 }, 3.92)
      .call(() => {
        say("GOOOOOL DO JOANA D'ARC! 🔴🔵");
        scoreHome.textContent = "1";
        clock.textContent = "90+2'";
        confetti();
      }, null, 3.95)
      .fromTo(scoreHome, { scale: 2.4, color: "#ffd23f" }, { scale: 1, color: "#ffffff", duration: 0.8, ease: "back.out(3)" }, 3.95)
      .set(goalText, { autoAlpha: 1 }, 4)
      .fromTo("#goalText .char", { scale: 0, rotation: () => gsap.utils.random(-40, 40), y: 60 },
        { scale: 1, rotation: 0, y: 0, duration: 0.6, stagger: 0.05, ease: "back.out(3)" }, 4)

      // comemoração
      .to("#p-c", { x: 860, y: 470, duration: 1.1, ease: "power1.out" }, 4.2)
      .to("#p-c", { scale: 1.35, duration: 0.18, yoyo: true, repeat: 5, ease: "sine.inOut" }, 4.3)
      .to("#p-b", { x: 830, y: 455, duration: 1.3 }, 4.2)
      .to("#p-a", { x: 800, y: 495, duration: 1.6 }, 4.2)
      .to("#goalText .char", { y: -10, duration: 0.3, stagger: { each: 0.05, yoyo: true, repeat: 3 } }, 4.8)
      .to(goalText, { autoAlpha: 0, scale: 1.3, duration: 0.5, ease: "power2.in" }, 7)
      .set(goalText, { scale: 1 }, 7.5);

    return tl;
  };

  if (hasGsap) {
    goalTl = buildGoal();
    const play = () => { resetGoal(); goalTl.restart(); };
    $("#replayBtn").addEventListener("click", play);
    $("#slowBtn").addEventListener("click", (e) => {
      const slow = e.currentTarget.getAttribute("aria-pressed") !== "true";
      e.currentTarget.setAttribute("aria-pressed", String(slow));
      goalTl.timeScale(slow ? 0.35 : 1);
    });
    if (reduceMotion) {
      say("Toque em Replay para ver o lance.");
    } else {
      ScrollTrigger.create({
        trigger: stage, start: "top 70%", end: "bottom 10%",
        onEnter: play,
        onEnterBack: () => { if (!goalTl.isActive()) play(); },
      });
    }
  } else {
    placeStatic();
    say("Animação indisponível sem conexão.");
    $("#replayBtn").hidden = true;
    $("#slowBtn").hidden = true;
  }

  /* ================= COMUNICADOS ================= */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toDate = (iso) => new Date(iso + "T12:00:00");
  const fmtDate = (iso) => toDate(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
  const isNew = (iso) => (Date.now() - toDate(iso)) / 864e5 <= 7;

  revealAll();
  if (location.protocol === "http:" || location.protocol === "https:") {
    try {
      const response = await fetch("api/conteudo", { signal: AbortSignal.timeout(5000) });
      if (response.ok) {
        const content = await response.json();
        if (Array.isArray(content.comunicados) && Array.isArray(content.agenda)) {
          window.COMUNICADOS = content.comunicados;
          window.AGENDA = content.agenda;
          $("#adminLink").hidden = false;
        }
      }
    } catch { /* Usa o conteúdo do arquivo quando o servidor não está disponível. */ }
  }

  const news = (window.COMUNICADOS || []).slice().sort((a, b) =>
    (b.fixado === true) - (a.fixado === true) || toDate(b.data) - toDate(a.data));
  const grid = $("#newsGrid");
  const filtersBox = $("#filters");
  const search = $("#searchInput");
  let activeCat = "Todos";

  const cats = ["Todos", ...new Set(news.map((n) => n.categoria).filter(Boolean))];
  filtersBox.innerHTML = cats.map((c) =>
    `<button class="chip" role="tab" aria-selected="${c === activeCat}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  filtersBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    activeCat = b.dataset.cat;
    $$("[data-cat]", filtersBox).forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    renderNews();
  });
  search.addEventListener("input", () => renderNews());

  function renderNews() {
    const q = search.value.trim().toLowerCase();
    const list = news.filter((n) =>
      (activeCat === "Todos" || n.categoria === activeCat) &&
      (!q || `${n.titulo} ${n.resumo} ${n.texto}`.toLowerCase().includes(q)));
    grid.innerHTML = list.map((n) => `
      <button class="news-card${n.fixado ? " news-card--pinned" : ""}" data-id="${esc(n.id)}">
        <div class="news-card__meta">
          ${n.fixado ? '<span class="tag tag--pin">Fixado</span>' : ""}
          ${isNew(n.data) ? '<span class="tag tag--new">Novo</span>' : ""}
          <span class="tag">${esc(n.categoria)}</span>
          <time datetime="${esc(n.data)}">${fmtDate(n.data)}</time>
        </div>
        <h3>${esc(n.titulo)}</h3>
        <p>${esc(n.resumo)}</p>
        <span class="news-card__more">Ler comunicado →</span>
      </button>`).join("");
    $("#newsEmpty").hidden = list.length > 0;
    if (hasGsap && !reduceMotion) {
      gsap.fromTo(".news-card", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: "power2.out" });
    }
  }
  renderNews();

  // Modal
  const modal = $("#newsModal");
  const baseUrl = () => location.href.split("#")[0];
  let current = null;

  const openNews = (id) => {
    const n = news.find((x) => x.id === id);
    if (!n) return;
    current = n;
    $("#modalMeta").innerHTML = `<span class="tag">${esc(n.categoria)}</span><time datetime="${esc(n.data)}">${fmtDate(n.data)}</time>`;
    $("#modalTitle").textContent = n.titulo;
    $("#modalBody").innerHTML = String(n.texto || n.resumo).split(/\n\n+/).map((p) => `<p>${esc(p)}</p>`).join("");
    $("#shareBtn").textContent = "Compartilhar";
    history.replaceState(null, "", "#c-" + n.id);
    if (lenis) lenis.stop();
    modal.showModal();
  };
  grid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-id]");
    if (card) openNews(card.dataset.id);
  });
  $("#modalClose").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  modal.addEventListener("close", () => {
    if (lenis) lenis.start();
    history.replaceState(null, "", "#comunicados");
  });
  $("#shareBtn").addEventListener("click", async () => {
    if (!current) return;
    const url = baseUrl() + "#c-" + current.id;
    const btn = $("#shareBtn");
    try {
      if (navigator.share) await navigator.share({ title: current.titulo, text: current.resumo, url });
      else { await navigator.clipboard.writeText(url); btn.textContent = "Link copiado!"; }
    } catch { /* usuário cancelou */ }
  });

  if (location.hash.startsWith("#c-")) {
    const id = decodeURIComponent(location.hash.slice(3));
    const sec = $("#comunicados");
    setTimeout(() => { sec.scrollIntoView(); openNews(id); }, 300);
  }

  /* ================= AGENDA ================= */
  const currentMonth = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }).slice(0, 7);
  const agenda = (window.AGENDA || []).slice()
    .sort((a, b) => toDate(a.data) - toDate(b.data) || String(a.hora).localeCompare(String(b.hora)));
  const agendaList = $("#agendaList");
  const month = $("#agendaMonth");
  month.value = currentMonth;

  function renderAgenda() {
    if (!month.value) month.value = currentMonth;
    const events = agenda.filter((event) => event.data.startsWith(month.value));
    agendaList.innerHTML = events.length
    ? events.map((g) => {
        const d = toDate(g.data);
        const mon = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
        const wd = d.toLocaleDateString("pt-BR", { weekday: "long" });
        return `<li>
          <div class="agenda__date"><b>${String(d.getDate()).padStart(2, "0")}</b><span>${esc(mon)}</span></div>
          <div class="agenda__info">
            <h3>${esc(g.categoria)} · ${g.titulo ? esc(g.titulo) : "Joana D'Arc × " + esc(g.adversario)}</h3>
            <p>${esc(g.tipo)} · ${esc(wd)} · ${esc(g.local)}</p>
          </div>
          <div class="agenda__time">${esc(g.hora)}</div>
        </li>`;
      }).join("")
    : `<li><div class="agenda__info"><h3>Nenhum compromisso neste mês</h3></div></li>`;
    if (hasGsap && !reduceMotion) ScrollTrigger.refresh();
  }
  month.addEventListener("change", renderAgenda);
  renderAgenda();
})();
