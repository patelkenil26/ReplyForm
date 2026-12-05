/**
 * ReplyForm Embed SDK
 * https://replyform.kenilpatel.in
 *
 * 1. Inline embeds   : keeps a ReplyForm <iframe> exactly as tall as its content (no scrollbars).
 * 2. Popup           : any element with  data-replyform-popup="<form url>"  opens the form in a modal.
 * 3. Floating button : <script src=".../embed.js" data-replyform-float="<form url>"> adds a
 *                      button in the corner of the page that opens the form in a modal.
 *
 * JavaScript API:  ReplyForm.open(formUrl)  /  ReplyForm.close()
 */
(function () {
  if (typeof window === "undefined") return;
  if (window.__replyform_embed_initialized) return;
  window.__replyform_embed_initialized = true;

  var ownScript = document.currentScript;

  /* ---------- 1. Auto-resize inline iframes ---------- */
  function handleResizeMessage(event) {
    if (
      !event ||
      !event.data ||
      (event.data.type !== "replyform:resize" && event.data.type !== "chaiform:resize")
    )
      return;

    var newHeight = event.data.height;
    if (!newHeight || typeof newHeight !== "number") return;

    var iframes = document.querySelectorAll('iframe[src*="/form/"]');
    for (var i = 0; i < iframes.length; i++) {
      var iframe = iframes[i];
      // The popup has a fixed size and scrolls on its own.
      if (iframe.hasAttribute("data-replyform-popup-frame")) continue;
      try {
        if (iframe.contentWindow === event.source) {
          iframe.style.height = newHeight + 8 + "px";
        }
      } catch (e) {
        // Fallback matching if cross-origin access restricts contentWindow comparison
        iframe.style.height = newHeight + 8 + "px";
      }
    }
  }
  window.addEventListener("message", handleResizeMessage, false);

  /* ---------- Shared styles ---------- */
  var styleEl = document.createElement("style");
  styleEl.textContent =
    ".replyform-overlay{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);}" +
    ".replyform-overlay.replyform-open{display:flex;}" +
    ".replyform-modal{position:relative;width:100%;max-width:640px;height:min(760px,92vh);background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,.35);}" +
    ".replyform-modal iframe{width:100%;height:100%;border:0;display:block;}" +
    ".replyform-close{position:absolute;top:10px;right:10px;z-index:2;width:34px;height:34px;border:0;border-radius:50%;background:rgba(0,0,0,.65);color:#fff;font-size:20px;line-height:34px;text-align:center;cursor:pointer;}" +
    ".replyform-float{position:fixed;bottom:20px;z-index:2147482000;border:0;border-radius:999px;padding:12px 20px;font:600 14px/1 system-ui,-apple-system,Segoe UI,sans-serif;background:#111;color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.3);}" +
    ".replyform-float.replyform-right{right:20px;}.replyform-float.replyform-left{left:20px;}";
  document.head.appendChild(styleEl);

  /* ---------- 2. Popup ---------- */
  var overlay = null;
  var frame = null;

  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "replyform-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    var modal = document.createElement("div");
    modal.className = "replyform-modal";

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "replyform-close";
    closeBtn.setAttribute("aria-label", "Close form");
    closeBtn.innerHTML = "&times;";
    closeBtn.addEventListener("click", closePopup);

    frame = document.createElement("iframe");
    frame.setAttribute("data-replyform-popup-frame", "true");
    frame.setAttribute("title", "ReplyForm");
    frame.setAttribute("allow", "clipboard-write");

    modal.appendChild(closeBtn);
    modal.appendChild(frame);
    overlay.appendChild(modal);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closePopup();
    });
    document.body.appendChild(overlay);
  }

  function withEmbedParam(url) {
    try {
      var u = new URL(url, window.location.href);
      if (!u.searchParams.has("embed")) u.searchParams.set("embed", "true");
      return u.toString();
    } catch (e) {
      return url;
    }
  }

  function openPopup(url) {
    if (!url) return;
    ensureOverlay();
    frame.src = withEmbedParam(url);
    overlay.classList.add("replyform-open");
    document.documentElement.style.overflow = "hidden";
  }

  function closePopup() {
    if (!overlay) return;
    overlay.classList.remove("replyform-open");
    document.documentElement.style.overflow = "";
    if (frame) frame.src = "about:blank";
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePopup();
  });

  // Any element with data-chaiform-popup opens the form when clicked.
  document.addEventListener("click", function (e) {
    var el = e.target;
    while (el && el !== document) {
      var url =
        el.getAttribute &&
        (el.getAttribute("data-replyform-popup") || el.getAttribute("data-chaiform-popup"));
      if (url) {
        e.preventDefault();
        openPopup(url);
        return;
      }
      el = el.parentNode;
    }
  });

  /* ---------- 3. Floating button ---------- */
  function addFloatingButton(url, text, position, color, textColor) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "replyform-float " + (position === "left" ? "replyform-left" : "replyform-right");
    btn.textContent = text || "Feedback";
    if (color) btn.style.background = color;
    if (textColor) btn.style.color = textColor;
    btn.addEventListener("click", function () {
      openPopup(url);
    });
    document.body.appendChild(btn);
  }

  function initFloating() {
    if (!ownScript) return;
    var url =
      ownScript.getAttribute("data-replyform-float") ||
      ownScript.getAttribute("data-chaiform-float");
    if (!url) return;
    addFloatingButton(
      url,
      ownScript.getAttribute("data-text"),
      ownScript.getAttribute("data-position"),
      ownScript.getAttribute("data-color"),
      ownScript.getAttribute("data-text-color"),
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFloating);
  } else {
    initFloating();
  }

  window.ReplyForm = { open: openPopup, close: closePopup };
  // Old names stay working for sites that embedded forms before the rename.
  window.ChaiForm = window.ReplyForm;
})();
