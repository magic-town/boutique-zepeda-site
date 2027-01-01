/* Boutique Zepeda: comportamiento compartido (sin dependencias). */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---- Enlace activo del menú según la ruta ---- */
  function normalize(path) {
    path = path.replace(/\/index(\.html)?$/, "/").replace(/\.html$/, "");
    return path.length > 1 ? path.replace(/\/$/, "") : "/";
  }

  var current = normalize(location.pathname);
  document.querySelectorAll(".site-nav__link").forEach(function (link) {
    if (normalize(link.getAttribute("href")) === current) {
      link.setAttribute("aria-current", "page");
    }
  });

  /* ---- Menú móvil ---- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu-principal");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".visually-hidden").textContent = open ? "Cerrar menú" : "Abrir menú";
    nav.classList.toggle("is-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }

  /* ---- Encabezado compacto al hacer scroll ---- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- Videos: en pausa (con su poster) si se prefiere menos movimiento ---- */
  function applyVideoMotion() {
    document.querySelectorAll("video[autoplay]").forEach(function (video) {
      if (reduceMotion.matches) {
        video.pause();
        video.removeAttribute("autoplay");
        video.dataset.autoplay = "true";
      } else if (video.dataset.autoplay === "true" || video.hasAttribute("autoplay")) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      }
    });
  }
  applyVideoMotion();

  /* ---- Texto dinámico (escritura y borrado) ---- */
  var typer = document.querySelector(".typewriter");
  var typerTimer = null;

  function startTypewriter() {
    if (!typer) return;
    var target = typer.querySelector(".typewriter__text");
    var phrases;
    try {
      phrases = JSON.parse(typer.dataset.phrases);
    } catch (err) {
      return;
    }
    if (!phrases.length) return;

    clearTimeout(typerTimer);
    if (reduceMotion.matches) {
      target.textContent = phrases[0];
      return;
    }

    var phraseIndex = 0;
    var charIndex = 0;
    var deleting = false;
    target.textContent = "";

    (function tick() {
      var phrase = phrases[phraseIndex];
      var delay;
      if (!deleting) {
        charIndex++;
        target.textContent = phrase.slice(0, charIndex);
        delay = 55 + Math.random() * 45;
        if (charIndex === phrase.length) {
          deleting = true;
          delay = 2400;
        }
      } else {
        charIndex--;
        target.textContent = phrase.slice(0, charIndex);
        delay = 28;
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          delay = 450;
        }
      }
      typerTimer = setTimeout(tick, delay);
    })();
  }
  startTypewriter();

  /* ---- Marquesina: sin huecos en pantallas anchas y a velocidad constante ---- */
  var MARQUEE_SPEED = 38; // px por segundo
  var track = document.querySelector(".marquee__track");

  function setupMarquee() {
    if (!track) return;
    // Quita las copias y mide una sola vuelta (los logos originales)
    track.querySelectorAll('[aria-hidden="true"]').forEach(function (li) { li.remove(); });
    var originals = Array.prototype.slice.call(track.children);
    var setWidth = track.getBoundingClientRect().width;
    if (!originals.length || !setWidth) return;

    // Copias hasta cubrir el ancho visible más una vuelta completa
    var needed = track.parentElement.clientWidth + setWidth;
    var total = setWidth;
    while (total < needed) {
      originals.forEach(function (li) {
        var copy = li.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        copy.querySelectorAll("img").forEach(function (img) { img.alt = ""; });
        track.appendChild(copy);
      });
      total += setWidth;
    }

    track.style.setProperty("--marquee-shift", -setWidth + "px");
    track.style.setProperty("--marquee-duration", (setWidth / MARQUEE_SPEED).toFixed(2) + "s");
  }
  setupMarquee();

  var marqueeWidth = window.innerWidth;
  var marqueeTimer = null;
  window.addEventListener("resize", function () {
    if (window.innerWidth === marqueeWidth) return; // ignora cambios solo de alto (barra del navegador móvil)
    marqueeWidth = window.innerWidth;
    clearTimeout(marqueeTimer);
    marqueeTimer = setTimeout(setupMarquee, 150);
  });

  /* ---- Aparición al entrar en pantalla ---- */
  var observer = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 })
    : null;

  function observeReveal(el) {
    if (observer) observer.observe(el);
    else el.classList.add("is-visible");
  }
  document.querySelectorAll(".reveal").forEach(observeReveal);

  /* ---- Catálogos: tarjetas generadas desde /CATALOGOS/catalogos.json ---- */
  function renderCatalogs() {
    var groups = document.querySelectorAll(".catalog-group[data-proveedor]");
    if (!groups.length) return;

    function el(tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    }

    function card(item, base, headingTag) {
      var li = el("li", "catalog-card");

      var cover = el("div", "catalog-card__cover");
      var img = el("img");
      img.src = item.portada;
      img.alt = "Catálogo " + item.categoria + " de " + item.proveedor;
      img.loading = "lazy";
      img.decoding = "async";
      cover.appendChild(img);

      var body = el("div", "catalog-card__body");
      body.appendChild(el(headingTag, "catalog-card__title", item.categoria));

      var button;
      if (base && item.pdf) {
        button = el("a", "btn catalog-card__btn", "Descargar PDF");
        button.href = base + item.pdf;
        button.setAttribute("download", "");
        button.setAttribute("aria-label", "Descargar catálogo " + item.categoria + " de " + item.proveedor + (item.temporada ? ", " + item.temporada : "") + " (PDF)");
      } else {
        button = el("span", "btn catalog-card__btn is-disabled", "Próximamente");
        button.setAttribute("aria-disabled", "true");
      }
      body.appendChild(button);

      li.appendChild(cover);
      li.appendChild(body);
      return li;
    }

    function seasonsOf(group) {
      return (group.dataset.temporadas || "").split("|").filter(Boolean);
    }

    // "Otoño-Invierno 26-27" → "otono-invierno-26-27"
    function slug(text) {
      return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
        .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    /* Panel: una columna por proveedor, con un enlace por temporada */
    var panel = document.querySelector(".catalogs-panel");

    function panelList(group) {
      var brand = document.getElementById("panel-" + group.id);
      return brand && brand.closest(".catalogs-panel__group").querySelector(".catalogs-panel__list");
    }

    function panelItem(group, season, id, count) {
      var li = el("li");
      var link = el("a", "catalogs-panel__link");
      link.href = "#" + id;
      link.appendChild(el("span", "catalogs-panel__label", season || "Otros catálogos"));
      link.appendChild(document.createTextNode(" "));
      var number = el("span", "catalogs-panel__count", String(count));
      number.appendChild(el("span", "visually-hidden", (count === 1 ? " catálogo de " : " catálogos de ") + group.dataset.proveedor));
      link.appendChild(number);
      li.appendChild(link);
      return li;
    }

    // Reserva las filas mientras llega el JSON, para que la página no salte
    groups.forEach(function (group) {
      var list = panelList(group);
      if (list) list.style.setProperty("--rows", seasonsOf(group).length);
    });

    function showError() {
      var intro = document.querySelector(".catalogs-intro");
      if (panel) panel.hidden = true;
      var notice = el("p", "catalogs-notice", "No pudimos cargar los catálogos. Pídelos por ");
      var link = el("a", "", "WhatsApp");
      link.href = "https://wa.me/527152535823";
      link.target = "_blank";
      link.rel = "noopener";
      notice.appendChild(link);
      notice.appendChild(document.createTextNode("."));
      if (intro) intro.appendChild(notice);
    }

    fetch("/CATALOGOS/catalogos.json")
      .then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.json();
      })
      .then(function (data) {
        var base = data.descargas || "";
        var items = data.catalogos || [];
        groups.forEach(function (group) {
          var mine = items.filter(function (item) { return item.proveedor === group.dataset.proveedor; });
          // Orden declarado en el HTML; una temporada no declarada va al final
          var seasons = seasonsOf(group);
          var list = panelList(group);
          mine.forEach(function (item) {
            var season = item.temporada || "";
            if (seasons.indexOf(season) !== -1) return;
            // Sin temporada no hay subtítulo: va al inicio para no confundirse con la subcategoría anterior
            if (season) seasons.push(season);
            else seasons.unshift(season);
          });
          seasons.forEach(function (season) {
            var inSeason = mine.filter(function (item) { return (item.temporada || "") === season; });
            if (!inSeason.length) return;
            var block = el("div", "catalog-subgroup");
            block.id = group.id + "-" + (slug(season) || "otros");
            if (list) list.appendChild(panelItem(group, season, block.id, inSeason.length));
            if (season) block.appendChild(el("h3", "catalog-subgroup__title", season));
            var grid = el("ul", "catalog-grid");
            block.appendChild(grid);
            group.appendChild(block);
            inSeason.forEach(function (item) {
              var node = card(item, base, season ? "h4" : "h3");
              grid.appendChild(node);
            });
          });
          group.hidden = mine.length === 0;
          if (list) {
            list.style.removeProperty("--rows");
            list.parentNode.hidden = group.hidden;
          }
        });
        // Las secciones no existían cuando el navegador buscó el ancla de la URL
        var target = location.hash && document.getElementById(location.hash.slice(1));
        if (target && target.closest(".catalog-group")) target.scrollIntoView({ behavior: "instant" });
      })
      .catch(showError);
  }
  renderCatalogs();

  /* ---- Formulario de Contacto: envío provisional con FormSubmit (ver docs/ESTADO.md) ---- */
  function setupContactForm() {
    var form = document.querySelector("form[data-ajax]");
    if (!form || !window.fetch || !window.FormData) return; // queda el POST normal
    var button = form.querySelector('[type="submit"]');
    var status = form.querySelector(".contact-form__status");
    var label = button.textContent;

    function show(text, state) {
      status.className = "contact-form__status" + (state ? " " + state : "");
      status.textContent = text;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = "Enviando…";
      show("", "");

      fetch(form.dataset.ajax, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      })
        .then(function (res) {
          if (!res.ok) throw new Error(res.status);
          return res.json();
        })
        .then(function (data) {
          // FormSubmit responde 200 también cuando rechaza: solo cuenta success
          if (String(data.success) !== "true") throw new Error(data.message);
          form.reset();
          show("¡Gracias! Recibimos tus comentarios y te responderemos pronto.", "is-ok");
        })
        .catch(function () {
          // Se conserva lo escrito para reintentar
          show("No pudimos enviar tus comentarios. Inténtalo de nuevo o escríbenos por ", "is-error");
          var link = document.createElement("a");
          link.href = "https://wa.me/527152535823";
          link.target = "_blank";
          link.rel = "noopener";
          link.textContent = "WhatsApp";
          status.appendChild(link);
          status.appendChild(document.createTextNode("."));
        })
        .then(function () {
          button.disabled = false;
          button.textContent = label;
        });
    });
  }
  setupContactForm();

  /* ---- Aviso de plazo: al vencer data-cierre muestra el texto de data-cerrado ---- */
  document.querySelectorAll("[data-cierre]").forEach(function (el) {
    if (Date.now() >= Date.parse(el.dataset.cierre)) el.textContent = el.dataset.cerrado;
  });

  /* ---- Reaccionar si cambia la preferencia de movimiento ---- */
  var onMotionChange = function () {
    applyVideoMotion();
    startTypewriter();
  };
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", onMotionChange);
  } else if (reduceMotion.addListener) {
    reduceMotion.addListener(onMotionChange);
  }

  /* ---- Año del pie de página ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
