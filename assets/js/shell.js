(() => {
  const LINKS = [
    { href: "/pages/dashboard.html", label: "Обзор" },
    { href: "/pages/students.html", label: "Ученики" },
    { href: "/pages/group-session.html", label: "Стрельба взвода" },
    { href: "/pages/charts.html", label: "Графики" },
    { href: "/pages/catalogs.html", label: "Справочники" },
    { href: "/pages/import.html", label: "Импорт" },
    { href: "/pages/online.html", label: "Онлайн" },
  ];

  function ensureToastHost() {
    let host = document.querySelector(".toast-host");
    if (!host) {
      host = document.createElement("div");
      host.className = "toast-host";
      document.body.appendChild(host);
    }
    return host;
  }

  function toast(message, kind = "info") {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<strong class="${kind === "error" ? "bad" : kind === "ok" ? "ok" : "warn"}">${
      kind === "error" ? "Ошибка" : kind === "ok" ? "Готово" : "Статус"
    }</strong><div style="margin-top:4px">${message}</div>`;
    ensureToastHost().appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  function currentPath() {
    return location.pathname.replace(/\/+$/, "") || "/";
  }

  function mountNav({ landing = false } = {}) {
    if (document.querySelector(".topnav")) return;
    const nav = document.createElement("header");
    nav.className = "topnav";
    const path = currentPath();
    const links = landing
      ? `<nav class="nav-links"><a href="/pages/dashboard.html">Открыть веб-версию</a></nav>`
      : `<nav class="nav-links app-nav">${LINKS.map((l) => {
          const active = path.endsWith(l.href.replace("/pages/", "")) || path === l.href;
          return `<a href="${l.href}" class="${active ? "active" : ""}">${l.label}</a>`;
        }).join("")}</nav>`;

    nav.innerHTML = `
      <a class="brand" href="${landing ? "/" : "/pages/dashboard.html"}">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>Огневая кафедра</span>
      </a>
      ${links}
      <div class="nav-spacer"></div>
      <div class="status-pill" id="onlinePill"><span class="dot"></span><span data-label>○ OFFLINE</span></div>
    `;
    document.body.prepend(nav);
  }

  async function refreshStatusPill() {
    const pill = document.getElementById("onlinePill");
    if (!pill || !window.SA?.api) return;
    try {
      const st = await SA.api.status();
      const label = pill.querySelector("[data-label]");
      if (st.online_enabled) {
        pill.classList.add("online");
        label.textContent = `● ONLINE · …${st.license_hint || "****"}`;
      } else {
        pill.classList.remove("online");
        label.textContent = "○ OFFLINE";
      }
      window.__SA_STATUS__ = st;
      document.dispatchEvent(new CustomEvent("sa:status", { detail: st }));
    } catch {
      /* API недоступен — лендинг без бэкенда */
    }
  }

  function qs(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function modal({ title, bodyHtml, confirmText = "Сохранить", onConfirm }) {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <h3>${title}</h3>
        <div class="modal-body">${bodyHtml}</div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-close>Отмена</button>
          <button type="button" class="btn btn-primary" data-ok>${confirmText}</button>
        </div>
      </div>`;
    const close = () => backdrop.remove();
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.matches("[data-close]")) close();
    });
    backdrop.querySelector("[data-ok]").addEventListener("click", async () => {
      try {
        await onConfirm(backdrop);
        close();
      } catch (err) {
        toast(err.message || String(err), "error");
      }
    });
    document.body.appendChild(backdrop);
    return backdrop;
  }

  window.SA = window.SA || {};
  Object.assign(window.SA, {
    toast,
    mountNav,
    refreshStatusPill,
    qs,
    modal,
    ready(fn) {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", fn);
      } else {
        fn();
      }
    },
  });
})();
