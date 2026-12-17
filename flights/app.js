// 機票比價（桃園—沖繩那霸）：reads one JSON file per query day from flights/data/.
(function () {
  const OWNER = "Rrrhow0711", REPO = "pc-parts-prices", DIR = "flights/data", MAX_DAYS = 180;
  const DAY_RE = /^\d{4}-\d{2}-\d{2}\.json$/;
  const SAMPLE = ["2026-12-15", "2026-12-16", "2026-12-17"];
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = d => { const p = String(d).split("-"); return p.length === 3 ? `${+p[1]}/${+p[2]}` : String(d); };
  const num = v => (v === null || v === undefined || v === "" || !isFinite(Number(String(v).replace(/,/g, "")))) ? null : Number(String(v).replace(/,/g, ""));
  const nt = n => n == null ? "—" : "NT$" + Math.round(n).toLocaleString("en-US");
  const range = (a, b) => a == null && b == null ? "—" : a == null || b == null || a === b ? nt(a ?? b) : `${nt(a)}–${Math.round(b).toLocaleString("en-US")}`;
  const W = 340, H = 130, L = 52, R = 10, T = 10, B = 22;
  const xAt = (i, n) => n === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1);
  const SERIES = {};

  function change(now, before) {
    if (before == null || now == null) return '<span class="flat">—</span>';
    const d = now - before;
    if (d === 0) return '<span class="flat">持平</span>';
    const pct = Math.abs(d / before * 100).toFixed(1);
    const amt = Math.abs(Math.round(d)).toLocaleString("en-US");
    return d > 0 ? `<span class="up">↑${amt} <small>${pct}%</small></span>`
                 : `<span class="down">↓${amt} <small>${pct}%</small></span>`;
  }
  function diffText(d) {
    if (d == null) return '<span class="flat">—</span>';
    if (d === 0) return '<span class="flat">等於基準</span>';
    const amt = Math.abs(Math.round(d)).toLocaleString("en-US");
    return d > 0 ? `<span class="up">+${amt}</span>` : `<span class="down">−${amt}</span>`;
  }

  function chartSVG(points, id) {
    const n = points.length, ys = points.map(p => p.price);
    let min = Math.min(...ys), max = Math.max(...ys);
    if (min === max) { const pad = Math.max(1, min * 0.05); min -= pad; max += pad; }
    else { const pad = (max - min) * 0.15; min -= pad; max += pad; }
    const y = v => T + (max - v) * (H - T - B) / (max - min);
    const grid = [max, (max + min) / 2, min].map(v =>
      `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--line)"/>` +
      `<text x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${Math.round(v).toLocaleString("en-US")}</text>`).join("");
    const path = points.map((p, i) => `${i ? "L" : "M"}${xAt(i, n).toFixed(1)},${y(p.price).toFixed(1)}`).join(" ");
    const dots = n <= 31 ? points.map((p, i) => `<circle cx="${xAt(i, n).toFixed(1)}" cy="${y(p.price).toFixed(1)}" r="3" fill="var(--accent)"/>`).join("") : "";
    const xl = (n === 1 ? [0] : [0, n - 1]).map(i =>
      `<text x="${xAt(i, n).toFixed(1)}" y="${H - 5}" text-anchor="${n === 1 ? "middle" : i ? "end" : "start"}">${md(points[i].date)}</text>`).join("");
    return `<svg viewBox="0 0 ${W} ${H}" data-id="${id}" role="img" aria-label="價格走勢">` +
      `${grid}<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` +
      `${dots}<line class="cursor" y1="${T}" y2="${H - B}" stroke="var(--muted)" stroke-dasharray="3 3" visibility="hidden"/>` +
      `<circle class="hl" r="5" fill="var(--accent)" stroke="var(--card)" stroke-width="2" visibility="hidden"/>` +
      `<g class="ys" data-min="${min}" data-max="${max}"></g>${xl}</svg>`;
  }

  function attachPicker(svg) {
    const pts = SERIES[svg.dataset.id], n = pts.length;
    const ys = svg.querySelector(".ys"), min = +ys.dataset.min, max = +ys.dataset.max;
    const cap = svg.parentElement.querySelector(".pick");
    const show = evt => {
      const r = svg.getBoundingClientRect();
      const cx = (evt.touches ? evt.touches[0].clientX : evt.clientX) - r.left;
      const vx = cx * W / r.width;
      const i = n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round((vx - L) / ((W - L - R) / (n - 1)))));
      const p = pts[i], px = xAt(i, n), py = T + (max - p.price) * (H - T - B) / (max - min);
      const cur = svg.querySelector(".cursor"), hl = svg.querySelector(".hl");
      cur.setAttribute("x1", px); cur.setAttribute("x2", px); cur.setAttribute("visibility", "visible");
      hl.setAttribute("cx", px); hl.setAttribute("cy", py); hl.setAttribute("visibility", "visible");
      cap.textContent = `${md(p.date)} 查詢　最低 ${nt(p.price)}（${flightsOf(p.best)}）`;
    };
    svg.addEventListener("click", show);
    svg.addEventListener("touchstart", show, { passive: true });
    svg.addEventListener("touchmove", show, { passive: true });
  }

  // One card per 組別 + 去回程日期. Its trend is the cheapest total on each query day,
  // whichever flights that was; the list shows every option from the latest query.
  function buildTrips(days) {
    const map = new Map();
    for (const day of days) {
      for (const o of day.options || []) {
        const fare = num(o.fare_2pax), tmin = num(o.total_min) ?? fare;
        if (!o.depart_date || tmin == null) continue;
        const group = o.group || "主查";
        const key = [group, o.depart_date, o.return_date || ""].join("|");
        if (!map.has(key)) map.set(key, { key, group, depart: o.depart_date, ret: o.return_date || "", byDay: new Map() });
        const t = map.get(key);
        if (!t.byDay.has(day.date)) t.byDay.set(day.date, []);
        t.byDay.get(day.date).push({ ...o, date: day.date, price: tmin });
      }
    }
    const order = g => g === "主查" ? 0 : g === "備選" ? 1 : 2;
    return [...map.values()].map(t => {
      t.series = [...t.byDay.keys()].sort().map(date => {
        const opts = t.byDay.get(date).sort((x, y) => x.price - y.price);
        return { date, opts, price: opts[0].price, best: opts[0] };
      });
      return t;
    }).sort((x, y) => order(x.group) - order(y.group) || x.group.localeCompare(y.group) || x.depart.localeCompare(y.depart));
  }

  function bagText(label, kg, mode, fmin, fmax) {
    const k = num(kg), parts = [];
    if (k != null) parts.push(`${k}kg`);
    const a = num(fmin), b = num(fmax), hasFee = mode !== "內含" && (a != null || b != null) && !(a === 0 && b === 0);
    if (hasFee) parts.push(`${mode || "加購"} 每人 ${range(a, b)}`);
    else if (mode) parts.push(mode);
    return parts.length ? `${label} ${parts.join(" ")}` : "";
  }
  const flightsOf = o => `${o.out_flight || "—"} → ${o.ret_flight || "—"}`;

  function render(trips, lastDate) {
    const cards = trips.map(t => {
      const id = "f" + Math.abs([...t.key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));
      const s = t.series; SERIES[id] = s;
      const now = s[s.length - 1], prev = s[s.length - 2];
      const low = s.reduce((a, b) => b.price < a.price ? b : a);
      const best = now.best;
      const title = `${t.group} · ${md(t.depart)} 去${t.ret ? ` · ${md(t.ret)} 回` : ""}`;
      const rows = now.opts.map((o, i) => {
        const detail = [`票面 ${nt(num(o.fare_2pax))}`,
          bagText("去程", o.out_bag_kg, o.out_bag_mode, o.out_bag_fee_min, o.out_bag_fee_max),
          bagText("回程", o.ret_bag_kg, o.ret_bag_mode, o.ret_bag_fee_min, o.ret_bag_fee_max)].filter(Boolean).join(" · ");
        const tmax = num(o.total_max);
        return `<div class="opt">
          <div class="row">
            <div class="l"><div class="b">${esc(flightsOf(o))}${i === 0 && now.opts.length > 1 ? '<span class="tag">最便宜</span>' : ""}</div>
              <div class="p">去 ${esc(o.out_time || "—")} · 回 ${esc(o.ret_time || "—")}</div>
              <div class="p">${esc(detail)}</div></div>
            <div class="r"><div>${nt(o.price)}</div>${tmax != null && tmax !== o.price ? `<div class="s">最高 ${nt(tmax)}</div>` : ""}<div class="s">基準 ${diffText(num(o.diff_vs_base))}</div></div>
          </div>
          ${o.note ? `<details class="memo"><summary>備註</summary><p>${esc(o.note)}</p></details>` : ""}
        </div>`;
      }).join("");
      return `<section class="card">
        <div class="top"><span class="name">${esc(title)}</span><span class="price">${nt(now.price)}</span></div>
        <div class="where">雙人含托運最低 · ${esc(flightsOf(best))}${now.date !== lastDate ? `（${md(now.date)} 查詢）` : ""}</div>
        <div class="stats">
          <div class="stat"><div class="k">比前一天</div><div class="v">${change(now.price, prev?.price)}</div></div>
          <div class="stat"><div class="k">與基準價差額</div><div class="v">${diffText(num(best.diff_vs_base))}</div></div>
          <div class="stat"><div class="k">最低 ${md(low.date)}</div><div class="v">${Math.round(low.price).toLocaleString("en-US")}</div></div>
        </div>
        <div class="chartk">每天最便宜的價格</div><div class="chart">${chartSVG(s, id)}<div class="pick"></div></div>
        <div class="rowsk">${md(now.date)} 查到的 ${now.opts.length} 個選擇（雙人含托運）</div><div class="rows">${rows}</div>
      </section>`;
    });
    const box = $("f-groups");
    box.innerHTML = cards.length ? `<div class="list">${cards.join("")}</div>` : '<p class="sub">資料裡沒有可以顯示的行程。</p>';
    box.querySelectorAll(".chart svg").forEach(attachPicker);
  }

  async function listDays() {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${DIR}?ref=main&t=${Date.now()}`);
    if (res.status === 404) return [];
    if (!res.ok) throw new Error("無法列出資料檔（HTTP " + res.status + "）");
    return (await res.json()).filter(f => f.type === "file" && DAY_RE.test(f.name))
      .map(f => ({ name: f.name, url: f.download_url || `${DIR}/${f.name}` }));
  }

  async function readDays(files) {
    const picked = files.sort((a, b) => a.name.localeCompare(b.name)).slice(-MAX_DAYS);
    const got = await Promise.all(picked.map(async f => {
      try {
        const r = await fetch(f.url + (f.url.includes("?") ? "&" : "?") + "t=" + Date.now());
        if (!r.ok) return null;
        const d = await r.json();
        d.date = d.date || f.name.slice(0, 10);
        return d;
      } catch { return null; }
    }));
    return got.filter(Boolean);
  }

  async function load() {
    let days = await readDays(await listDays());
    let sample = false;
    if (!days.length) {
      sample = true;
      days = await readDays(SAMPLE.map(d => ({ name: d + ".json", url: `flights/sample/${d}.json` })));
    }
    days.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    $("f-banner").hidden = !sample;
    const lastDate = days.length ? days[days.length - 1].date : "—";
    $("f-sub").textContent = `${sample ? "範例 · " : ""}最新查詢：${lastDate} · 已記錄 ${days.length} 天`;
    $("f-tabs").hidden = true;
    render(buildTrips(days), lastDate);
  }

  let started = false;
  window.FlightsView = {
    show() {
      if (started) return;
      started = true;
      load().catch(e => { $("f-sub").innerHTML = '<span class="err">資料讀取失敗：' + esc(e.message) + "</span>"; });
    }
  };
})();
