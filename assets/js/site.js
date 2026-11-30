/* rolivares.dev — vanilla JS, no dependencies */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ── dynamic years ─────────────────────────────── */
  const years = new Date().getFullYear() - 2007;
  $$("[data-years]").forEach((el) => {
    el.textContent = years;
    if (el.dataset.count) el.dataset.count = years;
  });
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ── hero network canvas ───────────────────────── */
  const canvas = $(".hero__canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.parentElement;
    const LINK = 130;
    const ACCENT = [255, 107, 61];
    const LILAC = [169, 155, 255];
    const INK = [241, 236, 226];
    let w = 0, h = 0, dpr = 1, nodes = [], running = true;
    const mouse = { x: -9999, y: -9999, active: false };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(150, Math.round((w * h) / 9000));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 1,
        c: i % 11 === 0 ? ACCENT : i % 17 === 0 ? LILAC : INK,
      }));
    };

    const step = () => {
      ctx.clearRect(0, 0, w, h);

      for (const n of nodes) {
        if (mouse.active) {
          const dx = mouse.x - n.x, dy = mouse.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < 220 && d > 1) {
            // pull towards a ring around the cursor: people gather, but keep personal space
            const f = (d - 90) / d * 0.012;
            n.vx += dx * f;
            n.vy += dy * f;
          }
        }
        n.vx *= 0.985;
        n.vy *= 0.985;
        // keep a minimum drift so the system never freezes
        const sp = Math.hypot(n.vx, n.vy);
        if (sp < 0.12) { n.vx += (Math.random() - 0.5) * 0.05; n.vy += (Math.random() - 0.5) * 0.05; }
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
      }

      ctx.lineWidth = 0.6;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
          const d = Math.hypot(dx, dy);
          if (d < LINK) {
            const near = mouse.active && Math.hypot(mouse.x - a.x, mouse.y - a.y) < 160;
            const c = near ? ACCENT : INK;
            ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${(1 - d / LINK) * (near ? 0.55 : 0.18)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.fillStyle = `rgba(${n.c[0]},${n.c[1]},${n.c[2]},${n.c === INK ? 0.7 : 1})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.c === INK ? n.r : n.r + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (running) step();
      requestAnimationFrame(loop);
    };

    resize();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    hero.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = true;
    });
    hero.addEventListener("pointerleave", () => (mouse.active = false));

    // pause when off-screen
    new IntersectionObserver(([e]) => (running = e.isIntersecting)).observe(hero);

    if (reduceMotion) step();
    else loop();
  }

  /* ── rotating word ─────────────────────────────── */
  const word = $(".rotator__word");
  if (word && !reduceMotion) {
    const words = ["teams", "systems", "culture", "trust", "teams"];
    let i = 0;
    setInterval(() => {
      i = (i + 1) % (words.length - 1);
      word.classList.add("is-out");
      setTimeout(() => {
        word.textContent = words[i];
        word.classList.remove("is-out");
        word.classList.add("is-in");
        void word.offsetWidth; // reflow so the next transition runs
        word.classList.remove("is-in");
      }, 450);
    }, 2600);
  }

  /* ── reveal on scroll ──────────────────────────── */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-visible");
      io.unobserve(e.target);
    }),
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  /* ── manifesto word-by-word scrub ──────────────── */
  const scrub = $("[data-scrub]");
  if (scrub && !reduceMotion) {
    const text = scrub.textContent.trim().replace(/\s+/g, " ");
    scrub.setAttribute("aria-label", text);
    scrub.innerHTML = text.split(" ").map((t) => `<span class="w" aria-hidden="true">${t}</span> `).join("");
    const spans = $$(".w", scrub);
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = scrub.getBoundingClientRect();
      const vh = window.innerHeight;
      // progress 0 → 1 as paragraph moves from 85% to 35% of viewport
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.5)));
      const lit = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle("on", i < lit));
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ── team equation ─────────────────────────────── */
  const range = $("#team-size");
  if (range) {
    const gLines = $(".eq-lines"), gNodes = $(".eq-nodes");
    const NS = "http://www.w3.org/2000/svg";
    const R = 130;
    const out = {
      people: $('[data-eq="people"]'),
      paths: $('[data-eq="paths"]'),
      verdict: $('[data-eq="verdict"]'),
    };
    const verdicts = [
      [3, "A pair (or trio). Fast, but fragile — who covers holidays?"],
      [7, "Sweet spot. Everyone knows what everyone's doing."],
      [9, "Still works. Standups are getting… long."],
      [12, "Meetings about meetings. Time to think about a split."],
      [99, "Coordination tax > output. Split this team. Yesterday."],
    ];

    const animateNumber = (el, to) => {
      const from = parseInt(el.textContent, 10) || 0;
      if (reduceMotion) { el.textContent = to; return; }
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 400);
        el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const draw = () => {
      const n = +range.value;
      const pts = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        return [Math.cos(a) * R, Math.sin(a) * R];
      });
      gLines.replaceChildren();
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const l = document.createElementNS(NS, "line");
          l.setAttribute("x1", pts[i][0]); l.setAttribute("y1", pts[i][1]);
          l.setAttribute("x2", pts[j][0]); l.setAttribute("y2", pts[j][1]);
          const len = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
          if (!reduceMotion) {
            l.style.strokeDasharray = len;
            l.style.strokeDashoffset = len;
            l.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
              duration: 600, delay: (i + j) * 18, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards",
            });
          }
          gLines.appendChild(l);
        }
      }
      // reuse circles so they glide to their new positions
      while (gNodes.children.length < n) {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("r", 7);
        c.setAttribute("cx", 0); c.setAttribute("cy", 0);
        gNodes.appendChild(c);
      }
      while (gNodes.children.length > n) gNodes.lastChild.remove();
      requestAnimationFrame(() => {
        [...gNodes.children].forEach((c, i) => {
          c.setAttribute("cx", pts[i][0]);
          c.setAttribute("cy", pts[i][1]);
          c.style.cx = pts[i][0] + "px";
          c.style.cy = pts[i][1] + "px";
        });
      });

      const paths = (n * (n - 1)) / 2;
      animateNumber(out.people, n);
      animateNumber(out.paths, paths);
      out.verdict.textContent = verdicts.find(([max]) => n <= max)[1];
      range.style.setProperty("--p", ((n - range.min) / (range.max - range.min)) * 100 + "%");
    };
    range.addEventListener("input", draw);
    draw();
  }

  /* ── count-up numbers ──────────────────────────── */
  const counters = $$("[data-count]");
  const cio = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target, to = +el.dataset.count;
      if (reduceMotion) return;
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1400);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
    { threshold: 0.6 }
  );
  counters.forEach((el) => cio.observe(el));

  /* ── card spotlight ────────────────────────────── */
  $$(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ── copy email ────────────────────────────────── */
  const copy = $(".copy");
  if (copy) {
    const hint = $(".copy__hint", copy);
    copy.addEventListener("click", async () => {
      const email = copy.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copy.classList.add("is-copied");
        hint.textContent = "copied ✓ talk soon";
        setTimeout(() => { copy.classList.remove("is-copied"); hint.textContent = "click to copy"; }, 2400);
      } catch {
        window.location.href = "mailto:" + email;
      }
    });
  }

  /* ── Barcelona clock ───────────────────────────── */
  const clock = $("[data-clock]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
    const tick = () => (clock.textContent = fmt.format(new Date()));
    tick();
    setInterval(tick, 15000);
  }
})();
