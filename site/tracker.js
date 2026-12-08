/* Tracker: Kanban (drag + keyboard/select move), Gantt, what-if risk heatmap, sortable backlog */
const STATES = ["Backlog", "To Do", "In Progress", "In Review", "Done"];
const CRIT = ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "M2", "6.2", "6.3", "7.1", "7.2", "M4"];
const LS_BOARD = "repairdesk.board.v1", LS_RISK = "repairdesk.risk.v1";
const EPIC_COL = { PM: "#A99BF0", DIS: "#F9D65C", NET: "#BDEFD5", APP: "#6FA8F5", SPR: "#F7A8D8", OPS: "#FF9F68", EVAL: "#DFFF3A" };
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

(async function () {
  let P, wbs, risks0, backlog0;
  try { [P, wbs, risks0, backlog0] = await Promise.all([getJSON("project.json"), getJSON("wbs.json"), getJSON("risks.json"), getJSON("backlog.json")]); }
  catch (e) { $("#main").insertAdjacentHTML("afterbegin", `<p class="card bg-coral">Could not load data (${esc(e.message)})</p>`); return; }
  const E = P.evm, S = P.status;
  $("#asOf").textContent = S.as_of;

  let stories = load(LS_BOARD) || backlog0.map((b) => ({ ...b }));
  let riskEdits = load(LS_RISK) || {};
  const risks = () => risks0.map((r) => { const e = riskEdits[r.id]; if (!e) return r; const s = e.p * e.i; return { ...r, probability: e.p, impact: e.i, score: s, level: s >= 15 ? "Critical" : s >= 10 ? "High" : s >= 5 ? "Medium" : "Low", edited: true }; });

  function kpis() {
    const done = stories.filter((s) => s.status === "Done").reduce((a, s) => a + s.points, 0), tot = stories.reduce((a, s) => a + s.points, 0);
    const crit = risks().filter((r) => r.status === "Open" && r.score >= 15).length;
    $("#trkKpis").innerHTML = [["% earned", Math.round((E.EV / E.BAC) * 100) + "%", "bg-lime"], ["SPI", E.SPI, "bg-sun"], ["CPI", E.CPI, "bg-mint"],
      ["Critical risks", crit, "bg-coral"], ["Points done", `${done}/${tot}`, "bg-lilac"]].map(([k, v, c]) => `<div class="k ${c}"><span class="mono">${k}</span><b>${v}</b></div>`).join("");
  }

  /* ---------------- Kanban ---------------- */
  const fS = $("#fSprint"), fE = $("#fEpic"), fQ = $("#fSearch");
  P.sprints.forEach((s) => fS.insertAdjacentHTML("beforeend", `<option value="${s.sprint}">Sprint ${s.sprint}: ${esc(s.name)}${s.state === "Active" ? " (active)" : ""}</option>`));
  const epics = [...new Map(backlog0.map((b) => [b.epic, b.epic_name])).entries()];
  epics.forEach(([k, n]) => { fE.insertAdjacentHTML("beforeend", `<option value="${k}">${esc(n)}</option>`); $("#addForm [name=epic]").insertAdjacentHTML("beforeend", `<option value="${k}">${esc(n)}</option>`); });

  function board() {
    const q = fQ.value.trim().toLowerCase();
    const vis = stories.filter((s) => (fS.value === "all" || String(s.sprint) === fS.value) && (fE.value === "all" || s.epic === fE.value) && (!q || (s.key + " " + s.summary + " " + s.assignee).toLowerCase().includes(q)));
    $("#board").innerHTML = STATES.map((st) => {
      const cs = vis.filter((s) => s.status === st);
      return `<div class="col" data-s="${st}" role="list" aria-label="${st}"><h2>${st}<span>${cs.length} · ${cs.reduce((a, s) => a + s.points, 0)} pts</span></h2>
        ${cs.map((s) => `<article class="kcard" draggable="true" data-k="${s.key}" role="listitem" style="view-transition-name:k-${s.key}">
          <div class="top"><span class="key"><span class="pri ${s.priority}" title="${s.priority} priority"></span> ${s.key}</span><span class="mono">S${s.sprint || "-"}</span></div>
          <div>${esc(s.summary)}</div>
          <div class="meta"><span style="background:${EPIC_COL[s.epic]}">${esc(s.epic_name)}</span><span class="pts">${s.points} pt</span><span>${esc(s.assignee)}</span>
          <select aria-label="Move ${s.key} to column" data-k="${s.key}">${STATES.map((x) => `<option ${x === st ? "selected" : ""}>${x}</option>`).join("")}</select></div></article>`).join("") || `<p class="mono" style="opacity:.6;padding:8px">Nothing here</p>`}</div>`;
    }).join("");
    kpis();
  }
  function move(key, st) {
    const s = stories.find((x) => x.key === key); if (!s || s.status === st) return;
    s.status = st; save(LS_BOARD, stories); vt(board);
  }
  const B = $("#board");
  B.addEventListener("dragstart", (e) => { const c = e.target.closest(".kcard"); if (!c) return; e.dataTransfer.setData("text/plain", c.dataset.k); e.dataTransfer.effectAllowed = "move"; c.classList.add("dragging"); });
  B.addEventListener("dragend", (e) => { const c = e.target.closest(".kcard"); if (c) c.classList.remove("dragging"); $$(".col", B).forEach((x) => x.classList.remove("over")); });
  B.addEventListener("dragover", (e) => { const col = e.target.closest(".col"); if (!col) return; e.preventDefault(); $$(".col", B).forEach((x) => x.classList.toggle("over", x === col)); });
  B.addEventListener("drop", (e) => { const col = e.target.closest(".col"); if (!col) return; e.preventDefault(); move(e.dataTransfer.getData("text/plain"), col.dataset.s); });
  B.addEventListener("change", (e) => { if (e.target.matches("select[data-k]")) move(e.target.dataset.k, e.target.value); });
  [fS, fE].forEach((x) => x.addEventListener("change", () => vt(board))); fQ.addEventListener("input", board);
  $("#resetBtn").addEventListener("click", () => { stories = backlog0.map((b) => ({ ...b })); save(LS_BOARD, stories); vt(board); });
  $("#addBtn").addEventListener("click", () => { const f = $("#addForm"); f.hidden = !f.hidden; if (!f.hidden) f.summary.focus(); });
  $("#addForm").addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target;
    const n = Math.max(...stories.map((s) => +s.key.split("-")[1])) + 1, ep = f.epic.value;
    stories.push({ key: "RD-" + n, summary: f.summary.value.trim(), epic: ep, epic_name: epics.find((x) => x[0] === ep)[1], type: "Story", points: +f.points.value, priority: "Medium", sprint: "", status: "Backlog", assignee: "Unassigned" });
    save(LS_BOARD, stories); f.reset(); f.hidden = true; vt(board);
  });

  /* ---------------- Gantt ---------------- */
  const start = new Date(P.charter.start), wk = (d) => (new Date(d) - start) / 864e5 / 7;
  const pct = (w) => (w / 16) * 100, statusW = wk(S.as_of) + 3 / 7;
  const closed = new Set(); let detail = "tasks";
  function gantt() {
    const tip = (t) => `<b>${t.id} ${esc(t.name)}</b><br>${t.start} → ${t.end}<br>Owner: ${esc(t.owner)}<br>Done ${t.pct_complete}% · planned ${t.planned_pct}%<br>${t.depends_on ? "Depends on " + t.depends_on : "No dependency"}<br>Budget ${inr(t.budget_inr)}`;
    let h = `<div class="g" id="g"><div class="hd">Work package</div><div class="hd weeks">${Array.from({ length: 16 }, (_, i) => `<span>W${i + 1}</span>`).join("")}</div>`;
    P.meta.phases.forEach((p) => {
      const rows = wbs.filter((t) => t.phase === p.id), tasks = rows.filter((t) => !t.milestone);
      const s = Math.min(...tasks.map((t) => wk(t.start))), e = Math.max(...tasks.map((t) => wk(t.end) + 3 / 7));
      const bud = tasks.reduce((a, t) => a + t.budget_inr, 0), ev = tasks.reduce((a, t) => a + t.earned_value_inr, 0);
      h += `<div class="lbl ph ${closed.has(p.id) ? "closed" : ""}" data-p="${p.id}" tabindex="0" role="button" aria-expanded="${!closed.has(p.id)}"><span class="dot" style="background:${p.colour}"></span>${p.id}. ${esc(p.name)}</div>
        <div class="row ph"><span class="bar" style="left:${pct(s)}%;width:${pct(e - s)}%;background:#fff"><i style="width:${(ev / bud) * 100}%;background:${p.colour}"></i></span></div>`;
      if (detail === "phases" || closed.has(p.id)) return;
      rows.forEach((t) => {
        const crit = CRIT.includes(t.id) ? "crit" : "";
        h += `<div class="lbl" title="${esc(t.name)}"><span class="mono">${t.id}</span> ${esc(t.name)}</div><div class="row">` + (t.milestone
          ? `<span class="ms ${t.pct_complete === 100 ? "done" : ""} ${crit}" style="left:${pct(wk(t.start) + 3 / 7)}%" data-tip="${esc(tip(t))}" tabindex="0" aria-label="${esc(t.name)} ${t.start}"></span>`
          : `<span class="bar ${t.status === "Behind" ? "late" : ""} ${crit}" style="left:${pct(wk(t.start))}%;width:${pct(wk(t.end) + 3 / 7 - wk(t.start))}%" data-tip="${esc(tip(t))}" tabindex="0" aria-label="${esc(t.name)}: ${t.pct_complete}% done"><i style="width:${t.pct_complete}%;background:${t.status === "Behind" ? "#F26B5B" : "#16131F"}"></i></span>`) + `</div>`;
      });
    });
    h += `<span class="today" style="left:calc(270px + (100% - 270px) * ${statusW / 16})"></span></div>`;
    $("#gantt").innerHTML = h;
    const g = $("#g"); g.classList.toggle("cp", $("#cpBtn").getAttribute("aria-pressed") === "true");
    const td = $(".today", g); if (window.innerWidth <= 640) td.style.left = `calc(150px + (100% - 150px) * ${statusW / 16})`;
  }
  $("#gantt").addEventListener("click", (e) => { const l = e.target.closest(".lbl.ph"); if (!l) return; closed.has(l.dataset.p) ? closed.delete(l.dataset.p) : closed.add(l.dataset.p); vt(gantt); });
  $("#gantt").addEventListener("keydown", (e) => { const l = e.target.closest(".lbl.ph"); if (l && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); l.click(); } });
  $("#gantt").addEventListener("pointerover", (e) => { const b = e.target.closest("[data-tip]"); if (b) tipOn(b.dataset.tip, e); });
  $("#gantt").addEventListener("pointermove", (e) => { const b = e.target.closest("[data-tip]"); if (b) tipOn(b.dataset.tip, e); else tipOff(); });
  $("#gantt").addEventListener("pointerleave", tipOff);
  $("#gantt").addEventListener("focusin", (e) => { const b = e.target.closest("[data-tip]"); if (b) { const r = b.getBoundingClientRect(); tipOn(b.dataset.tip, { clientX: r.left, clientY: r.bottom }); } });
  $("#gantt").addEventListener("focusout", tipOff);
  $("#cpBtn").addEventListener("click", (e) => { const b = e.currentTarget, on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); $("#g").classList.toggle("cp", on); });

  /* ---------------- Risks ---------------- */
  let rFilter = "Open", sel = "R01";
  function heatmap() {
    const rs = risks().filter((r) => rFilter === "all" || r.status === rFilter);
    let h = "";
    for (let p = 5; p >= 1; p--) {
      h += `<div class="ax">P${p}</div>`;
      for (let i = 1; i <= 5; i++) {
        const c = rs.filter((r) => r.probability === p && r.impact === i);
        h += `<div class="cell ${RISK_CLASS(p * i)}" role="gridcell" aria-label="P${p} I${i}: ${c.length} risks">${c.map((r) => `<button type="button" class="rchip" data-id="${r.id}" aria-pressed="${r.id === sel}" style="view-transition-name:r-${r.id}">${r.id}${r.edited ? "*" : ""}</button>`).join("")}</div>`;
      }
    }
    $("#heatT").innerHTML = h + `<div></div>` + [1, 2, 3, 4, 5].map((i) => `<div class="ax">I${i}</div>`).join("");
    editor(); riskTable(); kpis();
  }
  function editor() {
    const r = risks().find((x) => x.id === sel);
    $("#rEdit").innerHTML = `<p class="mono">${r.id} · ${esc(r.category)} · ${esc(r.status)} ${r.edited ? "· what-if" : ""}</p><h3>${esc(r.title)}</h3>
      <div class="stepper"><span class="mono" style="width:92px">Probability</span><button type="button" data-d="p" data-v="-1" aria-label="Lower probability">−</button><b>${r.probability}</b><button type="button" data-d="p" data-v="1" aria-label="Raise probability">+</button></div>
      <div class="stepper"><span class="mono" style="width:92px">Impact</span><button type="button" data-d="i" data-v="-1" aria-label="Lower impact">−</button><b>${r.impact}</b><button type="button" data-d="i" data-v="1" aria-label="Raise impact">+</button></div>
      <p><span class="lvl ${RISK_CLASS(r.score)}">${r.level} · ${r.score}</span></p>
      <p><b>${esc(r.strategy)}:</b> ${esc(r.response)}</p><p class="mono" style="margin:0">Owner ${esc(r.owner)} · Trigger: ${esc(r.trigger)}</p>
      <p class="src">Use −/+ to test a what-if; it moves on the heatmap and saves in your browser.</p>`;
  }
  $("#heatT").addEventListener("click", (e) => { const b = e.target.closest(".rchip"); if (b) { sel = b.dataset.id; vt(heatmap); } });
  $("#rEdit").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-d]"); if (!b) return;
    const r = risks().find((x) => x.id === sel), cur = { p: r.probability, i: r.impact };
    cur[b.dataset.d] = Math.max(1, Math.min(5, cur[b.dataset.d] + +b.dataset.v));
    const o = risks0.find((x) => x.id === sel);
    if (cur.p === o.probability && cur.i === o.impact) delete riskEdits[sel]; else riskEdits[sel] = cur;
    save(LS_RISK, riskEdits); vt(heatmap);
  });
  $("#rReset").addEventListener("click", () => { riskEdits = {}; save(LS_RISK, riskEdits); vt(heatmap); });

  /* sortable tables */
  function sortable(tbl, cols, rows, render, state) {
    tbl.innerHTML = `<thead><tr>${cols.map(([k, l]) => `<th scope="col" data-k="${k}" tabindex="0" ${state.k === k ? `aria-sort="${state.dir > 0 ? "ascending" : "descending"}"` : ""}>${l}</th>`).join("")}</tr></thead>
      <tbody>${rows.slice().sort((a, b) => (a[state.k] > b[state.k] ? 1 : a[state.k] < b[state.k] ? -1 : 0) * state.dir).map(render).join("")}</tbody>`;
    $$("th", tbl).forEach((th) => { const go = () => { state.dir = state.k === th.dataset.k ? -state.dir : 1; state.k = th.dataset.k; sortable(tbl, cols, rows, render, state); };
      th.addEventListener("click", go); th.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go())); });
  }
  const rState = { k: "score", dir: -1 };
  function riskTable() {
    sortable($("#riskTable"), [["id", "ID"], ["title", "Risk"], ["category", "Category"], ["probability", "P"], ["impact", "I"], ["score", "Score"], ["owner", "Owner"], ["strategy", "Strategy"], ["status", "Status"]],
      risks(), (r) => `<tr><td class="mono">${r.id}</td><td>${esc(r.title)}</td><td>${esc(r.category)}</td><td>${r.probability}</td><td>${r.impact}</td><td><span class="lvl ${RISK_CLASS(r.score)}">${r.score}</span></td><td>${esc(r.owner)}</td><td>${esc(r.strategy)}</td><td>${esc(r.status)}</td></tr>`, rState);
  }

  /* ---------------- Backlog ---------------- */
  const bState = { k: "key", dir: 1 };
  function backlogView() {
    sortable($("#backlogTable"), [["key", "Key"], ["summary", "Summary"], ["epic_name", "Epic"], ["type", "Type"], ["points", "SP"], ["priority", "Priority"], ["sprint", "Sprint"], ["status", "Status"], ["assignee", "Assignee"]],
      stories, (s) => `<tr><td class="mono">${s.key}</td><td>${esc(s.summary)}</td><td><span class="dot" style="background:${EPIC_COL[s.epic]}"></span> ${esc(s.epic_name)}</td><td>${s.type}</td><td>${s.points}</td><td><span class="pri ${s.priority}"></span> ${s.priority}</td><td>${s.sprint}</td><td>${s.status}</td><td>${esc(s.assignee)}</td></tr>`, bState);
    const by = epics.map(([k, n]) => { const a = stories.filter((s) => s.epic === k); return { k, n, tot: a.reduce((x, s) => x + s.points, 0), done: a.filter((s) => s.status === "Done").reduce((x, s) => x + s.points, 0) }; });
    const mx = Math.max(...by.map((b) => b.tot));
    $("#epicBars").innerHTML = by.map((b) => `<div class="brow" style="grid-template-columns:150px 1fr 70px"><span>${esc(b.n)}</span><div class="btrack"><i style="width:${(b.tot / mx) * 100}%;background:${EPIC_COL[b.k]}"></i><i class="ac" style="width:${(b.done / mx) * 100}%;opacity:.55"></i></div><span class="mono">${b.done}/${b.tot}</span></div>`).join("");
    // burndown: sprint 5, 10 working days, committed 30, actual remaining to day 5 (synthetic)
    const ideal = Array.from({ length: 11 }, (_, i) => 30 - 3 * i), actual = [30, 30, 27, 24, 19, 16];
    const X = (i) => 30 + i * 47, Y = (v) => 190 - v * 5.5;
    $("#burn").innerHTML = `<svg class="burn" viewBox="0 0 520 220" role="img" aria-label="Burndown: 16 of 30 points remaining after 5 of 10 days; ideal is 15">
      ${[0, 10, 20, 30].map((v) => `<line x1="30" x2="500" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(22,19,31,.15)"/><text x="4" y="${Y(v) + 4}" font-size="11" font-family="JetBrains Mono">${v}</text>`).join("")}
      <polyline fill="none" stroke="#16131F" stroke-width="2" stroke-dasharray="6 6" points="${ideal.map((v, i) => X(i) + "," + Y(v)).join(" ")}"/>
      <polyline fill="none" stroke="#F26B5B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" points="${actual.map((v, i) => X(i) + "," + Y(v)).join(" ")}"/>
      ${actual.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="6" fill="#fff" stroke="#16131F" stroke-width="2"/>`).join("")}
      <text x="${X(5) + 10}" y="${Y(16) - 8}" font-size="12" font-family="JetBrains Mono" font-weight="700">16 pts left · day 5/10</text>
      ${ideal.map((_, i) => `<text x="${X(i) - 4}" y="210" font-size="10" font-family="JetBrains Mono">D${i}</text>`).join("")}</svg>`;
  }

  /* ---------------- tabs ---------------- */
  const hints = { kanban: "Drag cards between columns · changes save in your browser", gantt: "Hover a bar for details · click a phase to collapse", risks: "Tap a risk, then try a what-if with − / +", backlog: "Click a column header to sort" };
  const views = { kanban: board, gantt, risks: heatmap, backlog: backlogView };
  function show(v) {
    $$(".panel").forEach((p) => (p.hidden = p.id !== "p-" + v));
    $("#hint").textContent = hints[v]; views[v](); history.replaceState(null, "", "#" + v);
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize"))); // re-place pill indicators that were hidden
  }
  pillToggle($("#tabs"), (v) => vt(() => show(v)), "aria-selected");
  pillToggle($("#gDetail"), (v) => { detail = v; vt(gantt); });
  pillToggle($("#rStatus"), (v) => { rFilter = v; vt(heatmap); });
  $("#tabs").addEventListener("keydown", (e) => {
    const bs = $$("#tabs button"), i = bs.indexOf(document.activeElement); if (i < 0) return;
    const n = e.key === "ArrowRight" ? (i + 1) % bs.length : e.key === "ArrowLeft" ? (i - 1 + bs.length) % bs.length : -1;
    if (n >= 0) { e.preventDefault(); bs[n].focus(); bs[n].click(); }
  });
  kpis();
  const initial = location.hash.slice(1);
  if (views[initial] && initial !== "kanban") $(`#tabs button[data-v="${initial}"]`).click(); else show("kanban");
})();
