(() => {
  "use strict";

  const cfg = Object.assign(
    {
      serverIp: "213.171.18.152:32913",
      version: "1.21.11",
      discordUrl: "",
      shopUrl: "",
      refreshMs: 60000
    },
    window.CRYZZILA || {}
  );

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- toast ---------- */

  let toastTimer = 0;

  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("is-visible"), 2400);
  }

  /* ---------- static content from config ---------- */

  $$("[data-ip]").forEach((el) => {
    el.textContent = cfg.serverIp;
  });

  $$("[data-version]").forEach((el) => {
    el.textContent = cfg.version;
  });

  $$("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- links ---------- */

  const links = { discord: cfg.discordUrl, shop: cfg.shopUrl };

  $$("[data-link]").forEach((el) => {
    const key = el.getAttribute("data-link");
    const url = (links[key] || "").trim();

    if (url) {
      el.setAttribute("href", url);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      el.setAttribute("href", "#");
      el.setAttribute("aria-disabled", "true");
      el.classList.add("is-disabled");
      el.addEventListener("click", (event) => {
        event.preventDefault();
        toast(
          key === "discord"
            ? "Ссылка на Discord пока не добавлена"
            : "Ссылка на магазин пока не добавлена"
        );
      });
    }
  });

  /* ---------- copy IP ---------- */

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      /* переходим к запасному способу */
    }

    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  let copyTimer = 0;

  $$("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const ok = await copyText(cfg.serverIp);
      toast(ok ? "IP скопирован" : "Не вышло скопировать — выдели IP вручную");

      if (!ok) return;

      $$("[data-copy]").forEach((el) => el.classList.add("is-copied"));
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        $$("[data-copy]").forEach((el) => el.classList.remove("is-copied"));
      }, 1800);
    });
  });

  /* ---------- mobile nav ---------- */

  const nav = $(".nav");
  const navToggle = $(".nav__toggle");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    $$("#nav-mobile a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(event.target)) closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    $$(".reveal").forEach((el) => observer.observe(el));
  }

  /* ---------- shop order ---------- */

  const orderForm = $("#order-form");

  if (orderForm) {
    const nickInput = orderForm.elements.nick;
    const tierInput = orderForm.elements.tier;
    const contactInput = orderForm.elements.contact;
    const agreeInput = orderForm.elements.agree;
    const errorEl = $("#order-error");
    const resultEl = $("#order-result");
    const textEl = $("#order-text");

    $$("[data-order]").forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.getAttribute("data-order");
        if (value) tierInput.value = value;

        orderForm.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start"
        });

        window.setTimeout(() => nickInput.focus({ preventScroll: true }), reduceMotion ? 0 : 420);
      });
    });

    orderForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (errorEl) errorEl.textContent = "";
      if (resultEl) resultEl.hidden = true;

      const nick = nickInput.value.trim();
      const contact = contactInput.value.trim();

      if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) {
        if (errorEl) errorEl.textContent = "Ник: 3–16 символов, латиница, цифры и подчёркивание.";
        nickInput.focus();
        return;
      }

      if (contact.length < 3) {
        if (errorEl) errorEl.textContent = "Укажи Discord или почту — туда придёт ответ.";
        contactInput.focus();
        return;
      }

      if (!agreeInput.checked) {
        if (errorEl) errorEl.textContent = "Подтверди возраст и согласие с правилами.";
        agreeInput.focus();
        return;
      }

      const text = [
        "Заявка на привилегию · SMP CryzZiLA",
        "Ранг: " + tierInput.value,
        "Ник: " + nick,
        "Контакт: " + contact
      ].join("\n");

      if (textEl) textEl.textContent = text;
      if (resultEl) {
        resultEl.hidden = false;
        resultEl.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "nearest"
        });
      }
      toast("Заявка готова — скопируй и отправь в Discord");
    });

    const copyOrder = $("[data-copy-order]");

    if (copyOrder) {
      copyOrder.addEventListener("click", async () => {
        const ok = await copyText((textEl && textEl.textContent) || "");
        toast(ok ? "Заявка скопирована" : "Не вышло скопировать — выдели текст вручную");
      });
    }
  }

  /* ---------- live status ---------- */

  const els = {
    card: $("#status"),
    live: $("#status-live"),
    label: $("#status-label"),
    online: $("#players-online"),
    max: $("#players-max"),
    meter: $("#players-meter"),
    version: $("#server-version"),
    updated: $("#status-updated"),
    motd: $("#status-motd"),
    navLive: $("#nav-live"),
    navPlayers: $("#nav-players")
  };

  let lastFetch = 0;

  function setState(state) {
    [els.card, els.navLive].forEach((el) => {
      if (!el) return;
      el.classList.remove("is-online", "is-offline", "is-error");
      if (state) el.classList.add(state);
    });
  }

  function timeNow() {
    return new Date().toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function render(data) {
    if (!data) {
      setState("is-error");
      if (els.label) els.label.textContent = "нет данных";
      if (els.online) els.online.textContent = "—";
      if (els.max) els.max.textContent = "—";
      if (els.meter) els.meter.style.width = "0%";
      if (els.motd) els.motd.textContent = "Мониторинг не ответил. Проверь соединение и обнови страницу.";
      if (els.updated) els.updated.textContent = timeNow();
      if (els.navPlayers) els.navPlayers.textContent = "—";
      return;
    }

    if (!data.online) {
      setState("is-offline");
      if (els.label) els.label.textContent = "офлайн";
      if (els.online) els.online.textContent = "0";
      if (els.max) els.max.textContent = String(data.max || 100);
      if (els.meter) els.meter.style.width = "0%";
      if (els.version) els.version.textContent = cfg.version;
      if (els.motd) els.motd.textContent = "Сервер сейчас выключен. Загляни позже или напиши в Discord.";
      if (els.updated) els.updated.textContent = timeNow();
      if (els.navPlayers) els.navPlayers.textContent = "офлайн";
      return;
    }

    const online = Number.isFinite(data.online_players) ? data.online_players : 0;
    const max = Number.isFinite(data.max) && data.max > 0 ? data.max : 100;
    const percent = Math.min(100, Math.round((online / max) * 100));

    setState("is-online");
    if (els.label) els.label.textContent = "онлайн";
    if (els.online) els.online.textContent = String(online);
    if (els.max) els.max.textContent = String(max);
    if (els.meter) els.meter.style.width = percent + "%";
    if (els.version) els.version.textContent = data.version || cfg.version;
    if (els.motd) els.motd.textContent = data.motd || "Сервер онлайн. Заходи.";
    if (els.updated) els.updated.textContent = timeNow();
    if (els.navPlayers) els.navPlayers.textContent = online + "/" + max;
  }

  async function getJson(url, timeout = 9000) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return await response.json();
    } finally {
      window.clearTimeout(timer);
    }
  }

  function fromMcSrvStat(payload) {
    if (!payload || typeof payload !== "object") return null;
    if (!payload.online) return { online: false };

    const players = payload.players || {};
    const motd = payload.motd && Array.isArray(payload.motd.clean) ? payload.motd.clean.join(" ") : "";

    return {
      online: true,
      online_players: Number(players.online) || 0,
      max: Number(players.max) || 0,
      version: typeof payload.version === "string" ? payload.version : cfg.version,
      motd: motd.trim()
    };
  }

  function fromMcStatus(payload) {
    if (!payload || typeof payload !== "object") return null;
    if (!payload.online) return { online: false };

    const players = payload.players || {};
    const motd = payload.motd || {};
    const clean = Array.isArray(motd.clean) ? motd.clean.join(" ") : motd.clean || "";

    return {
      online: true,
      online_players: Number(players.online) || 0,
      max: Number(players.max) || 0,
      version: (payload.version && (payload.version.name_clean || payload.version.name_raw)) || cfg.version,
      motd: String(clean).trim()
    };
  }

  async function refreshStatus() {
    const ip = cfg.serverIp;
    let data = null;

    try {
      data = fromMcSrvStat(await getJson("https://api.mcsrvstat.us/3/" + ip));
    } catch (error) {
      data = null;
    }

    if (!data || data.online === false) {
      try {
        const fallback = fromMcStatus(await getJson("https://api.mcstatus.io/v2/status/java/" + ip));
        if (fallback) data = fallback;
      } catch (error) {
        if (!data) data = null;
      }
    }

    render(data);
    lastFetch = Date.now();
  }

  if (els.card) {
    refreshStatus();
    window.setInterval(refreshStatus, Math.max(30000, Number(cfg.refreshMs) || 60000));

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) return;
      if (Date.now() - lastFetch > 30000) refreshStatus();
    });
  }
})();
