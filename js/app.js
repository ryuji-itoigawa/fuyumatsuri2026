/* 名古屋店ふゆまつり2026 ガイド - 表示処理（データは data.js） */
(() => {
  "use strict";

  const { meta, halls, events, info } = window.FES;
  const STORE_KEY = "fuyumatsuri2026:favs";
  const PX = 2; // CSS の --tt-px と合わせる
  const HEAD_H = 40;

  // ---------- ユーティリティ ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  const hallOf = (id) => halls.find((h) => h.id === id);

  // 終了時刻：公式記載があればそれを、無ければ所要時間から算出（目安）
  events.forEach((e) => {
    e.s = toMin(e.start);
    e.e = e.end ? toMin(e.end) : e.s + e.duration;
    if (!e.duration) e.duration = e.e - e.s;
    e.endLabel = e.end ? e.end : `${toHHMM(e.e)}頃`;
    e.durLabel = e.free ? "時間内自由参加" : `約${e.duration}分`;
  });
  const byStart = (a, b) => a.s - b.s || a.hall.localeCompare(b.hall);

  // 現在時刻（端末のタイムゾーンに関係なく日本時間で判定）
  // 動作確認用：URLに ?now=2026-12-21T14:30 を付けるとその時刻として表示
  function nowJST() {
    const q = new URLSearchParams(location.search).get("now");
    if (q && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(q)) {
      return { date: q.slice(0, 10), min: toMin(q.slice(11)) };
    }
    const d = new Date(Date.now() + 9 * 3600 * 1000);
    const date = d.toISOString().slice(0, 10);
    return { date, min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }

  // ---------- お気に入り（LocalStorage） ----------
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]")); } catch (_) { /* 使えない環境 */ }
  const saveFavs = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify([...favs])); } catch (_) {} };
  function toggleFav(id) {
    const ev = events.find((x) => x.id === id);
    if (favs.has(id)) { favs.delete(id); toast("MY予定から外しました"); }
    else { favs.add(id); toast(`★ MY予定に追加：${ev ? ev.title : ""}`); }
    saveFavs();
    renderAll();
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  let kvSrc = null; // 読み込めたキービジュアルのURL

  // ---------- ヘッダー ----------
  function initHeader() {
    $("#kvDate").textContent = meta.dateLabel;
    // ローカル → 公式サイト上の画像 → テキストの順で表示
    const img = $("#kvImg");
    const srcs = [meta.keyVisual, meta.keyVisualRemote].filter(Boolean);
    let n = 0;
    img.onload = () => { $("#kvCrop").hidden = false; $("#kvFallback").hidden = true; kvSrc = img.src; renderInfo(); };
    img.onerror = () => { n++; if (n < srcs.length) img.src = srcs[n]; };
    img.src = srcs[0];
  }

  // ---------- タブ ----------
  function initTabs() {
    document.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => showTab(btn.dataset.tab));
    });
    const hash = location.hash.replace("#", "");
    if (["timetable", "list", "my", "info"].includes(hash)) showTab(hash, false);
  }
  function showTab(name, push = true) {
    document.querySelectorAll(".tab").forEach((b) => {
      const on = b.dataset.tab === name;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on);
    });
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("is-active", p.id === `panel-${name}`));
    if (push) history.replaceState(null, "", `#${name}`);
    window.scrollTo({ top: 0 });
    if (name === "timetable") scrollToNow();
  }

  // ---------- 絞り込みチップ ----------
  function buildFilter(el, state, onChange) {
    const opts = [{ id: "all", name: "すべて" }, ...halls];
    el.innerHTML = opts.map((o) =>
      `<button class="chip" data-hall="${o.id}" aria-pressed="${state.hall === o.id}">${esc(o.name)}</button>`).join("");
    el.onclick = (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      state.hall = b.dataset.hall;
      el.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
      onChange();
    };
  }

  // ---------- タイムテーブル ----------
  const ttState = { hall: "all" };
  const gS = toMin(meta.gridStart), gE = toMin(meta.gridEnd);

  function renderTimetable() {
    const tt = $("#tt");
    const shown = ttState.hall === "all" ? halls : halls.filter((h) => h.id === ttState.hall);
    const bodyH = (gE - gS) * PX;
    const now = nowJST();
    const isToday = now.date === meta.date;

    tt.style.setProperty("--cols", shown.length);
    let html = `<div class="tt-corner"></div>`;
    html += shown.map((h) => `<div class="tt-hall" style="background:${h.color}">${h.floor ? `<small>${esc(h.floor)}</small>&nbsp;` : ""}${esc(h.name)}</div>`).join("");

    // 時間軸
    html += `<div class="tt-times" style="height:${bodyH}px">`;
    for (let m = Math.ceil(gS / 30) * 30; m <= gE; m += 30) {
      if (m === gS) continue;
      html += `<div class="tt-time" style="top:${(m - gS) * PX}px">${m % 60 === 0 ? toHHMM(m) : `<small>${toHHMM(m)}</small>`}</div>`;
    }
    html += `</div>`;

    // 各ホール列
    shown.forEach((h) => {
      html += `<div class="tt-col" style="height:${bodyH}px">`;
      events.filter((e) => e.hall === h.id).forEach((e) => {
        const top = (e.s - gS) * PX;
        const height = Math.max((e.e - e.s) * PX - 4, 44);
        const fav = favs.has(e.id);
        const past = isToday && now.min >= e.e;
        const lanes = e.lanes || 1, lane = e.lane || 0;
        const pos = lanes > 1
          ? `left:calc(3px + (100% - 6px) * ${lane / lanes});right:auto;width:calc((100% - 6px) / ${lanes} - 3px);`
          : "";
        html += `<button class="ev${fav ? " is-fav" : ""}${past ? " is-past" : ""}${lanes > 1 ? " is-narrow" : ""}" data-id="${e.id}"
          style="top:${top + 2}px;height:${height}px;${pos}background:${h.cell};--edge:${h.edge}"
          aria-label="${esc(e.title)} ${e.start}開始 ${e.durLabel}${e.tentative ? "（時間は仮）" : ""}${fav ? "（MY予定に登録済み）" : ""}">
          ${e.free || e.tentative ? `<span class="ev-tags">${e.free ? `<span class="tag-free">FREE</span>` : ""}${e.tentative ? `<span class="tag-tent">時間は仮</span>` : ""}</span>` : ""}
          <span class="ev-time">${e.start}–${e.endLabel}</span>
          <span class="ev-title">${esc(e.title)}${e.subtitle ? `<small>（${esc(e.subtitle)}）</small>` : ""}</span>
          <span class="ev-dur">${e.durLabel}</span>
          <span class="ev-star" data-star="${e.id}" role="button" aria-label="お気に入り切替">${fav ? "★" : "☆"}</span>
        </button>`;
      });
      html += `</div>`;
    });

    // 現在時刻ライン（開催当日・表示範囲内のみ）
    const openMin = toMin(meta.open), endMin = toMin(meta.end);
    if (isToday && now.min >= openMin && now.min <= endMin && now.min >= gS && now.min <= gE) {
      html += `<div class="now-line" style="top:${HEAD_H + (now.min - gS) * PX}px"><span class="now-label">${toHHMM(now.min)}</span></div>`;
    }
    tt.innerHTML = html;
  }

  function scrollToNow() {
    const line = $(".now-line");
    const sc = $("#ttScroll");
    if (line && sc) sc.scrollTop = Math.max(0, line.offsetTop - 120);
  }

  // ---------- 無料・周遊 ----------
  function renderFree() {
    $("#freeArea").innerHTML = events.filter((e) => e.free).map((e) => cardHTML(e)).join("");
  }

  // ---------- カード ----------
  function cardHTML(e, extra = "") {
    const h = hallOf(e.hall);
    const fav = favs.has(e.id);
    return `
      <div class="card${extra}" data-id="${e.id}" style="--c:${h.color};--edge:${h.edge}" tabindex="0">
        <div class="card-meta">${e.free ? `<span class="pill free">FREE</span>` : ""}<span class="pill">${esc(h.name)}</span><span>${e.start}–${e.endLabel}</span><span>${e.durLabel}</span>${e.tentative ? `<span class="tag-tent">時間は仮</span>` : ""}</div>
        <h3>${esc(e.title)}${e.subtitle ? ` <small>（${esc(e.subtitle)}）</small>` : ""}</h3>
        <p>${esc(e.summary)}</p>${e.free ? `<p class="free-cond">${esc(e.condition)}</p>` : ""}
        <button class="star-btn" data-star="${e.id}" aria-pressed="${fav}" aria-label="${fav ? "MY予定から外す" : "MY予定に追加"}">${fav ? "★" : "☆"}</button>
      </div>`;
  }

  // ---------- イベント一覧 ----------
  const listState = { hall: "all", q: "" };
  function renderList() {
    const q = listState.q.trim().toLowerCase();
    const list = events
      .filter((e) => listState.hall === "all" || e.hall === listState.hall)
      .filter((e) => !q || `${e.title} ${e.summary} ${(e.notes || []).join(" ")}`.toLowerCase().includes(q))
      .sort(byStart);
    $("#eventList").innerHTML = list.length
      ? list.map((e) => cardHTML(e)).join("")
      : `<div class="empty">該当するイベントがありません</div>`;
  }

  // ---------- MY予定 ----------
  function findOverlaps(list) {
    const pairs = [];
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++)
        if (list[i].s < list[j].e && list[j].s < list[i].e) pairs.push([list[i], list[j]]);
    return pairs;
  }
  function renderMy() {
    const list = events.filter((e) => favs.has(e.id)).sort(byStart);
    const pairs = findOverlaps(list.filter((e) => !e.free)); // 自由参加の周遊イベントは対象外
    const overlapIds = new Set(pairs.flat().map((e) => e.id));

    $("#myCount").textContent = `${list.length}件 登録中`;
    const badge = $("#myBadge");
    badge.hidden = list.length === 0;
    badge.textContent = list.length;

    $("#myWarn").innerHTML = pairs.length ? `
      <div class="warn" role="alert"><strong>⚠ 時間が重なっている予定があります</strong>
        <ul>${pairs.map(([a, b]) => `<li>${esc(a.title)}${a.subtitle ? `（${esc(a.subtitle)}）` : ""} ${a.start}–${a.endLabel}<br>× ${esc(b.title)}${b.subtitle ? `（${esc(b.subtitle)}）` : ""} ${b.start}–${b.endLabel}</li>`).join("")}</ul>
      </div>` : "";

    $("#myList").innerHTML = list.length
      ? list.map((e) => cardHTML(e, overlapIds.has(e.id) ? " is-overlap" : "")).join("")
      : `<div class="empty">まだ登録がありません。<br>タイムテーブルやイベント一覧の ☆ をタップして、<br>自分だけの予定を作りましょう。</div>`;
  }

  // ---------- インフォ ----------
  function renderInfo() {
    const row = (l, v) => `<tr><th>${esc(l)}</th><td>${esc(v)}</td></tr>`;
    $("#infoArea").innerHTML = `
      <h2 class="sec-title" style="margin-top:8px"><span>INFORMATION</span>開催概要</h2>
      <div class="info-box"><table class="kv-table">
        ${row("開催日", meta.dateLabel)}${row("開場", meta.open)}${row("開演", meta.start)}${row("終演予定", meta.end)}
      </table></div>

      ${kvSrc ? `<h2 class="sec-title"><span>OFFICIAL TIMETABLE</span>公式タイムテーブル</h2>
      <div class="info-box"><img class="official-tt" data-tt-zoom src="${kvSrc}" alt="名古屋店ふゆまつり2026 公式タイムテーブル" style="cursor:zoom-in">
      <p class="zoom-hint">タップで拡大できます</p></div>` : ""}

      <h2 class="sec-title"><span>TICKET</span>チケット</h2>
      <div class="info-box">
        <table class="kv-table">${info.tickets.map((t) => row(t.label, t.value)).join("")}</table>
        <h3 style="margin-top:14px">年齢割引</h3>
        <table class="kv-table">${info.discounts.map((t) => row(t.label, t.value)).join("")}</table>
        <h3 style="margin-top:14px">購入方法</h3>
        <ul>${info.purchase.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <p style="font-size:.85rem;margin:10px 0 0">${esc(info.passNote)}</p>
      </div>

      <h2 class="sec-title"><span>ACCESS</span>会場</h2>
      <div class="info-box">
        <table class="kv-table">${row("会場", info.venue.name)}${row("住所", info.venue.address)}${row("電話", info.venue.tel)}</table>
        <h3 style="margin-top:14px">最寄り駅</h3>
        <ul>${info.venue.stations.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <h3 style="margin-top:14px">名古屋駅から</h3>
        <ul>${info.venue.fromNagoya.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <h3 style="margin-top:14px">お車の方</h3>
        <p style="font-size:.88rem;margin:0">${esc(info.venue.parking)}</p>
        <div class="link-list" style="margin-top:12px">
          <a class="link-btn" href="${info.venue.mapUrl}" target="_blank" rel="noopener">Googleマップで開く <span>↗</span></a>
          <a class="link-btn ghost" href="${info.venue.accessUrl}" target="_blank" rel="noopener">住所・アクセス（公式） <span>↗</span></a>
        </div>
      </div>

      <h2 class="sec-title"><span>NOTICE</span>注意事項</h2>
      <div class="info-box"><dl>${info.cautions.map((c) => `<dt>${esc(c.h)}</dt><dd>${esc(c.t)}</dd>`).join("")}</dl></div>

      <h2 class="sec-title"><span>LINKS</span>公式リンク</h2>
      <div class="link-list">${info.links.map((l) => `<a class="link-btn ghost" href="${l.url}" target="_blank" rel="noopener">${esc(l.label)} <span>↗</span></a>`).join("")}</div>
    `;
  }

  // ---------- 詳細モーダル ----------
  let lastFocus = null;
  function openModal(html, color) {
    lastFocus = document.activeElement;
    const m = $("#modal");
    $("#mContent").innerHTML = html;
    $(".modal-body").style.setProperty("--edge", color);
    m.hidden = false;
    document.body.style.overflow = "hidden";
    $(".modal-x").focus();
  }
  function closeModal() {
    $("#modal").hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function openEvent(id) {
    const e = events.find((x) => x.id === id);
    if (!e) return;
    const h = hallOf(e.hall);
    const fav = favs.has(e.id);
    const overl = favs.has(e.id) || e.free ? [] : events.filter((o) => favs.has(o.id) && !o.free && o.s < e.e && e.s < o.e);
    openModal(`
      <div class="card-meta">${e.free ? `<span class="pill free">FREE</span>` : ""}<span class="pill" style="--c:${h.color};--edge:${h.edge}">${esc(h.name)}</span>${e.type ? `<span>${esc(e.type)}</span>` : ""}</div>
      <h2 id="mTitle">${esc(e.title)}${e.subtitle ? ` <small>（${esc(e.subtitle)}）</small>` : ""}</h2>
      <table class="kv-table">
        <tr><th>開始</th><td>${e.start}</td></tr>
        <tr><th>終了予定</th><td>${e.endLabel}${e.end ? "" : "<small>（所要時間からの目安）</small>"}</td></tr>
        <tr><th>所要時間</th><td>${e.durLabel}</td></tr>
        ${e.free ? `<tr><th>参加条件</th><td>${esc(e.condition)}</td></tr>` : ""}
      </table>
      ${e.tentative ? `<p class="tent-note">※ 時間は仮です。確定し次第更新します。</p>` : ""}
      <p style="margin:14px 0">${esc(e.summary)}</p>
      <div class="m-notes"><strong>参加上の注意</strong><ul>
        ${(e.notes || []).map((n) => `<li>${esc(n)}</li>`).join("")}
        ${e.free ? "" : "<li>各イベントは先着順です</li>"}
        <li>撮影・録音はスタッフの案内に従ってください</li>
      </ul></div>
      ${e.credit ? `<p style="font-size:.75rem;color:var(--text-sub);margin:10px 0 0">制作協力：${esc(e.credit)}</p>` : ""}
      ${overl.length ? `<p class="overlap-tag" style="margin:12px 0 0;font-size:.85rem">⚠ MY予定の「${esc(overl[0].title)}」と時間が重なります</p>` : ""}
      <button class="fav-big" data-star="${e.id}" aria-pressed="${fav}">${fav ? "★ MY予定に登録済み（タップで解除）" : "☆ MY予定に追加"}</button>
    `, h.edge);
  }

  // ---------- イベント委譲 ----------
  document.addEventListener("click", (ev) => {
    const star = ev.target.closest("[data-star]");
    if (star) {
      ev.stopPropagation();
      const id = star.dataset.star;
      const inModal = !!star.closest("#modal");
      toggleFav(id);
      if (inModal) openEvent(id);
      return;
    }
    if (ev.target.closest("[data-close]")) return closeModal();
    if (ev.target.closest("[data-tt-zoom]")) {
      return openModal(`<h2 id="mTitle">公式タイムテーブル</h2>
        <div style="overflow:auto;-webkit-overflow-scrolling:touch;border-radius:8px">
        <img src="${kvSrc}" alt="名古屋店ふゆまつり2026 公式タイムテーブル" style="display:block;width:1100px;max-width:none;height:auto"></div>
        <p class="zoom-hint">横にスクロールできます</p>`, "var(--main)");
    }
    const card = ev.target.closest("[data-id]");
    if (card) return openEvent(card.dataset.id);
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !$("#modal").hidden) closeModal();
    if (ev.key === "Enter" && ev.target.matches(".card")) ev.target.click();
  });

  // ---------- 描画 ----------
  function renderAll() {
    renderTimetable();
    renderList();
    renderMy();
  }

  initHeader();
  buildFilter($("#ttFilter"), ttState, renderTimetable);
  buildFilter($("#listFilter"), listState, renderList);
  $("#q").addEventListener("input", (e) => { listState.q = e.target.value; renderList(); });
  renderFree();
  renderInfo();
  renderAll();
  initTabs();
  scrollToNow();

  // 現在時刻ラインを30秒ごとに更新
  setInterval(renderTimetable, 30 * 1000);
  // 別タブで変更されたお気に入りを反映
  window.addEventListener("storage", (e) => {
    if (e.key !== STORE_KEY) return;
    try { favs = new Set(JSON.parse(e.newValue || "[]")); } catch (_) {}
    renderAll();
  });
})();
