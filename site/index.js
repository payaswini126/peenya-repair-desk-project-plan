/* Showcase page: interactive gear hero + data-driven sections */
(function heroGears() {
  const cv = $("#gears"), hero = $(".hero");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const COLORS = ["#F9D65C", "#A99BF0", "#BDEFD5", "#F7A8D8", "#6FA8F5"];
  let W, H, DPR, gears = [], sparks = [], omega = 0.006, base = 0.006, scrollV = 0, lastY = window.scrollY;
  const mouse = { x: -999, y: -999, in: false };
  let drag = null, visible = true;

  function layout() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const mobile = W < 820, R = mobile ? Math.min(W, H * 0.6) * 0.27 : Math.min(W * 0.5, H) * 0.25;
    const cx = mobile ? W * 0.6 : W * 0.77, cy = mobile ? H * 0.27 : H * 0.5;
    const mod = R / 18; // tooth module -> teeth proportional to radius so they mesh
    const mk = (r, color, parent, ang) => {
      const g = { r, teeth: Math.round(r / mod), color, a: 0 };
      if (parent) { const d = (parent.r + r) * 0.92; g.x = parent.x + Math.cos(ang) * d; g.y = parent.y + Math.sin(ang) * d; g.parent = parent; }
      else { g.x = cx; g.y = cy; }
      return g;
    };
    const g0 = mk(R, COLORS[0]);
    const g1 = mk(R * 0.55, COLORS[1], g0, mobile ? Math.PI * 0.9 : Math.PI * 0.62);
    const g2 = mk(R * 0.4, COLORS[2], g0, -Math.PI * 0.28);
    const g3 = mk(R * 0.32, COLORS[3], g1, mobile ? Math.PI * 1.3 : Math.PI * 0.85);
    const g4 = mk(R * 0.26, COLORS[4], g2, -Math.PI * 0.75);
    gears = [g0, g1, g2, g3, g4];
    // half-tooth phase offset so neighbours interlock visually
    gears.forEach((g) => { if (g.parent) g.phase = Math.PI / g.teeth; else g.phase = 0; });
  }

  function gearPath(g) {
    const n = g.teeth, ro = g.r, ri = g.r - g.r / n * 2.6;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, s = (Math.PI * 2) / n;
      const p = [[ri, a0], [ro, a0 + s * 0.15], [ro, a0 + s * 0.45], [ri, a0 + s * 0.6]];
      p.forEach(([r, a], k) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; i === 0 && k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
      ctx.arc(0, 0, ri, a0 + s * 0.6, a0 + s, false);
    }
    ctx.closePath();
  }

  function drawGear(g) {
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.a + g.phase);
    gearPath(g); ctx.fillStyle = g.color; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#16131F"; ctx.lineJoin = "round"; ctx.stroke();
    const hub = g.r * 0.62;
    ctx.beginPath(); ctx.arc(0, 0, hub, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill(); ctx.stroke();
    for (let k = 0; k < 5; k++) { // lightening holes
      const a = (k / 5) * Math.PI * 2, d = hub * 0.58;
      ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, hub * 0.2, 0, Math.PI * 2); ctx.fillStyle = "#F6F3EC"; ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, hub * 0.18, 0, Math.PI * 2); ctx.fillStyle = "#16131F"; ctx.fill();
    ctx.restore();
  }

  function emit(n) {
    const g0 = gears[0], g1 = gears[1];
    const mx = g0.x + (g1.x - g0.x) * (g0.r / (g0.r + g1.r)), my = g0.y + (g1.y - g0.y) * (g0.r / (g0.r + g1.r));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 4;
      sparks.push({ x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, life: 1, c: ["#DFFF3A", "#F26B5B", "#F9D65C", "#16131F"][i % 4], s: 2 + Math.random() * 3 });
    }
  }

  function tick() {
    if (!visible) return requestAnimationFrame(tick);
    ctx.clearRect(0, 0, W, H);
    // cursor proximity speeds up the train
    let near = 0;
    if (mouse.in) { const g = gears[0]; const d = Math.hypot(mouse.x - g.x, mouse.y - g.y); near = Math.max(0, 1 - d / (g.r * 2.2)); }
    if (!drag) omega += ((base + near * 0.05 + scrollV * 0.002) - omega) * 0.04;
    scrollV *= 0.9;
    gears[0].a += omega;
    for (const g of gears) if (g.parent) g.a = -g.parent.a * (g.parent.r / g.r) + (g.parent.parent ? 0 : 0);
    gears.slice().reverse().forEach(drawGear);
    // sparks
    const rate = Math.min(6, Math.abs(omega) * 120);
    if (Math.random() < rate) emit(Math.ceil(rate));
    sparks = sparks.filter((p) => p.life > 0);
    for (const p of sparks) {
      if (mouse.in) { const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy; if (d2 < 9000) { p.vx += dx / 600; p.vy += dy / 600; } }
      p.vy += 0.09; p.x += p.vx; p.y += p.vy; p.life -= 0.016;
      ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s * p.life + 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  hero.addEventListener("pointermove", (e) => {
    const p = local(e); mouse.x = p.x; mouse.y = p.y; mouse.in = true;
    if (drag) {
      const g = gears[0], a = Math.atan2(p.y - g.y, p.x - g.x);
      let d = a - drag.last; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      g.a += d; omega = d; drag.last = a; emit(2);
    }
  });
  hero.addEventListener("pointerleave", () => { mouse.in = false; });
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a,button,.sticker")) return;
    const p = local(e); const hit = gears.find((g) => Math.hypot(p.x - g.x, p.y - g.y) < g.r);
    if (!hit) return;
    const g = gears[0]; drag = { last: Math.atan2(p.y - g.y, p.x - g.x) }; cv.classList.add("dragging");
  });
  window.addEventListener("pointerup", () => { drag = null; cv.classList.remove("dragging"); });
  window.addEventListener("scroll", () => { const y = window.scrollY; scrollV += (y - lastY) * 0.05; lastY = y; }, { passive: true });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);
  window.addEventListener("resize", layout);
  layout();
  if (RM) { gears.forEach(drawGear); return; }
  requestAnimationFrame(tick);
})();

(function stickers() {
  $$(".sticker").forEach((s) => {
    let sx, sy, ox = 0, oy = 0, moved = false;
    s.addEventListener("pointerdown", (e) => { s.setPointerCapture(e.pointerId); s.classList.add("dragging"); sx = e.clientX - ox; sy = e.clientY - oy; moved = false; });
    s.addEventListener("pointermove", (e) => { if (!s.classList.contains("dragging")) return; ox = e.clientX - sx; oy = e.clientY - sy; moved = true; s.style.translate = `${ox}px ${oy}px`; });
    const up = () => { s.classList.remove("dragging"); };
    s.addEventListener("pointerup", up); s.addEventListener("pointercancel", up);
    s.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (k) { e.preventDefault(); ox += k[0]; oy += k[1]; s.style.translate = `${ox}px ${oy}px`; } });
  });
  const pupils = $$(".mascot .pupil"), mg = $("#mascotGear"), m = $(".mascot");
  if (!m) return;
  window.addEventListener("pointermove", (e) => {
    const r = m.getBoundingClientRect();
    pupils.forEach((p, i) => {
      const cx = r.left + r.width * (i ? 0.617 : 0.383), cy = r.top + r.height * 0.467;
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      p.setAttribute("cx", (i ? 74 : 46) + Math.cos(a) * 5); p.setAttribute("cy", 56 + Math.sin(a) * 5);
    });
  });
  if (!RM) window.addEventListener("scroll", () => { mg.style.transform = `rotate(${window.scrollY / 4}deg)`; mg.style.transformOrigin = "60px 60px"; }, { passive: true });
})();

(async function render() {
  let P, wbs, raci, risks;
  try { [P, wbs, raci, risks] = await Promise.all([getJSON("project.json"), getJSON("wbs.json"), getJSON("raci.json"), getJSON("risks.json")]); }
  catch (e) { const m = $("#main"); if (m) m.insertAdjacentHTML("afterbegin", `<p class="wrap card bg-coral">Could not load plan data (${esc(e.message)}).</p>`); return; }
  const C = P.charter, S = P.status, E = P.evm;
  P.meta.phases.forEach((p) => (PHASE_COL[p.id] = p.colour));

  const facts = ["Peenya · 13,000+ MSMEs", "4-hour on-site SLA", "BAC " + lakh(E.BAC), "SPI " + E.SPI + " · CPI " + E.CPI, "8 sprints × 2 weeks", "14 risks scored P×I", "35 Jira stories", "Itch Score 78.5"];
  const words = ["Charter", "Scope", "WBS", "Gantt", "RACI", "Risk register", "Budget", "EVM", "Stakeholders", "Comms plan", "Sprints", "Status report"];
  $("#marq1").innerHTML = [...facts, ...facts].map((f) => `<span>${esc(f)}</span>`).join("");
  $("#marq2").innerHTML = [...words, ...words].map((f) => `<span>${esc(f)}</span>`).join("");
  $("#hudSpi").textContent = E.SPI; $("#hudCpi").textContent = E.CPI;

  // charter bento
  const li = (a, cls = "") => `<ul class="tick ${cls}">${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  $("#bento").innerHTML = `
    <article class="card c-obj bg-lime lift reveal"><span class="chip tag">Objective</span><p class="mono">Project charter · signed 9 Oct 2026</p><h3 style="font-size:clamp(26px,3vw,40px);max-width:22ch">${esc(C.objective)}</h3></article>
    <article class="card c-meta bg-ink reveal" style="--i:1"><p class="mono" style="color:var(--lime)">Fact sheet</p>
      <p><b>PM:</b> ${esc(C.pm)}<br><b>Sponsor:</b> ${esc(C.sponsor)}<br><b>Dates:</b> ${C.start} → ${C.end}<br><b>Budget:</b> ${lakh(E.total_budget)} incl. 10% reserve<br><b>Method:</b> stage gates + Scrum</p></article>
    <article class="card c-in bg-mint lift reveal"><span class="chip tag">In scope</span><h3>What we deliver</h3>${li(C.in_scope)}</article>
    <article class="card c-out bg-gum lift reveal" style="--i:1"><span class="chip tag">Out of scope</span><h3>What we won’t</h3>${li(C.out_scope, "x")}</article>
    <article class="card c-succ bg-sky lift reveal"><span class="chip tag">Success</span><h3>How we’ll know it worked</h3>${li(C.success)}</article>
    <article class="card c-con bg-sun lift reveal" style="--i:1"><span class="chip tag">Limits</span><h3>Constraints</h3>${li(C.constraints)}<p class="mono" style="margin-top:14px">Assumptions: ${C.assumptions.map(esc).join(" · ")}</p></article>`;

  // WBS
  const phases = P.meta.phases;
  const wbsCards = () => `<div class="grid wbs-cards">${phases.map((p, i) => {
      const rows = wbs.filter((t) => t.phase === p.id && !t.milestone);
      const bud = rows.reduce((s, t) => s + t.budget_inr, 0), ev = rows.reduce((s, t) => s + t.earned_value_inr, 0);
      return `<article class="card wbs-card lift reveal" style="--i:${i % 4};background:${p.colour}"><span class="tab mono">${p.id}.0</span><h3>${esc(p.name)}</h3>
        <ol>${rows.map((t) => `<li><span>${t.id} ${esc(t.name)}</span><span>${t.pct_complete}%</span></li>`).join("")}</ol>
        <div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, Math.round((ev / bud) * 100))}" aria-label="${Math.round((ev / bud) * 100)}% earned"><i data-w="${((ev / bud) * 100).toFixed(0)}%"></i></div>
        <p class="mono" style="margin:10px 0 0">${lakh(bud)} · ${Math.round((ev / bud) * 100)}% earned</p></article>`;
    }).join("")}</div>`;
  const wbsTree = () => `<pre class="wbs-tree reveal" tabindex="0">Peenya RepairDesk pilot  (BAC ${inr(E.BAC)})\n${phases.map((p, pi) => {
      const rows = wbs.filter((t) => t.phase === p.id); const last = pi === phases.length - 1;
      return `${last ? "└" : "├"}── <span class="p">${p.id} ${esc(p.name)}</span>\n` + rows.map((t, i) => `${last ? " " : "│"}   ${i === rows.length - 1 ? "└" : "├"}── ${t.milestone ? `<span class="m">◆ ${t.id} ${esc(t.name)}</span>` : `${t.id} ${esc(t.name).padEnd(44)} ${t.owner.padEnd(14)} ${String(t.pct_complete).padStart(3)}%`}`).join("\n");
    }).join("\n")}</pre>`;
  const showWbs = (v) => { $("#wbsView").innerHTML = v === "tree" ? wbsTree() : wbsCards(); observeReveals($("#wbsView")); };
  showWbs("cards"); pillToggle($("#wbsToggle"), (v) => vt(() => showWbs(v)));

  // mini gantt (phase level)
  const wk = (d) => (new Date(d) - new Date(C.start)) / 864e5 / 7;
  const statusW = wk(S.as_of) + 3 / 7;
  $("#ganttMini").innerHTML = phases.map((p, i) => {
    const rows = wbs.filter((t) => t.phase === p.id && !t.milestone);
    const s = Math.min(...rows.map((t) => wk(t.start))), e = Math.max(...rows.map((t) => wk(t.end) + 3 / 7));
    return `<span>${esc(p.name)}</span><div class="lane"><span class="gb" style="--i:${i};left:${(s / 16) * 100}%;width:${((e - s) / 16) * 100}%;background:${p.colour}"></span>${i === 0 ? "" : ""}</div>`;
  }).join("") + `<span class="mono">Weeks 1-16</span><div class="lane" style="background:none;display:flex;justify-content:space-between;font:11px var(--f-mono)">${[1, 4, 8, 12, 16].map((n) => `<span>W${n}</span>`).join("")}</div>`;
  $$("#ganttMini .lane").slice(0, phases.length).forEach((l) => l.insertAdjacentHTML("beforeend", `<span class="today" style="left:${(statusW / 16) * 100}%"></span>`));

  // RACI
  const roles = raci.roles, cls = (v) => "L-" + v.replace("/", "");
  const t = $("#raciTable");
  t.innerHTML = `<colgroup><col>${roles.map((r) => `<col data-role="${esc(r)}">`).join("")}</colgroup>
    <thead><tr><th scope="col">Activity</th>${roles.map((r) => `<th scope="col">${esc(r)}</th>`).join("")}</tr></thead>
    <tbody>${raci.rows.map((row) => `<tr><th scope="row" style="font-weight:500">${esc(row.activity)}</th>${roles.map((r) => `<td class="l"><span class="letter ${cls(row[r])}">${row[r]}</span></td>`).join("")}</tr>`).join("")}</tbody>`;
  $("#roleChips").innerHTML = roles.map((r) => `<button type="button" aria-pressed="false" data-role="${esc(r)}">${esc(r)}</button>`).join("");
  $$("#roleChips button").forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    $$("#roleChips button").forEach((x) => x.setAttribute("aria-pressed", "false"));
    $$("col", t).forEach((c) => c.classList.remove("hl"));
    $$("tbody tr", t).forEach((tr) => tr.classList.remove("dim"));
    if (on) {
      b.setAttribute("aria-pressed", "true");
      const idx = roles.indexOf(b.dataset.role);
      $$("col", t)[idx + 1].classList.add("hl");
      $$("tbody tr", t).forEach((tr, i) => { if (raci.rows[i][b.dataset.role] === "I") tr.classList.add("dim"); });
    }
  }));

  // heatmap
  const heat = $("#heat"); let h = "";
  for (let p = 5; p >= 1; p--) {
    h += `<div class="ax">P${p}</div>`;
    for (let i = 1; i <= 5; i++) {
      const rs = risks.filter((r) => r.probability === p && r.impact === i && r.status === "Open");
      h += `<div class="cell ${RISK_CLASS(p * i)}" role="group" aria-label="Probability ${p}, impact ${i}: ${rs.length} risks">${rs.map((r) => `<button type="button" class="rchip" data-id="${r.id}" aria-pressed="false">${r.id}</button>`).join("")}</div>`;
    }
  }
  h += `<div></div>` + [1, 2, 3, 4, 5].map((i) => `<div class="ax">I${i}</div>`).join("");
  heat.innerHTML = h;
  const showRisk = (id) => {
    const r = risks.find((x) => x.id === id);
    $$(".rchip", heat).forEach((c) => c.setAttribute("aria-pressed", c.dataset.id === id));
    const bg = { Critical: "bg-coral", High: "bg-tang", Medium: "bg-sun", Low: "bg-mint" }[r.level];
    const d = $("#riskDetail"); d.className = `card reveal in ${bg}`;
    d.innerHTML = `<p class="mono">${r.id} · ${esc(r.category)} · ${r.level} (${r.probability}×${r.impact}=${r.score}) · trend ${r.trend === "up" ? "↑" : r.trend === "down" ? "↓" : "→"}</p><h3>${esc(r.title)}</h3>
      <p><b>${esc(r.strategy)}:</b> ${esc(r.response)}</p><p class="mono" style="margin:0">Owner: ${esc(r.owner)} · Trigger: ${esc(r.trigger)}</p>`;
  };
  heat.addEventListener("click", (e) => { const b = e.target.closest(".rchip"); if (b) vt(() => showRisk(b.dataset.id)); });
  showRisk("R01");

  // budget
  $("#budgetTotal").textContent = lakh(E.total_budget);
  const max = Math.max(...P.budget.map((b) => b.budget_inr));
  const byPhase = () => `<div class="card reveal"><div class="bars">${P.budget.map((b) => `<div class="brow"><span><span class="dot" style="background:${b.colour}"></span> ${esc(b.name)}</span>
      <div class="btrack" title="Budget ${inr(b.budget_inr)} · actual ${inr(b.actual_to_date_inr)}"><i data-w="${(b.budget_inr / max) * 100}%" style="background:${b.colour}"></i><i class="ac" data-w="${(b.actual_to_date_inr / max) * 100}%"></i></div>
      <span class="mono" style="text-align:right">${lakh(b.budget_inr)}</span></div>`).join("")}</div>
      <p class="mono" style="margin:18px 0 0">Solid = budget · hatched = actual spend to ${S.as_of} · synthetic</p></div>`;
  const gauge = (label, v, col) => {
    const L = 251.3, frac = Math.max(0, Math.min(1, v / 1.2));
    return `<article class="card lift reveal ${col}"><p class="mono">${label}</p><div class="gauge"><svg viewBox="0 0 200 110" aria-hidden="true"><path d="M20 100a80 80 0 0 1 160 0" fill="none" stroke="rgba(22,19,31,.15)" stroke-width="18" stroke-linecap="round"/>
      <path class="arc" d="M20 100a80 80 0 0 1 160 0" fill="none" stroke="#16131F" stroke-width="18" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-off="${L * (1 - frac)}"/></svg>
      <span class="val" data-count="${v}" data-dec="2">0</span></div><p style="text-align:center;margin:8px 0 0">${v < 1 ? (label === "SPI" ? "Behind schedule" : "Slightly over cost") : "On or ahead"}</p></article>`;
  };
  const kv = (k, v, c) => `<article class="card kpi lift reveal ${c}"><p class="mono">${k}</p><span class="num" style="font-size:clamp(28px,3.2vw,44px)">${v}</span></article>`;
  const evmView = () => `<div class="grid evm-grid">${gauge("SPI", E.SPI, "bg-sun")}${gauge("CPI", E.CPI, "bg-mint")}${kv("Planned value", lakh(E.PV), "bg-haze")}${kv("Earned value", lakh(E.EV), "bg-lilac")}
      ${kv("Actual cost", lakh(E.AC), "bg-gum")}${kv("Forecast (EAC)", lakh(E.EAC), "bg-sky")}${kv("Variance at completion", lakh(E.VAC), "bg-coral")}${kv("Contingency left", lakh(E.contingency), "bg-lime")}</div>
      <p class="src">EAC = BAC ÷ CPI. The ${lakh(-E.VAC)} forecast overrun fits inside the ${lakh(E.contingency)} reserve. Synthetic figures.</p>`;
  const showBudget = (v) => {
    const bv = $("#budgetView"); bv.innerHTML = v === "evm" ? evmView() : byPhase(); observeReveals(bv);
    setTimeout(() => $$(".arc", bv).forEach((a) => (a.style.strokeDashoffset = a.dataset.off)), 200);
  };
  showBudget("phase"); pillToggle($("#budgetToggle"), (v) => vt(() => showBudget(v)));

  // stakeholders
  const pi = $("#pi");
  pi.innerHTML = `<div class="q">Keep satisfied</div><div class="q">Manage closely</div><div class="q">Monitor</div><div class="q">Keep informed</div>` +
    P.stakeholders.map((s, i) => {
      const jitter = ((i * 37) % 9) - 4;
      return `<button type="button" class="sh" style="left:${((s.interest - 0.5) / 5) * 100 + jitter}%;top:${100 - ((s.power - 0.5) / 5) * 100 - jitter}%" aria-label="${esc(s.name)}: power ${s.power}, interest ${s.interest}, ${esc(s.quadrant)}" data-i="${i}">${i + 1}</button>`;
    }).join("");
  $$(".sh", pi).forEach((b) => {
    const s = P.stakeholders[b.dataset.i], html = `<b>${esc(s.name)}</b><br>${esc(s.quadrant)} · P${s.power} I${s.interest}<br>Needs: ${esc(s.needs)}<br>${esc(s.channel)}, ${esc(s.cadence)}`;
    b.addEventListener("pointerenter", (e) => tipOn(html, e)); b.addEventListener("pointermove", (e) => tipOn(html, e)); b.addEventListener("pointerleave", tipOff);
    b.addEventListener("focus", () => { const r = b.getBoundingClientRect(); tipOn(html, { clientX: r.right, clientY: r.bottom }); }); b.addEventListener("blur", tipOff);
  });
  $("#commsTable").innerHTML = `<thead><tr><th>Event</th><th>Audience</th><th>When</th><th>Owner</th></tr></thead><tbody>${P.comms.map((c) => `<tr><td><b>${esc(c.event)}</b><br><small>${esc(c.channel)}</small></td><td>${esc(c.audience)}</td><td>${esc(c.cadence)}</td><td>${esc(c.owner)}</td></tr>`).join("")}</tbody>`;

  // sprints
  const vmax = Math.max(...P.sprints.map((s) => s.committed_points));
  $("#vel").innerHTML = P.sprints.map((s, i) => `<div><span class="mono">${s.completed_points || "·"}</span><span class="b" style="--i:${i};height:${((s.completed_points || s.committed_points) / vmax) * 100}%;background:${s.state === "Planned" ? "rgba(255,255,255,.6)" : s.state === "Active" ? "#F26B5B" : "#16131F"};${s.state === "Planned" ? "border-style:dashed" : ""}"></span><span>S${s.sprint}</span></div>`).join("");
  const cols = ["bg-lilac", "bg-sun", "bg-mint", "bg-sky", "bg-coral", "bg-gum", "bg-tang", "bg-lime"];
  $("#sprintList").innerHTML = P.sprints.map((s, i) => `<article class="card lift reveal sprint ${s.state}" style="--i:${i % 3}"><span class="n">${s.sprint}</span>
      <div><p class="mono" style="margin:0">${s.start} → ${s.end}</p><h3 style="margin:4px 0 6px">${esc(s.name)}</h3><p style="margin:0;font-size:15px">${esc(s.goal)}</p></div>
      <span class="chip ${cols[i]}">${s.state === "Planned" ? s.committed_points + " pts planned" : s.completed_points + "/" + s.committed_points + " pts"}</span></article>`).join("");

  // status
  $("#overall").textContent = S.overall.toLowerCase();
  const rag = Object.entries(S.rag).map(([k, v]) => `<span class="chip ${v[0]}">${k}: ${v}</span>`).join("");
  const ul = (a) => `<ul class="tick">${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  $("#statusView").innerHTML = `<p class="lead reveal">${esc(S.summary)}</p><div class="rag reveal">${rag}</div>
    <div class="grid status-grid">
      <article class="card bg-mint lift reveal"><span class="chip tag">✓</span><h3>Highlights</h3>${ul(S.highlights)}</article>
      <article class="card bg-sun lift reveal" style="--i:1"><span class="chip tag">!</span><h3>Lowlights</h3>${ul(S.lowlights)}</article>
      <article class="card bg-lilac lift reveal" style="--i:2"><span class="chip tag">?</span><h3>Decisions needed</h3>${ul(S.decisions)}<h3 style="margin-top:18px;font-size:20px">Next two weeks</h3>${ul(S.next_two_weeks)}</article>
    </div>
    <div class="raci-wrap reveal" style="margin-top:18px"><table><thead><tr><th>KPI</th><th>Baseline</th><th>Target</th><th>Now (as of ${S.as_of})</th></tr></thead><tbody>${P.kpis.map((k) => `<tr><td><b>${esc(k.name)}</b></td><td>${esc(k.baseline)}</td><td>${esc(k.target)}</td><td>${esc(k.current)}</td></tr>`).join("")}</tbody></table></div>
    <p class="src">${esc(P.meta.synthetic_note)}. Full report: docs/10-status-report-${S.as_of}.md</p>`;
  observeReveals();
})();
