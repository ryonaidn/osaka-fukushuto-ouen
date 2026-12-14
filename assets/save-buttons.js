/* 保存ボタン: 画像・音声・動画すべてに保存（ダウンロード）ボタンを付ける。
   当サイト制作の画像・音声・動画は転載可・拡散歓迎（v45.4）。
   クロスオリジン（保管庫）でも保存できるよう fetch→blob→download。
   失敗時は新規タブで開く。 */
(function () {
  "use strict";
  var CSS = ".save-btn{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:6px 14px;margin:6px 0 10px;border:2px solid #0b6e4f;border-radius:999px;background:#fff;color:#0b6e4f;font-size:14px;font-weight:700;cursor:pointer;line-height:1.2}.save-btn:hover{background:#e6f4ee}.save-btn:active{transform:translateY(1px)}.save-btn[disabled]{opacity:.6;cursor:wait}@media (prefers-color-scheme:dark){.save-btn{background:#12352a;color:#7fe3bb;border-color:#2ea37c}}";
  var style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  function filename(url) {
    try {
      var p = new URL(url, location.href).pathname;
      var n = decodeURIComponent(p.split("/").pop() || "download");
      return n || "download";
    } catch (e) { return "download"; }
  }
  function save(url, btn) {
    var name = filename(url);
    btn.disabled = true;
    var old = btn.textContent;
    btn.textContent = "保存中…";
    fetch(url, { mode: "cors" }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.blob();
    }).then(function (blob) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      btn.textContent = "保存しました";
      setTimeout(function () { btn.textContent = old; btn.disabled = false; }, 2000);
    }).catch(function () {
      btn.textContent = old;
      btn.disabled = false;
      window.open(url, "_blank", "noopener");
    });
  }
  function makeBtn(url, kind) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "save-btn";
    b.textContent = "⬇ " + kind + "を保存";
    b.setAttribute("aria-label", kind + "を保存する（転載可）");
    b.addEventListener("click", function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      save(url, b);
    });
    return b;
  }
  function alreadyHasDownload(el, url) {
    var box = el.closest("figure, li") || el.parentElement;
    if (!box) return false;
    var links = box.querySelectorAll("a[download]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].href === new URL(url, location.href).href) return true;
    }
    return false;
  }
  function insertAfter(el, btn) {
    var anchor = el;
    var a = el.closest ? el.closest("a") : null;
    if (a && a.contains(el)) anchor = a;
    var fig = anchor.closest ? anchor.closest("figure") : null;
    if (fig && fig.contains(anchor)) anchor = fig;
    if (anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
  }
  function scan() {
    document.querySelectorAll("img:not([data-save-btn])").forEach(function (img) {
      var src = img.currentSrc || img.src || "";
      if (!src || src.indexOf("data:") === 0) return;
      if (img.closest("header, nav, .to-top, .site-header")) return;
      var w = img.getBoundingClientRect().width;
      if (w && w < 72) return; /* アイコン類は除く */
      if (!w) return; /* 非表示中は表示されたときに付ける */
      img.dataset.saveBtn = "1";
      if (alreadyHasDownload(img, src)) return;
      var btn = makeBtn(src, "画像"); btn.dataset.saveFor = src;
      insertAfter(img, btn);
      img.addEventListener("load", function () {
        var s2 = img.currentSrc || img.src;
        if (s2 && s2 !== btn.dataset.saveFor) {
          var nb = makeBtn(s2, "画像"); nb.dataset.saveFor = s2;
          btn.replaceWith(nb); btn = nb;
        }
      });
    });
    document.querySelectorAll("video:not([data-save-btn]), audio:not([data-save-btn])").forEach(function (el) {
      var src = el.currentSrc || el.src || (el.querySelector("source") || {}).src || "";
      if (!src) return; /* src未設定のプレイヤーは設定後に付ける */
      el.dataset.saveBtn = "1";
      var kind = el.tagName === "VIDEO" ? "動画" : "音声";
      var btn = makeBtn(src, kind);
      btn.dataset.saveFor = src;
      insertAfter(el, btn);
      /* 再生対象が切り替わるプレイヤー（ラジオ等）に追従 */
      el.addEventListener("loadedmetadata", function () {
        var s = el.currentSrc || el.src;
        if (s && s !== btn.dataset.saveFor) {
          btn.dataset.saveFor = s;
          btn.onclick = null;
          var nb = makeBtn(s, kind);
          nb.dataset.saveFor = s;
          btn.replaceWith(nb); btn = nb;
        }
      });
    });
    /* メディアファイルへの直リンク（画像・音声・動画）にも付ける */
    document.querySelectorAll('a[href]:not([data-save-btn]):not([download])').forEach(function (a) {
      var href = a.href || "";
      if (!/\.(jpe?g|png|gif|webp|mp4|webm|mp3|m4a|wav|ogg)(\?|#|$)/i.test(href)) return;
      if (a.querySelector("img, video, audio")) return;
      if (a.closest("header, nav, footer")) return;
      a.dataset.saveBtn = "1";
      var kind = /\.(mp4|webm)(\?|#|$)/i.test(href) ? "動画" : /\.(mp3|m4a|wav|ogg)(\?|#|$)/i.test(href) ? "音声" : "画像";
      insertAfter(a, makeBtn(href, kind));
    });
  }
  var timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(scan, 250); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan);
  else scan();
  window.addEventListener("load", schedule);
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "class", "style", "hidden", "open"] });
})();
