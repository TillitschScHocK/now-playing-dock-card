/*
 * Now Playing Dock Card – a minimal floating "now playing" pill for Home Assistant
 * https://github.com/TillitschScHocK/now-playing-dock-card
 *
 * Shows whatever is playing on a list of speakers, collapses into a bubble
 * towards the screen edge, has a quick panel for volume / speakers / seeking
 * and a visual editor.
 */
const MPC_VERSION = "1.0.1";

const MPC_DEFAULTS = {
  entities: [],
  names: {},
  position: "bottom-center",
  show_when: "active",
  include_idle: true,
  grace_period: 5,
  width: 340,
  offset_x: 12,
  offset_y: 10,
  z_index: 4, // below Bubble Card pop-ups (5), so pop-ups always cover the card
  radius: 22,
  opacity: 0.82,
  blur: 16,
  background: "glass",
  accent_color: "auto",
  art_shape: "rounded",
  collapsed_shape: "circle",
  collapsed_radius: null,
  collapsible: true,
  collapse_direction: "auto",
  collapse_style: "bubble",
  start_collapsed: false,
  remember_state: true,
  auto_collapse: 0,
  collapse_on_pause: false,
  show_progress: true,
  show_equalizer: true,
  show_prev_next: false,
  show_collapse_button: true,
  marquee: true,
  marquee_speed: 30,
  subtitle: "{artist} · {state} {room}",
  fallback_image: "",
  tap_action: "panel",
  hold_action: "more-info",
  art_tap_action: "collapse",
  swipe: true,
  haptics: true,
  panel_show_players: true,
  panel_show_volume: true,
  panel_show_seek: true,
};

const MPC_I18N = {
  de: {
    playing: "Spielt auf", paused: "Pausiert auf", idle: "Bereit auf", nothing: "Nichts spielt",
    no_music: "Keine Musik", no_title: "Kein Titel", speakers: "Lautsprecher", volume: "Lautstärke",
    pause_all: "Alle pausieren", off: "Aus", unavailable: "Nicht verfügbar", preview: "Vorschau",
    floating: "Schwebt im Dashboard", pinned: "Fixiert", auto: "Automatisch",
    "bottom-center": "unten mittig", "bottom-left": "unten links", "bottom-right": "unten rechts",
    "top-center": "oben mittig", "top-left": "oben links", "top-right": "oben rechts",
  },
  en: {
    playing: "Playing on", paused: "Paused on", idle: "Ready on", nothing: "Nothing playing",
    no_music: "No music", no_title: "No title", speakers: "Speakers", volume: "Volume",
    pause_all: "Pause all", off: "Off", unavailable: "Unavailable", preview: "Preview",
    floating: "Floats over the dashboard", pinned: "Pinned", auto: "Automatic",
    "bottom-center": "bottom center", "bottom-left": "bottom left", "bottom-right": "bottom right",
    "top-center": "top center", "top-left": "top left", "top-right": "top right",
  },
  fr: {
    playing: "Lecture sur", paused: "En pause sur", idle: "Prêt sur", nothing: "Aucune lecture",
    no_music: "Pas de musique", no_title: "Sans titre", speakers: "Enceintes", volume: "Volume",
    pause_all: "Tout mettre en pause", off: "Éteint", unavailable: "Indisponible", preview: "Aperçu",
    floating: "Flotte sur le tableau de bord", pinned: "Épinglé", auto: "Automatique",
    "bottom-center": "en bas au centre", "bottom-left": "en bas à gauche", "bottom-right": "en bas à droite",
    "top-center": "en haut au centre", "top-left": "en haut à gauche", "top-right": "en haut à droite",
  },
  es: {
    playing: "Sonando en", paused: "En pausa en", idle: "Listo en", nothing: "Nada sonando",
    no_music: "Sin música", no_title: "Sin título", speakers: "Altavoces", volume: "Volumen",
    pause_all: "Pausar todo", off: "Apagado", unavailable: "No disponible", preview: "Vista previa",
    floating: "Flota sobre el panel", pinned: "Fijado", auto: "Automático",
    "bottom-center": "abajo centro", "bottom-left": "abajo izquierda", "bottom-right": "abajo derecha",
    "top-center": "arriba centro", "top-left": "arriba izquierda", "top-right": "arriba derecha",
  },
  it: {
    playing: "In riproduzione su", paused: "In pausa su", idle: "Pronto su", nothing: "Niente in riproduzione",
    no_music: "Nessuna musica", no_title: "Senza titolo", speakers: "Altoparlanti", volume: "Volume",
    pause_all: "Metti tutto in pausa", off: "Spento", unavailable: "Non disponibile", preview: "Anteprima",
    floating: "Fluttua sulla dashboard", pinned: "Fissato", auto: "Automatico",
    "bottom-center": "in basso al centro", "bottom-left": "in basso a sinistra", "bottom-right": "in basso a destra",
    "top-center": "in alto al centro", "top-left": "in alto a sinistra", "top-right": "in alto a destra",
  },
  nl: {
    playing: "Speelt op", paused: "Gepauzeerd op", idle: "Klaar op", nothing: "Er speelt niets",
    no_music: "Geen muziek", no_title: "Geen titel", speakers: "Speakers", volume: "Volume",
    pause_all: "Alles pauzeren", off: "Uit", unavailable: "Niet beschikbaar", preview: "Voorbeeld",
    floating: "Zweeft boven het dashboard", pinned: "Vastgezet", auto: "Automatisch",
    "bottom-center": "onder midden", "bottom-left": "linksonder", "bottom-right": "rechtsonder",
    "top-center": "boven midden", "top-left": "linksboven", "top-right": "rechtsboven",
  },
  pl: {
    playing: "Odtwarzanie na", paused: "Wstrzymano na", idle: "Gotowy na", nothing: "Nic nie gra",
    no_music: "Brak muzyki", no_title: "Bez tytułu", speakers: "Głośniki", volume: "Głośność",
    pause_all: "Wstrzymaj wszystkie", off: "Wyłączony", unavailable: "Niedostępny", preview: "Podgląd",
    floating: "Unosi się nad panelem", pinned: "Przypięty", auto: "Automatycznie",
    "bottom-center": "dół środek", "bottom-left": "dół lewo", "bottom-right": "dół prawo",
    "top-center": "góra środek", "top-left": "góra lewo", "top-right": "góra prawo",
  },
};

/* Language of the logged-in user (HA profile setting), falling back to English */
const mpcLang = (hass) => {
  const l = ((hass && ((hass.locale && hass.locale.language) || hass.language)) || "en").toLowerCase();
  return l.split(/[-_]/)[0];
};

// media_player supported_features bits
const F = { PAUSE: 1, SEEK: 2, VOLUME_SET: 4, VOLUME_MUTE: 8, PREV: 16, NEXT: 32, PLAY: 16384, SHUFFLE: 32768, REPEAT: 262144 };

const ICONS = {
  play: "M8 5v14l11-7z",
  pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
  next: "M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z",
  prev: "M6 6h2v12H6zm3.5 6l8.5 6V6z",
  chevronLeft: "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",
  chevronRight: "M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z",
  volume: "M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
  mute: "M16.5 12A4.5 4.5 0 0014 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0021 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z",
  shuffle: "M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z",
  repeat: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z",
  repeatOne: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z",
  speaker: "M17 2H7c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 16c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8a3 3 0 100 6 3 3 0 000-6z",
  note: "M12 3v10.55A4 4 0 1014 17V7h4V3h-6z",
  pin: "M16 9V4h1V2H7v2h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z",
};

const svg = (d, size = 20) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="${d}"></path></svg>`;

const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const fmtTime = (s) => {
  if (!isFinite(s) || s < 0) return "0:00";
  s = Math.floor(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

const cleanText = (t) => {
  if (t == null) return "";
  t = String(t).replace(/\s*[-–]\s*undefined\s*$/i, "").trim();
  return /^(undefined|null)$/i.test(t) ? "" : t;
};

const ACTIVE_STATES = ["playing", "paused", "idle", "on", "buffering"];

class NowPlayingDockCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._collapsed = false;
    this._panelOpen = false;
    this._pinned = null;
    this._last = null;
    this._lastSeen = 0;
    this._opt = null;
    this._accent = null;
    this._built = false;
  }

  /* ------------------------------------------------------------ HA API */
  static getConfigElement() {
    return document.createElement("now-playing-dock-card-editor");
  }

  static getStubConfig(hass) {
    const players = Object.keys((hass && hass.states) || {}).filter((e) => e.startsWith("media_player.")).slice(0, 4);
    return { entities: players, position: "bottom-center" };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    const entities = [].concat(config.entities || [], config.entity ? [config.entity] : []);
    const list = entities
      .map((e) => (typeof e === "string" ? e : e && e.entity))
      .filter((e, i, a) => e && a.indexOf(e) === i);
    const names = Object.assign({}, config.names || {});
    entities.forEach((e) => { if (e && typeof e === "object" && e.entity && e.name) names[e.entity] = e.name; });
    this._raw = config;
    this._config = Object.assign({}, MPC_DEFAULTS, config, { _players: list, _names: names });
    this._storeKey = "now-playing-dock-card:" + (config.id || list.join(","));
    if (this._config.remember_state && this._config.collapsible) {
      const saved = localStorage.getItem(this._storeKey);
      this._collapsed = saved == null ? !!this._config.start_collapsed : saved === "1";
    } else {
      this._collapsed = !!this._config.collapsible && !!this._config.start_collapsed;
    }
    this._built = false;
    this._build();
    if (this._hass) this._update();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    this._update();
  }

  get hass() { return this._hass; }

  getCardSize() { return this._isFloating() ? 0 : 1; }

  getGridOptions() { return { columns: 12, rows: this._isFloating() ? 1 : 2, min_rows: 1 }; }

  connectedCallback() {
    this._onDocDown = (e) => {
      if (!this._panelOpen) return;
      if (!e.composedPath().includes(this)) this._setPanel(false);
    };
    document.addEventListener("pointerdown", this._onDocDown, true);
    this._tick = setInterval(() => this._tickProgress(), 1000);
    this._ro = new ResizeObserver(() => this._checkMarquee());
    if (this._built) { this._ro.observe(this._$(".meta")); this._update(); }
  }

  disconnectedCallback() {
    document.removeEventListener("pointerdown", this._onDocDown, true);
    clearInterval(this._tick);
    clearTimeout(this._autoTimer);
    clearTimeout(this._hideTimer);
    clearTimeout(this._graceTimer);
    this._unshield();
    if (this._ro) this._ro.disconnect();
    if (this._areaRo) this._areaRo.disconnect();
    this._areaEl = null;
    if (this._onWinResize) { window.removeEventListener("resize", this._onWinResize); this._onWinResize = null; }
  }

  /* ---------------------------------------------------------- helpers */
  _t(key) {
    const lang = mpcLang(this._hass);
    return (MPC_I18N[lang] || MPC_I18N.en)[key] || MPC_I18N.en[key] || key;
  }

  _$(sel) { return this.shadowRoot.querySelector(sel); }

  _st(id) { return this._hass && this._hass.states[id]; }

  _name(id) {
    if (!id) return "";
    const n = this._config._names[id];
    if (n) return n;
    const s = this._st(id);
    return (s && s.attributes.friendly_name) || id.replace("media_player.", "");
  }

  _haptic(kind = "light") {
    if (!this._config.haptics) return;
    window.dispatchEvent(new CustomEvent("haptic", { detail: kind }));
    if (navigator.vibrate && kind !== "selection") try { navigator.vibrate(8); } catch (e) { /* ignore */ }
  }

  _isEditing() {
    if (this.preview || this.editMode) return true;
    let el = this;
    for (let i = 0; i < 40 && el; i++) {
      if (el.editMode === true || (el.lovelace && el.lovelace.editMode)) return true;
      const tag = el.tagName;
      if (tag === "HUI-CARD-OPTIONS" || tag === "HUI-CARD-EDIT-MODE" || tag === "HUI-CARD-PREVIEW" || tag === "HUI-DIALOG-EDIT-CARD") return true;
      el = el.parentNode || el.host;
    }
    return false;
  }

  _isFloating() {
    return this._config && this._config.position !== "inline" && !this._editing;
  }

  _collapsedShape() {
    const c = this._config;
    if (c.art_shape === "circle") return "circle";
    return c.collapsed_shape === "match" ? "match" : "circle";
  }

  _direction() {
    const c = this._config;
    if (c.collapse_direction && c.collapse_direction !== "auto") return c.collapse_direction;
    return c.position.endsWith("left") ? "left" : "right";
  }

  /* -------------------------------------------------- player resolution */
  _resolve() {
    const list = this._config._players;
    const stateOf = (e) => { const s = this._st(e); return s ? s.state : null; };
    const hasMedia = (e) => { const s = this._st(e); return s && (s.attributes.media_title || s.attributes.entity_picture); };

    if (this._pinned) {
      const s = stateOf(this._pinned);
      if (s && s !== "unavailable" && s !== "off") return this._pinned;
      this._pinned = null;
    }
    const playing = list.filter((e) => stateOf(e) === "playing" || stateOf(e) === "buffering");
    if (playing.length) return playing.includes(this._last) ? this._last : playing[0];

    const paused = list.filter((e) => stateOf(e) === "paused");
    if (paused.length) return paused.includes(this._last) ? this._last : paused[0];

    if (this._config.include_idle) {
      const idle = list.filter((e) => (stateOf(e) === "idle" || stateOf(e) === "on") && hasMedia(e));
      if (idle.length) return idle.includes(this._last) ? this._last : idle[0];
    }
    return null;
  }

  /* -------------------------------------------------------------- DOM */
  _build() {
    if (!this._config) return;
    const c = this._config;
    const prevBtn = `<button class="ctl prev" aria-label="previous">${svg(ICONS.prev, 18)}</button>`;
    const nextBtn = `<button class="ctl next" aria-label="next">${svg(ICONS.next, 18)}</button>`;
    this.shadowRoot.innerHTML = `
      <style>${NowPlayingDockCard.styles}</style>
      <div class="root" part="root">
        <div class="panel" part="panel" aria-hidden="true">
          <div class="seek-row">
            <span class="t-pos">0:00</span>
            <input class="seek" type="range" min="0" max="100" step="1" value="0" aria-label="seek">
            <span class="t-dur">0:00</span>
          </div>
          <div class="vol-row">
            <button class="icon-btn mute" aria-label="mute">${svg(ICONS.volume, 18)}</button>
            <input class="vol" type="range" min="0" max="100" step="1" value="0" aria-label="volume">
            <span class="vol-val">0</span>
            <button class="icon-btn shuffle" aria-label="shuffle">${svg(ICONS.shuffle, 18)}</button>
            <button class="icon-btn repeat" aria-label="repeat">${svg(ICONS.repeat, 18)}</button>
          </div>
          <div class="players-head"><span class="ph-title"></span><button class="link pause-all"></button></div>
          <div class="players"></div>
        </div>
        <div class="pill" part="pill">
          <div class="art-wrap">
            <div class="ring"></div>
            <div class="art">
              <div class="art-fallback">${svg(ICONS.note, 22)}</div>
              <img class="art-img" alt="" draggable="false">
            </div>
            <div class="eq"><i></i><i></i><i></i></div>
          </div>
          <div class="meta">
            <div class="mq title"><div class="mq-inner"><span class="mq-text"></span></div></div>
            <div class="mq sub"><div class="mq-inner"><span class="mq-text"></span></div></div>
          </div>
          <div class="controls">
            ${c.show_prev_next ? prevBtn : ""}
            <button class="ctl play" aria-label="play/pause"><span class="play-bg"></span>${svg(ICONS.play, 20)}</button>
            ${c.show_prev_next ? nextBtn : ""}
          </div>
          <button class="collapse-btn" aria-label="collapse">${svg(ICONS.chevronRight, 16)}</button>
          <div class="progress"><div class="bar"></div></div>
        </div>
        <div class="edit-hint"></div>
      </div>`;
    this._built = true;
    this._marqueeKey = {};
    this._bind();
    if (this._ro) { this._ro.disconnect(); this._ro.observe(this._$(".meta")); }
  }

  _bind() {
    const $ = (s) => this._$(s);
    const pill = $(".pill");
    const stop = (e) => { e.stopPropagation(); };

    $(".play").addEventListener("click", (e) => { stop(e); this._togglePlay(); });
    const prev = $(".prev"), next = $(".next");
    if (prev) prev.addEventListener("click", (e) => { stop(e); this._call("media_previous_track"); this._haptic(); });
    if (next) next.addEventListener("click", (e) => { stop(e); this._call("media_next_track"); this._haptic(); });
    $(".collapse-btn").addEventListener("click", (e) => { stop(e); this._setCollapsed(!this._collapsed); });

    // tap / hold on the pill body
    let holdTimer = null, held = false, start = null;
    pill.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      held = false;
      start = { x: e.clientX, y: e.clientY, t: Date.now() };
      holdTimer = setTimeout(() => { held = true; this._haptic("medium"); this._runAction(this._config.hold_action); }, 550);
    });
    const cancel = () => { clearTimeout(holdTimer); };
    pill.addEventListener("pointerleave", cancel);
    pill.addEventListener("pointercancel", cancel);
    pill.addEventListener("pointerup", (e) => {
      clearTimeout(holdTimer);
      if (!start || e.target.closest("button")) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      const s = start; start = null;
      // the dock may change size/position now: don't let this tap reach the card underneath
      this._swallowTap();
      if (held) return;
      // swipe
      if (this._config.swipe && this._config.collapsible && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - s.t < 700) {
        const towardEdge = (dx > 0) === (this._direction() === "right");
        this._setCollapsed(towardEdge);
        return;
      }
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
      if (this._collapsed) { this._setCollapsed(false); return; }
      const onArt = !!e.target.closest(".art-wrap");
      this._runAction(onArt ? this._config.art_tap_action : this._config.tap_action);
    });
    pill.addEventListener("contextmenu", (e) => e.preventDefault());
    // touch: cancelling touchend stops the browser's follow-up click, which would otherwise
    // land on whatever is under the finger after the dock collapsed or moved
    pill.addEventListener("touchend", (e) => {
      if (this._swallowTouch && e.cancelable && !e.target.closest("button")) e.preventDefault();
    }, { passive: false });

    // panel
    const vol = $(".vol");
    vol.addEventListener("input", () => { $(".vol-val").textContent = vol.value; this._volDrag = Date.now(); });
    vol.addEventListener("change", () => {
      this._volDrag = Date.now();
      this._call("volume_set", { volume_level: Number(vol.value) / 100 });
    });
    $(".mute").addEventListener("click", () => {
      const s = this._st(this._current);
      this._call("volume_mute", { is_volume_muted: !(s && s.attributes.is_volume_muted) });
      this._haptic();
    });
    $(".shuffle").addEventListener("click", () => {
      const s = this._st(this._current);
      this._call("shuffle_set", { shuffle: !(s && s.attributes.shuffle) });
      this._haptic();
    });
    $(".repeat").addEventListener("click", () => {
      const s = this._st(this._current);
      const order = ["off", "all", "one"];
      const cur = (s && s.attributes.repeat) || "off";
      this._call("repeat_set", { repeat: order[(order.indexOf(cur) + 1) % 3] });
      this._haptic();
    });
    const seek = $(".seek");
    seek.addEventListener("input", () => { this._seekDrag = Date.now(); $(".t-pos").textContent = fmtTime(Number(seek.value)); });
    seek.addEventListener("change", () => {
      this._seekDrag = Date.now();
      this._call("media_seek", { seek_position: Number(seek.value) });
    });
    $(".pause-all").addEventListener("click", () => {
      const ids = this._config._players.filter((e) => { const s = this._st(e); return s && s.state === "playing"; });
      if (ids.length) this._hass.callService("media_player", "media_pause", { entity_id: ids });
      this._haptic("success");
    });
    $(".players").addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      const id = chip.dataset.id;
      if (e.target.closest(".chip-play")) {
        const s = this._st(id);
        this._hass.callService("media_player", s && s.state === "playing" ? "media_pause" : "media_play", { entity_id: id });
        this._haptic();
        return;
      }
      this._pinned = this._pinned === id ? null : id;
      this._haptic("selection");
      this._update();
    });
    this._$(".art-img").addEventListener("load", () => this._onArtLoad());
    this._$(".art-img").addEventListener("error", () => { this._$(".art").classList.remove("has-img"); });
  }

  /* Swallow the click/mouse events that follow a handled tap, but only outside the card
     (in case a browser still sends them after the layout changed). */
  _swallowTap() {
    this._swallowTouch = true;
    clearTimeout(this._shieldTimer);
    if (!this._shield) {
      this._shield = (ev) => {
        if (ev.composedPath().includes(this)) return;
        ev.stopImmediatePropagation();
        if (ev.cancelable) ev.preventDefault();
      };
      ["click", "mousedown", "mouseup"].forEach((t) => window.addEventListener(t, this._shield, true));
    }
    this._shieldTimer = setTimeout(() => this._unshield(), 400);
  }

  _unshield() {
    clearTimeout(this._shieldTimer);
    if (this._shield) {
      ["click", "mousedown", "mouseup"].forEach((t) => window.removeEventListener(t, this._shield, true));
      this._shield = null;
    }
    this._swallowTouch = false;
  }

  _runAction(action) {
    switch (action) {
      case "panel": this._setPanel(!this._panelOpen); break;
      case "more-info":
        if (this._current) {
          this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._current }, bubbles: true, composed: true }));
        }
        break;
      case "collapse": if (this._config.collapsible && !this._editing) this._setCollapsed(true); else this._setPanel(!this._panelOpen); break;
      case "play-pause": this._togglePlay(); break;
      default: break;
    }
  }

  _call(service, data = {}) {
    const target = this._current;
    if (!target || !this._hass) return;
    this._hass.callService("media_player", service, Object.assign({ entity_id: target }, data));
    this._kickAutoCollapse();
  }

  _togglePlay() {
    const target = this._current || this._config._players[0];
    if (!target) return;
    const s = this._st(target);
    const playing = this._optPlaying(s);
    this._opt = { target, playing: !playing, until: Date.now() + 8000 };
    this._haptic();
    this._hass.callService("media_player", playing ? "media_pause" : "media_play", { entity_id: target });
    this._update();
    this._kickAutoCollapse();
  }

  _optPlaying(s) {
    const real = !!s && (s.state === "playing" || s.state === "buffering");
    if (this._opt && this._opt.target === (s && s.entity_id) && Date.now() < this._opt.until) {
      if (real === this._opt.playing) { this._opt = null; return real; }
      return this._opt.playing;
    }
    this._opt = null;
    return real;
  }

  _setCollapsed(v) {
    if (!this._config.collapsible) v = false;
    if (this._collapsed === v) return;
    this._collapsed = v;
    if (v) this._setPanel(false);
    if (this._config.remember_state) localStorage.setItem(this._storeKey, v ? "1" : "0");
    this._haptic("selection");
    this._applyLayout();
    if (!v) { this._kickAutoCollapse(); setTimeout(() => this._checkMarquee(true), 380); }
  }

  _setPanel(v) {
    if (this._collapsed && v) return;
    this._panelOpen = v;
    const p = this._$(".panel");
    if (p) { p.classList.toggle("open", v); p.setAttribute("aria-hidden", String(!v)); }
    this._$(".root") && this._$(".root").classList.toggle("panel-open", v);
    if (v) { clearTimeout(this._autoTimer); this._updatePanel(); this._tickProgress(); } else this._kickAutoCollapse();
  }

  _kickAutoCollapse() {
    clearTimeout(this._autoTimer);
    const secs = Number(this._config.auto_collapse) || 0;
    if (!secs || !this._config.collapsible || this._collapsed || this._editing) return;
    this._autoTimer = setTimeout(() => {
      if (!this._panelOpen) this._setCollapsed(true);
    }, secs * 1000);
  }

  /* ----------------------------------------------------------- update */
  _applyLayout() {
    const c = this._config, root = this._$(".root");
    if (!root) return;
    const floating = this._isFloating();
    const [vert, horiz] = c.position === "inline" ? ["bottom", "center"] : c.position.split("-");
    root.className = [
      "root",
      floating ? "floating" : "inline",
      `v-${vert}`, `h-${horiz}`,
      `dir-${this._direction()}`,
      `bg-${c.background}`,
      `art-${c.art_shape}`,
      `cshape-${this._collapsedShape()}`,
      `cstyle-${c.collapse_style}`,
      this._collapsed && c.collapsible && !this._editing ? "collapsed" : "",
      this._panelOpen ? "panel-open" : "",
      this._playing ? "playing" : "",
      this._hasDuration ? "has-duration" : "",
      this._visible === false && !this._editing ? "hidden" : "",
      this._editing ? "editing" : "",
      c.show_progress ? "" : "no-progress",
      c.show_equalizer ? "" : "no-eq",
      c.collapsible && c.show_collapse_button ? "" : "no-collapse",
    ].filter(Boolean).join(" ");
    const css = root.style;
    css.setProperty("--mp-width", `${Number(c.width) || 340}px`);
    css.setProperty("--mp-ox", `${Number(c.offset_x) || 0}px`);
    css.setProperty("--mp-oy", `${Number(c.offset_y) || 0}px`);
    css.setProperty("--mp-z", String(c.z_index));
    const themeRadius = c.background === "theme" && (this._raw.radius === undefined || this._raw.radius === null);
    css.setProperty("--mp-radius", themeRadius ? "var(--ha-card-border-radius, 12px)" : `${Number(c.radius)}px`);
    // cover + collapsed bubble rounding
    const artR = { rounded: 14, square: 6, circle: null }[c.art_shape];
    const artCss = artR == null ? "50%" : `${artR}px`;
    css.setProperty("--mp-art-r", artCss);
    if (this._collapsedShape() === "circle") {
      css.setProperty("--mp-br", "50%");
      css.setProperty("--mp-art-cr", "50%");
      css.setProperty("--mp-ring-r", "50%");
    } else {
      // "match": the bubble keeps the same rounding as the expanded card's cover
      const custom = c.collapsed_radius !== null && c.collapsed_radius !== undefined && c.collapsed_radius !== "";
      const br = custom ? Number(c.collapsed_radius) : (artR == null ? 32 : artR + 8);
      const innerR = custom ? Math.max(0, br - 8) : (artR == null ? 24 : artR);
      css.setProperty("--mp-br", `${br}px`);
      css.setProperty("--mp-art-cr", `${innerR}px`);
      css.setProperty("--mp-ring-r", `${innerR + 4}px`);
    }
    css.setProperty("--mp-opacity", String(c.opacity));
    css.setProperty("--mp-blur", `${Number(c.blur) || 0}px`);
    const accent = c.accent_color === "theme" ? "var(--primary-color, #03a9f4)"
      : c.accent_color && c.accent_color !== "auto" ? c.accent_color
      : (this._accent || (c.background === "theme" ? "var(--primary-color, #03a9f4)" : "#8ab4ff"));
    css.setProperty("--mp-accent", accent);
    const btn = this._$(".collapse-btn");
    if (btn) btn.innerHTML = svg(this._direction() === "left" ? ICONS.chevronLeft : ICONS.chevronRight, 16);
    this.style.display = floating ? "block" : "";
    if (floating) this._measureArea();
    this.classList.toggle("is-floating", floating);
  }

  /* floating cards stay inside the dashboard area (not under the sidebar) */
  _measureArea() {
    if (!this._areaEl || !this._areaEl.isConnected) {
      this._areaEl = null;
      let el = this;
      for (let i = 0; i < 60 && el; i++) {
        if (el.tagName === "HUI-VIEW" || el.tagName === "HUI-VIEW-CONTAINER" || el.tagName === "HUI-PANEL-VIEW" || el.tagName === "HUI-SECTIONS-VIEW" || el.tagName === "HUI-MASONRY-VIEW") { this._areaEl = el; }
        if (el.tagName === "HUI-ROOT") break;
        el = el.parentNode || el.host;
      }
      if (this._areaRo) this._areaRo.disconnect();
      if (this._areaEl) {
        this._areaRo = new ResizeObserver(() => this._measureArea());
        this._areaRo.observe(this._areaEl);
      }
      if (!this._onWinResize) {
        this._onWinResize = () => this._measureArea();
        window.addEventListener("resize", this._onWinResize);
      }
    }
    const root = this._$(".root");
    if (!root) return;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    let l = 0, r = 0;
    if (this._areaEl) {
      const rect = this._areaEl.getBoundingClientRect();
      if (rect.width > 100) { l = Math.max(0, rect.left); r = Math.max(0, vw - rect.right); }
    }
    root.style.setProperty("--mp-l", `${l}px`);
    root.style.setProperty("--mp-r", `${r}px`);
    const aw = vw - l - r;
    root.style.setProperty("--mp-aw", `${aw}px`);
    // exact pixel position for the current state (expanded or collapsed)
    const c = this._config;
    const ox = Number(c.offset_x) || 0;
    const w = Math.max(120, Math.min(Number(c.width) || 340, aw - 2 * ox));
    const horiz = (c.position || "").split("-")[1] || "center";
    let x;
    if (this._collapsed && c.collapsible && !this._editing) {
      const bubble = c.collapse_style === "edge" ? 58 : 64;
      x = this._direction() === "left" ? l + ox : l + aw - ox - bubble;
    } else {
      x = horiz === "left" ? l + ox : horiz === "right" ? l + aw - ox - w : l + (aw - w) / 2;
    }
    root.style.setProperty("--mp-w", `${w}px`);
    root.style.setProperty("--mp-x", `${Math.round(x)}px`);
  }

  _update() {
    if (!this._hass || !this._config || !this._built) return;
    const c = this._config;
    const wasEditing = this._editing;
    this._editing = this._isEditing();

    let id = this._resolve();
    const now = Date.now();
    if (id) { this._last = id; this._lastSeen = now; }
    else if (this._last && now - this._lastSeen < (Number(c.grace_period) || 0) * 1000) {
      id = this._last;
      clearTimeout(this._graceTimer);
      this._graceTimer = setTimeout(() => this._update(), (Number(c.grace_period) || 0) * 1000 + 50);
    }
    this._current = id;
    const s = id ? this._st(id) : null;
    const playing = this._optPlaying(s);

    let visible = true;
    if (c.show_when === "active") visible = !!id;
    else if (c.show_when === "playing") visible = !!id && (playing || now - (this._lastPlaying || 0) < (Number(c.grace_period) || 0) * 1000);
    if (playing) this._lastPlaying = now;
    this._visible = visible;
    // re-evaluate once the grace period ends (no state change will trigger it)
    clearTimeout(this._hideTimer);
    if (c.show_when === "playing" && !playing && visible && this._lastPlaying) {
      this._hideTimer = setTimeout(() => this._update(), Math.max(50, (Number(c.grace_period) || 0) * 1000 - (now - this._lastPlaying) + 50));
    }

    // collapse on pause
    if (c.collapse_on_pause && c.collapsible && s && this._prevPlaying === true && !playing && !this._collapsed) this._setCollapsed(true);
    if (c.collapse_on_pause && c.collapsible && s && this._prevPlaying === false && playing && this._collapsed) this._setCollapsed(false);
    this._prevPlaying = s ? playing : this._prevPlaying;

    // texts
    let title, sub;
    if (s) {
      title = cleanText(s.attributes.media_title) || this._t("no_title");
      const artist = cleanText(s.attributes.media_artist || s.attributes.media_album_artist || s.attributes.media_channel || s.attributes.app_name);
      const stateText = playing ? this._t("playing") : s.state === "paused" ? this._t("paused") : this._t("idle");
      sub = String(c.subtitle || "")
        .replace("{artist}", artist)
        .replace("{album}", cleanText(s.attributes.media_album_name))
        .replace("{state}", stateText)
        .replace("{room}", this._name(id))
        .replace("{source}", cleanText(s.attributes.source))
        .replace("{app}", cleanText(s.attributes.app_name))
        .replace(/^\s*·\s*|\s*·\s*$/g, "")
        .replace(/\s*·\s*·\s*/g, " · ")
        .replace(/\s{2,}/g, " ")
        .trim();
    } else {
      title = this._t("no_music");
      sub = this._t("nothing");
    }
    this._setMarquee(".title", title);
    this._setMarquee(".sub", sub);

    // art
    const pic = s && (s.attributes.entity_picture_local || s.attributes.entity_picture);
    const src = pic && pic !== "null" ? pic : c.fallback_image || "";
    const img = this._$(".art-img");
    if (img.getAttribute("src") !== src) {
      this._$(".art").classList.remove("has-img");
      if (src) img.setAttribute("src", src); else img.removeAttribute("src");
      if (!src) this._accent = null;
    }

    // play button
    const playBtn = this._$(".play");
    playBtn.querySelector("svg path").setAttribute("d", playing ? ICONS.pause : ICONS.play);
    this._playing = playing;

    const feats = (s && s.attributes.supported_features) || 0;
    const prev = this._$(".prev"), next = this._$(".next");
    if (prev) prev.disabled = !(feats & F.PREV);
    if (next) next.disabled = !(feats & F.NEXT);

    this._applyLayout();
    if (this._editing) {
      const pos = c.position === "inline" ? "" : `${this._t("floating")} · ${this._t(c.position)}`;
      this._$(".edit-hint").textContent = pos;
    }
    if (wasEditing !== this._editing) setTimeout(() => this._checkMarquee(true), 50);

    this._tickProgress();
    if (this._panelOpen) this._updatePanel();
    if (this._autoTimer == null && c.auto_collapse) this._kickAutoCollapse();
  }

  _setMarquee(sel, text) {
    const wrap = this._$(".mq" + sel);
    const inner = wrap.querySelector(".mq-inner");
    if (this._marqueeKey[sel] === text) return;
    this._marqueeKey[sel] = text;
    inner.classList.remove("scroll");
    inner.innerHTML = `<span class="mq-text">${esc(text)}</span>`;
    inner.style.removeProperty("--mq-dur");
    wrap.classList.add("swap");
    requestAnimationFrame(() => {
      wrap.classList.remove("swap");
      this._checkMarquee();
    });
  }

  _checkMarquee(force) {
    if (!this._built || !this._config.marquee) return;
    [".title", ".sub"].forEach((sel) => {
      const wrap = this._$(".mq" + sel);
      const inner = wrap && wrap.querySelector(".mq-inner");
      const span = inner && inner.querySelector(".mq-text");
      if (!span || !wrap.clientWidth) return;
      const overflows = span.scrollWidth > wrap.clientWidth + 1;
      const scrolling = inner.classList.contains("scroll");
      if (overflows && (!scrolling || force)) {
        inner.querySelectorAll(".mq-text").forEach((n, i) => i && n.remove());
        inner.appendChild(span.cloneNode(true));
        const speed = Math.max(5, Number(this._config.marquee_speed) || 30); // px per second
        inner.style.setProperty("--mq-dur", `${Math.max(6, (span.scrollWidth / speed) * 1.3).toFixed(1)}s`);
        inner.classList.remove("scroll");
        void inner.offsetWidth;
        inner.classList.add("scroll");
      } else if (!overflows && scrolling) {
        inner.querySelectorAll(".mq-text").forEach((n, i) => i && n.remove());
        inner.classList.remove("scroll");
      }
    });
  }

  _position(s) {
    if (!s) return { pos: 0, dur: 0 };
    const a = s.attributes;
    const dur = Number(a.media_duration) || 0;
    let pos = Number(a.media_position) || 0;
    if ((s.state === "playing") && a.media_position_updated_at) {
      pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
    }
    return { pos: Math.min(Math.max(pos, 0), dur || pos), dur };
  }

  _tickProgress() {
    if (!this._built || !this._hass) return;
    const s = this._current ? this._st(this._current) : null;
    const { pos, dur } = this._position(s);
    const pct = dur ? Math.min(100, (pos / dur) * 100) : 0;
    const root = this._$(".root");
    root.style.setProperty("--mp-progress", `${pct.toFixed(2)}%`);
    root.style.setProperty("--mp-progress-deg", `${(pct * 3.6).toFixed(1)}deg`);
    this._hasDuration = !!dur;
    root.classList.toggle("has-duration", !!dur);
    if (this._panelOpen && (!this._seekDrag || Date.now() - this._seekDrag > 1500)) {
      const seek = this._$(".seek");
      seek.max = String(Math.max(1, Math.round(dur)));
      seek.value = String(Math.round(pos));
      seek.style.setProperty("--fill", `${pct}%`);
      this._$(".t-pos").textContent = fmtTime(pos);
      this._$(".t-dur").textContent = fmtTime(dur);
    }
  }

  _updatePanel() {
    const c = this._config, s = this._current ? this._st(this._current) : null;
    const a = (s && s.attributes) || {};
    const feats = a.supported_features || 0;
    const $ = (q) => this._$(q);

    $(".seek-row").style.display = c.panel_show_seek && s && a.media_duration && feats & F.SEEK ? "" : "none";
    $(".vol-row").style.display = c.panel_show_volume && s && (feats & (F.VOLUME_SET | F.VOLUME_MUTE | F.SHUFFLE | F.REPEAT)) ? "" : "none";
    $(".vol").style.display = feats & F.VOLUME_SET ? "" : "none";
    $(".vol-val").style.display = feats & F.VOLUME_SET ? "" : "none";
    $(".mute").style.display = feats & F.VOLUME_MUTE ? "" : "none";
    $(".shuffle").style.display = feats & F.SHUFFLE ? "" : "none";
    $(".repeat").style.display = feats & F.REPEAT ? "" : "none";

    if (!this._volDrag || Date.now() - this._volDrag > 1500) {
      const v = Math.round((Number(a.volume_level) || 0) * 100);
      $(".vol").value = String(v);
      $(".vol-val").textContent = String(v);
    }
    $(".vol").style.setProperty("--fill", `${$(".vol").value}%`);
    $(".mute").innerHTML = svg(a.is_volume_muted ? ICONS.mute : ICONS.volume, 18);
    $(".mute").classList.toggle("on", !!a.is_volume_muted);
    $(".shuffle").classList.toggle("on", !!a.shuffle);
    $(".repeat").classList.toggle("on", !!a.repeat && a.repeat !== "off");
    $(".repeat").innerHTML = svg(a.repeat === "one" ? ICONS.repeatOne : ICONS.repeat, 18);

    $(".ph-title").textContent = this._t("speakers");
    $(".pause-all").textContent = this._t("pause_all");
    const showPlayers = c.panel_show_players && c._players.length > 1;
    $(".players-head").style.display = showPlayers ? "" : "none";
    $(".players").style.display = showPlayers ? "" : "none";
    $(".pause-all").style.visibility = c._players.some((e) => { const x = this._st(e); return x && x.state === "playing"; }) ? "" : "hidden";
    if (showPlayers) {
      $(".players").innerHTML = c._players.map((e) => {
        const x = this._st(e);
        const st = x ? x.state : "unavailable";
        const line = x && x.attributes.media_title
          ? cleanText(x.attributes.media_title) + (cleanText(x.attributes.media_artist) ? " · " + cleanText(x.attributes.media_artist) : "")
          : st === "unavailable" ? this._t("unavailable") : st === "off" ? this._t("off") : "—";
        const active = e === this._current;
        const pinned = e === this._pinned;
        const canPlay = x && st !== "unavailable" && st !== "off";
        return `<div class="chip ${active ? "active" : ""} st-${st}" data-id="${esc(e)}" role="button">
          <span class="dot"></span>
          <span class="chip-text"><span class="chip-name">${esc(this._name(e))}${pinned ? ` <span class="pin">${svg(ICONS.pin, 11)}</span>` : ""}</span><span class="chip-line">${esc(line)}</span></span>
          ${canPlay ? `<button class="chip-play" aria-label="play/pause">${svg(st === "playing" ? ICONS.pause : ICONS.play, 16)}</button>` : ""}
        </div>`;
      }).join("");
    }
  }

  _onArtLoad() {
    this._$(".art").classList.add("has-img");
    if (this._config.accent_color && this._config.accent_color !== "auto") return;
    try {
      const img = this._$(".art-img");
      const cv = document.createElement("canvas");
      cv.width = cv.height = 24;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 24, 24);
      const d = ctx.getImageData(0, 0, 24, 24).data;
      let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) {
        const R = d[i], G = d[i + 1], B = d[i + 2];
        const max = Math.max(R, G, B), min = Math.min(R, G, B);
        const sat = max ? (max - min) / max : 0;
        const lum = (R + G + B) / 765;
        const wt = 0.05 + sat * sat * (lum > 0.15 && lum < 0.95 ? 1 : 0.1);
        r += R * wt; g += G * wt; b += B * wt; w += wt;
      }
      r /= w; g /= w; b /= w;
      // brighten so it reads well on dark glass
      const mx = Math.max(r, g, b, 1), k = Math.max(1, 200 / mx);
      this._accent = `rgb(${Math.min(255, Math.round(r * k))}, ${Math.min(255, Math.round(g * k))}, ${Math.min(255, Math.round(b * k))})`;
      this._$(".root").style.setProperty("--mp-accent", this._accent);
    } catch (e) {
      this._accent = null; // cross-origin image, keep default accent
    }
  }
}

NowPlayingDockCard.styles = `
  :host { display: block; }
  :host(.is-floating) { height: 0; margin: 0 !important; padding: 0; }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  button:disabled { opacity: .3; cursor: default; }

  .root {
    --mp-ease: cubic-bezier(.22, .9, .3, 1);
    --mp-bubble: 64px;
    --mp-fg-rgb: 255,255,255;
    --mp-bg-rgb: 20,20,24;
    --mp-text: rgb(var(--mp-fg-rgb));
    --mp-text-2: rgba(var(--mp-fg-rgb),.72);
    position: relative;
    width: 100%;
    font-family: var(--paper-font-body1_-_font-family, inherit);
    color: var(--mp-text);
    transition: opacity .35s ease, transform .45s var(--mp-ease), filter .35s ease;
  }
  .root.floating {
    transition: opacity .35s ease, left .45s var(--mp-ease), width .45s var(--mp-ease), filter .35s ease;
    position: fixed;
    z-index: var(--mp-z, 4);
    width: var(--mp-w, min(var(--mp-width), calc(100vw - 2 * var(--mp-ox))));
    left: var(--mp-x, var(--mp-ox));
  }
  .root.floating.v-bottom { bottom: calc(var(--mp-oy) + env(safe-area-inset-bottom, 0px)); }
  .root.floating.v-top { top: calc(var(--mp-oy) + var(--header-height, 0px) + env(safe-area-inset-top, 0px)); }
  /* horizontal position: --mp-x / --mp-w are computed in px (see _measureArea), so moving and
     resizing animate on a straight line without percentage-based jumps */

  .root.inline { max-width: var(--mp-width); margin: 0 auto; }
  .root.inline.editing { max-width: none; }
  .root.inline.editing .pill { max-width: var(--mp-width); margin: 0 auto; }

  /* --- visibility ------------------------------------------------- */
  .root.floating.hidden { opacity: 0; pointer-events: none; }
  .root.floating.hidden.v-bottom .pill { transform: translateY(24px) scale(.96); }
  .root.floating.hidden.v-top .pill { transform: translateY(-24px) scale(.96); }

  /* --- the pill --------------------------------------------------- */
  .pill {
    position: relative;
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr) auto auto;
    align-items: center;
    column-gap: 12px;
    width: 100%;
    min-height: 68px;
    padding: 10px 8px 10px 10px;
    border-radius: var(--mp-radius, 22px);
    background: rgba(var(--mp-bg-rgb), var(--mp-opacity, .82));
    -webkit-backdrop-filter: blur(var(--mp-blur)) saturate(1.4);
    backdrop-filter: blur(var(--mp-blur)) saturate(1.4);
    box-shadow: 0 8px 24px rgba(0,0,0,.25);
    border: 1px solid rgba(var(--mp-fg-rgb),.06);
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    touch-action: pan-y;
    cursor: pointer;
    transition: width .45s var(--mp-ease), padding .45s var(--mp-ease), border-radius .45s var(--mp-ease),
                grid-template-columns .45s var(--mp-ease), column-gap .45s var(--mp-ease),
                transform .4s var(--mp-ease), background .6s ease, box-shadow .4s ease;
  }
  .bg-solid .pill { background: rgb(var(--mp-bg-rgb)); -webkit-backdrop-filter: none; backdrop-filter: none; }
  .bg-tinted .pill {
    background:
      radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, var(--mp-accent) 38%, transparent), transparent 60%),
      rgba(var(--mp-bg-rgb), var(--mp-opacity, .82));
  }
  /* theme design: follows the active HA theme (colors, radius, border, shadow, font) */
  .bg-theme {
    --mp-fg-rgb: var(--rgb-primary-text-color, 33,33,33);
    --mp-bg-rgb: var(--rgb-card-background-color, 255,255,255);
    --mp-text: var(--primary-text-color);
    --mp-text-2: var(--secondary-text-color);
    font-family: var(--ha-font-family-body, var(--mdc-typography-font-family, inherit));
  }
  .bg-theme .pill, .bg-theme .panel {
    background: var(--ha-card-background, var(--card-background-color, #fff));
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, transparent));
    box-shadow: var(--ha-card-box-shadow, 0 2px 8px rgba(0,0,0,.12));
    -webkit-backdrop-filter: var(--ha-card-backdrop-filter, none); backdrop-filter: var(--ha-card-backdrop-filter, none);
  }
  .bg-theme.playing .pill { box-shadow: var(--ha-card-box-shadow, 0 2px 8px rgba(0,0,0,.12)), 0 0 0 1px color-mix(in srgb, var(--mp-accent) 25%, transparent); }
  .bg-theme .players-head { color: var(--secondary-text-color); }
  .bg-theme input[type=range]::-webkit-slider-thumb { background: var(--mp-accent); box-shadow: none; }
  .bg-theme input[type=range]::-moz-range-thumb { background: var(--mp-accent); }

  .playing .pill { box-shadow: 0 8px 28px rgba(0,0,0,.28), 0 0 0 1px color-mix(in srgb, var(--mp-accent) 14%, transparent); }

  /* --- art -------------------------------------------------------- */
  .art-wrap { position: relative; width: 48px; height: 48px; flex: none; }
  .art {
    position: absolute; inset: 0; overflow: hidden;
    border-radius: var(--mp-art-r, 14px);
    background: linear-gradient(135deg, rgba(var(--mp-fg-rgb),.10), rgba(var(--mp-fg-rgb),.03));
    transition: border-radius .45s var(--mp-ease), transform .45s var(--mp-ease), inset .45s var(--mp-ease);
  }
  .art-fallback { position: absolute; inset: 0; display: grid; place-items: center; color: rgba(var(--mp-fg-rgb),.55); fill: currentColor; transition: opacity .3s; }
  .art-fallback svg { fill: currentColor; }
  .art-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(1.06); transition: opacity .5s ease, transform .6s var(--mp-ease); }
  .art.has-img .art-img { opacity: 1; transform: none; }
  .art.has-img .art-fallback { opacity: 0; }
  .ring {
    position: absolute; inset: -4px; border-radius: var(--mp-ring-r, 50%); opacity: 0; padding: 2px;
    background: conic-gradient(var(--mp-accent) var(--mp-progress-deg, 0deg), rgba(var(--mp-fg-rgb),.12) 0);
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
    transition: opacity .35s ease;
  }

  /* --- equalizer -------------------------------------------------- */
  .eq {
    position: absolute; right: -3px; bottom: -3px; height: 16px; padding: 3px 4px;
    display: flex; gap: 2px; align-items: flex-end;
    border-radius: 8px; background: rgba(var(--mp-bg-rgb), .9);
    opacity: 0; transform: scale(.6); transition: opacity .3s ease, transform .3s var(--mp-ease);
  }
  .eq i { display: block; width: 2px; height: 3px; border-radius: 1px; background: var(--mp-accent); }
  .playing:not(.no-eq) .eq { opacity: 1; transform: none; }
  .playing .eq i { animation: mpEq 1s ease-in-out infinite; }
  .playing .eq i:nth-child(2) { animation-delay: -.4s; animation-duration: .8s; }
  .playing .eq i:nth-child(3) { animation-delay: -.7s; animation-duration: 1.15s; }
  @keyframes mpEq { 0%,100% { height: 3px; } 50% { height: 10px; } }

  /* --- meta / marquee -------------------------------------------- */
  .meta { min-width: 0; display: flex; flex-direction: column; gap: 2px; transition: opacity .25s ease .12s, transform .35s var(--mp-ease); }
  .mq {
    overflow: hidden; width: 100%; position: relative; display: flex;
    -webkit-mask-image: linear-gradient(to right, #000 0, #000 calc(100% - 10px), transparent 100%);
    mask-image: linear-gradient(to right, #000 0, #000 calc(100% - 10px), transparent 100%);
    transition: opacity .25s ease, transform .3s var(--mp-ease);
  }
  .mq.swap { opacity: 0; transform: translateY(3px); transition: none; }
  .mq-inner { display: inline-flex; white-space: nowrap; }
  .mq-inner.scroll { animation: mpMarquee var(--mq-dur, 10s) linear infinite; }
  .mq-inner.scroll .mq-text { padding-right: 48px; }
  @keyframes mpMarquee { 0%, 12% { transform: translateX(0); } 88%, 100% { transform: translateX(-50%); } }
  .title .mq-text { font-size: 13px; font-weight: 700; color: var(--mp-text); line-height: 1.3; }
  .sub .mq-text { font-size: 11px; color: var(--mp-text-2); line-height: 1.3; }

  /* --- controls --------------------------------------------------- */
  .controls { display: flex; align-items: center; gap: 2px; transition: opacity .2s ease .1s; }
  .ctl { width: 34px; height: 38px; display: grid; place-items: center; border-radius: 50%; color: var(--mp-text); position: relative; }
  .ctl svg { fill: currentColor; position: relative; transition: transform .15s ease; }
  .ctl:active svg { transform: scale(.86); }
  .ctl.play { width: 38px; }
  .play-bg { position: absolute; inset: 0; border-radius: 50%; background: rgba(var(--mp-fg-rgb),.08); transition: background .3s ease, transform .2s ease; }
  .playing .play-bg { background: color-mix(in srgb, var(--mp-accent) 22%, rgba(var(--mp-fg-rgb),.06)); }
  .ctl.play:hover .play-bg { transform: scale(1.06); }

  .collapse-btn {
    width: 18px; height: 38px; display: grid; place-items: center; margin-left: -4px;
    color: rgba(var(--mp-fg-rgb),.35); fill: currentColor; border-radius: 9px;
    transition: color .2s ease, background .2s ease, opacity .2s ease;
  }
  .collapse-btn svg { fill: currentColor; }
  .collapse-btn:hover { color: var(--mp-text); background: rgba(var(--mp-fg-rgb),.06); }
  .no-collapse .collapse-btn, .editing .collapse-btn { display: none; }
  .no-collapse .pill, .editing .pill { padding-right: 12px; }
  .dir-left .pill { grid-template-columns: auto 48px minmax(0, 1fr) auto; padding: 10px 12px 10px 8px; }
  .dir-left .collapse-btn { order: -1; margin: 0 -4px 0 0; }
  .dir-left.no-collapse .pill, .dir-left.editing .pill { grid-template-columns: 48px minmax(0, 1fr) auto; padding: 10px 12px 10px 10px; }

  /* --- progress line --------------------------------------------- */
  .progress { position: absolute; left: 18px; right: 18px; bottom: 0; height: 2px; border-radius: 2px; overflow: hidden; background: rgba(var(--mp-fg-rgb),.06); opacity: 0; transition: opacity .3s ease; }
  .bar { height: 100%; width: var(--mp-progress, 0%); background: var(--mp-accent); border-radius: 2px; transition: width 1s linear, background .6s ease; }
  .has-duration:not(.no-progress):not(.collapsed) .progress { opacity: 1; }

  /* --- collapsed (bubble) ---------------------------------------- */
  .root.collapsed { width: var(--mp-bubble); }
  .root.collapsed .pill {
    width: 100%; min-height: var(--mp-bubble); height: var(--mp-bubble);
    padding: 8px; border-radius: var(--mp-br, 50%); column-gap: 0;
    grid-template-columns: 48px 0 0 0;
  }
  .root.collapsed .meta, .root.collapsed .controls, .root.collapsed .collapse-btn { opacity: 0; pointer-events: none; transition-delay: 0s; }
  .root.collapsed .meta { transform: translateX(8px); }
  .root.collapsed.dir-left .pill { grid-template-columns: 0 48px 0 0; }
  .root.collapsed .art { border-radius: var(--mp-art-cr, 50%); inset: 2px; }
  .root.collapsed:not(.no-progress).has-duration .ring { opacity: 1; }
  .root.collapsed.cshape-circle.playing .art-img { animation: mpSpin 18s linear infinite; }
  .root.collapsed .eq { right: -6px; bottom: -6px; }
  @keyframes mpSpin { to { transform: rotate(360deg); } }

  /* center position slides its bubble to an edge */

  /* edge style: bubble docks flush against the screen edge */
  .root.floating.cstyle-edge.collapsed { --mp-bubble: 58px; }
  .root.floating.cstyle-edge.collapsed.dir-right .pill { border-radius: var(--mp-br) 0 0 var(--mp-br); transform: translateX(calc(var(--mp-ox) + 1px)); padding-right: 2px; }
  .root.floating.cstyle-edge.collapsed.dir-left .pill { border-radius: 0 var(--mp-br) var(--mp-br) 0; transform: translateX(calc(-1 * var(--mp-ox) - 1px)); padding-left: 2px; }
  .root.floating.cstyle-edge.collapsed .pill { padding-top: 5px; padding-bottom: 5px; }

  /* --- quick panel ------------------------------------------------ */
  .panel {
    position: absolute; left: 0; right: 0;
    padding: 12px 12px 8px;
    border-radius: calc(var(--mp-radius, 22px) - 2px);
    background: rgba(var(--mp-bg-rgb), max(var(--mp-opacity, .82), .9));
    -webkit-backdrop-filter: blur(var(--mp-blur)) saturate(1.4);
    backdrop-filter: blur(var(--mp-blur)) saturate(1.4);
    box-shadow: 0 10px 30px rgba(0,0,0,.3);
    border: 1px solid rgba(var(--mp-fg-rgb),.06);
    opacity: 0; pointer-events: none; visibility: hidden;
    transition: opacity .22s ease, transform .3s var(--mp-ease), visibility 0s linear .3s;
    max-height: min(60vh, 420px); overflow: auto; scrollbar-width: thin;
  }
  .v-bottom .panel, .inline .panel { bottom: calc(100% + 8px); transform: translateY(10px) scale(.97); transform-origin: 50% 100%; }
  .v-top .panel { top: calc(100% + 8px); transform: translateY(-10px) scale(.97); transform-origin: 50% 0; }
  .panel.open { opacity: 1; pointer-events: auto; visibility: visible; transform: none !important; transition: opacity .22s ease, transform .35s var(--mp-ease), visibility 0s; }
  .inline .panel { z-index: 10; }

  .seek-row, .vol-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .seek-row span { font-size: 10px; color: var(--mp-text-2); font-variant-numeric: tabular-nums; min-width: 30px; }
  .seek-row .t-dur { text-align: right; }
  .vol-val { font-size: 11px; color: var(--mp-text-2); min-width: 22px; text-align: right; font-variant-numeric: tabular-nums; }
  .icon-btn { width: 30px; height: 30px; flex: none; display: grid; place-items: center; border-radius: 50%; color: rgba(var(--mp-fg-rgb),.7); transition: background .2s, color .2s; }
  .icon-btn svg { fill: currentColor; }
  .icon-btn:hover { background: rgba(var(--mp-fg-rgb),.07); }
  .icon-btn.on { color: var(--mp-accent); }

  input[type=range] {
    -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; height: 4px; border-radius: 4px; margin: 0;
    background: linear-gradient(to right, var(--mp-accent) var(--fill, 0%), rgba(var(--mp-fg-rgb),.14) var(--fill, 0%));
    outline: none; cursor: pointer;
  }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.4); transition: transform .15s; }
  input[type=range]:active::-webkit-slider-thumb { transform: scale(1.25); }
  input[type=range]::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: #fff; }

  .players-head { display: flex; align-items: center; justify-content: space-between; margin: 4px 2px 6px; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: rgba(var(--mp-fg-rgb),.45); }
  .link { font-size: 10px; letter-spacing: .04em; text-transform: none; color: var(--mp-accent); padding: 2px 4px; border-radius: 6px; }
  .players { display: flex; flex-direction: column; gap: 4px; }
  .chip { display: flex; align-items: center; gap: 10px; padding: 7px 6px 7px 10px; border-radius: 14px; cursor: pointer; transition: background .2s ease; }
  .chip:hover { background: rgba(var(--mp-fg-rgb),.05); }
  .chip.active { background: color-mix(in srgb, var(--mp-accent) 14%, rgba(var(--mp-fg-rgb),.03)); }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(var(--mp-fg-rgb),.25); flex: none; }
  .st-playing .dot { background: var(--mp-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--mp-accent) 25%, transparent); animation: mpPulse 2s ease-in-out infinite; }
  .st-paused .dot { background: rgba(var(--mp-fg-rgb),.6); }
  .st-unavailable, .st-off { opacity: .5; }
  @keyframes mpPulse { 50% { box-shadow: 0 0 0 5px color-mix(in srgb, var(--mp-accent) 0%, transparent); } }
  .chip-text { display: flex; flex-direction: column; min-width: 0; flex: 1; }
  .chip-name { font-size: 12px; font-weight: 600; display: flex; align-items: center; gap: 4px; }
  .pin svg { fill: var(--mp-accent); display: block; }
  .chip-line { font-size: 10.5px; color: var(--mp-text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chip-play { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: rgba(var(--mp-fg-rgb),.06); flex: none; }
  .chip-play svg { fill: var(--mp-text); }

  .edit-hint { display: none; }
  .editing.floating-hint .edit-hint, .editing .edit-hint:not(:empty) { display: block; text-align: center; font-size: 11px; opacity: .6; margin-top: 6px; color: var(--primary-text-color); }

  @media (prefers-reduced-motion: reduce) {
    .root, .pill, .art, .panel, .meta { transition-duration: .01s !important; }
    .mq-inner.scroll, .playing .eq i, .root.collapsed.playing .art-img { animation: none !important; }
  }
`;

/* ===================================================================== */
/*                               EDITOR                                  */
/* ===================================================================== */

const EDITOR_LABELS = {
  de: {
    entities: "Lautsprecher (Media Player)",
    position: "Position",
    show_when: "Anzeigen wenn",
    width: "Breite (px)",
    offset_x: "Abstand Seite (px)",
    offset_y: "Abstand oben/unten (px)",
    z_index: "Z-Index",
    radius: "Eckenradius (px)",
    opacity: "Deckkraft Hintergrund",
    blur: "Blur (px)",
    background: "Hintergrund",
    accent_color: "Akzentfarbe (auto, theme oder CSS-Farbe)",
    collapsed_shape: "Form eingeklappt",
    collapsed_radius: "Eckenradius eingeklappt (px, leer = automatisch)",
    art_shape: "Cover-Form",
    collapsible: "Einklappbar",
    collapse_direction: "Einklapp-Richtung",
    collapse_style: "Eingeklappter Stil",
    start_collapsed: "Eingeklappt starten",
    remember_state: "Zustand merken",
    auto_collapse: "Automatisch einklappen nach (s, 0 = aus)",
    collapse_on_pause: "Bei Pause einklappen, bei Play ausklappen",
    show_collapse_button: "Einklapp-Pfeil anzeigen",
    swipe: "Wischen zum Ein-/Ausklappen",
    show_progress: "Fortschritt anzeigen",
    show_equalizer: "Equalizer-Animation",
    show_prev_next: "Zurück/Weiter-Tasten",
    marquee: "Lauftext bei langen Titeln",
    marquee_speed: "Lauftext-Tempo (px/s)",
    subtitle: "Untertitel-Vorlage",
    fallback_image: "Ersatz-Cover (URL)",
    include_idle: "Idle-Player mit Medien berücksichtigen",
    grace_period: "Nachlaufzeit (s)",
    tap_action: "Tippen auf Card",
    hold_action: "Gedrückt halten",
    art_tap_action: "Tippen auf Cover",
    haptics: "Haptisches Feedback",
    panel_show_players: "Panel: Lautsprecher-Liste",
    panel_show_volume: "Panel: Lautstärke & Modi",
    panel_show_seek: "Panel: Spulen",
    s_layout: "Position & Sichtbarkeit",
    s_collapse: "Einklappen",
    s_design: "Design",
    s_content: "Inhalt",
    s_actions: "Aktionen & Panel",
  },
  en: {
    entities: "Speakers (media players)",
    position: "Position",
    show_when: "Show when",
    width: "Width (px)",
    offset_x: "Side offset (px)",
    offset_y: "Top/bottom offset (px)",
    z_index: "Z-index",
    radius: "Corner radius (px)",
    opacity: "Background opacity",
    blur: "Blur (px)",
    background: "Background",
    accent_color: "Accent color (auto, theme or CSS color)",
    collapsed_shape: "Collapsed shape",
    collapsed_radius: "Collapsed corner radius (px, empty = auto)",
    art_shape: "Cover shape",
    collapsible: "Collapsible",
    collapse_direction: "Collapse direction",
    collapse_style: "Collapsed style",
    start_collapsed: "Start collapsed",
    remember_state: "Remember state",
    auto_collapse: "Auto-collapse after (s, 0 = off)",
    collapse_on_pause: "Collapse on pause, expand on play",
    show_collapse_button: "Show collapse arrow",
    swipe: "Swipe to collapse/expand",
    show_progress: "Show progress",
    show_equalizer: "Equalizer animation",
    show_prev_next: "Previous/next buttons",
    marquee: "Scroll long titles",
    marquee_speed: "Scroll speed (px/s)",
    subtitle: "Subtitle template",
    fallback_image: "Fallback cover (URL)",
    include_idle: "Include idle players with media",
    grace_period: "Grace period (s)",
    tap_action: "Tap on card",
    hold_action: "Hold",
    art_tap_action: "Tap on cover",
    haptics: "Haptic feedback",
    panel_show_players: "Panel: speaker list",
    panel_show_volume: "Panel: volume & modes",
    panel_show_seek: "Panel: seeking",
    s_layout: "Position & visibility",
    s_collapse: "Collapsing",
    s_design: "Design",
    s_content: "Content",
    s_actions: "Actions & panel",
  },
};

const opt = (pairs) => pairs.map(([value, label]) => ({ value, label }));

class NowPlayingDockCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({}, config);
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }

  _lang() { return mpcLang(this._hass) === "de" ? "de" : "en"; }

  _schema() {
    const de = this._lang() === "de";
    const L = EDITOR_LABELS[this._lang()];
    const actions = opt(de
      ? [["panel", "Panel öffnen"], ["more-info", "Mehr-Info-Dialog"], ["collapse", "Einklappen"], ["play-pause", "Play/Pause"], ["none", "Nichts"]]
      : [["panel", "Open panel"], ["more-info", "More info"], ["collapse", "Collapse"], ["play-pause", "Play/pause"], ["none", "Nothing"]]);
    return [
      { name: "entities", selector: { entity: { multiple: true, filter: { domain: "media_player" } } } },
      {
        type: "expandable", name: "", title: L.s_layout, icon: "mdi:page-layout-footer", flatten: true, expanded: true,
        schema: [
          { name: "position", selector: { select: { mode: "dropdown", options: opt(de
            ? [["bottom-center", "Unten mittig"], ["bottom-left", "Unten links"], ["bottom-right", "Unten rechts"], ["top-center", "Oben mittig"], ["top-left", "Oben links"], ["top-right", "Oben rechts"], ["inline", "Normal im Dashboard"]]
            : [["bottom-center", "Bottom center"], ["bottom-left", "Bottom left"], ["bottom-right", "Bottom right"], ["top-center", "Top center"], ["top-left", "Top left"], ["top-right", "Top right"], ["inline", "Inline in dashboard"]]) } } },
          { name: "show_when", selector: { select: { mode: "dropdown", options: opt(de
            ? [["active", "Ein Lautsprecher aktiv ist"], ["playing", "Nur wenn etwas spielt"], ["always", "Immer"]]
            : [["active", "A speaker is active"], ["playing", "Only while playing"], ["always", "Always"]]) } } },
          { type: "grid", name: "", schema: [
            { name: "width", selector: { number: { min: 200, max: 600, step: 10, mode: "box", unit_of_measurement: "px" } } },
            { name: "z_index", selector: { number: { min: 0, max: 999, mode: "box" } } },
            { name: "offset_x", selector: { number: { min: 0, max: 200, mode: "box", unit_of_measurement: "px" } } },
            { name: "offset_y", selector: { number: { min: 0, max: 300, mode: "box", unit_of_measurement: "px" } } },
            { name: "grace_period", selector: { number: { min: 0, max: 120, mode: "box", unit_of_measurement: "s" } } },
          ] },
          { name: "include_idle", selector: { boolean: {} } },
        ],
      },
      {
        type: "expandable", name: "", title: L.s_collapse, icon: "mdi:arrow-collapse-horizontal", flatten: true,
        schema: [
          { name: "collapsible", selector: { boolean: {} } },
          { type: "grid", name: "", schema: [
            { name: "collapse_direction", selector: { select: { mode: "dropdown", options: opt(de
              ? [["auto", "Automatisch"], ["left", "Nach links"], ["right", "Nach rechts"]]
              : [["auto", "Automatic"], ["left", "To the left"], ["right", "To the right"]]) } } },
            { name: "collapse_style", selector: { select: { mode: "dropdown", options: opt(de
              ? [["bubble", "Schwebende Blase"], ["edge", "Am Rand angedockt"]]
              : [["bubble", "Floating bubble"], ["edge", "Docked to edge"]]) } } },
          ] },
          { name: "auto_collapse", selector: { number: { min: 0, max: 600, mode: "box", unit_of_measurement: "s" } } },
          { name: "start_collapsed", selector: { boolean: {} } },
          { name: "remember_state", selector: { boolean: {} } },
          { name: "collapse_on_pause", selector: { boolean: {} } },
          { name: "show_collapse_button", selector: { boolean: {} } },
          { name: "swipe", selector: { boolean: {} } },
        ],
      },
      {
        type: "expandable", name: "", title: L.s_design, icon: "mdi:palette-outline", flatten: true,
        schema: [
          { type: "grid", name: "", schema: [
            { name: "background", selector: { select: { mode: "dropdown", options: opt(de
              ? [["glass", "Glas (Blur)"], ["tinted", "Glas mit Cover-Farbe"], ["solid", "Deckend"], ["theme", "Wie mein Theme"]]
              : [["glass", "Glass (blur)"], ["tinted", "Glass tinted by cover"], ["solid", "Solid"], ["theme", "Theme"]]) } } },
            { name: "art_shape", selector: { select: { mode: "dropdown", options: opt(de
              ? [["rounded", "Abgerundet"], ["circle", "Rund"], ["square", "Eckig"]]
              : [["rounded", "Rounded"], ["circle", "Circle"], ["square", "Square"]]) } } },
            { name: "radius", selector: { number: { min: 0, max: 40, mode: "box", unit_of_measurement: "px" } } },
            { name: "blur", selector: { number: { min: 0, max: 40, mode: "box", unit_of_measurement: "px" } } },
          ] },
          { name: "opacity", selector: { number: { min: 0, max: 1, step: 0.01, mode: "slider" } } },
          { name: "accent_color", selector: { text: {} } },
          { type: "grid", name: "", schema: [
            { name: "collapsed_shape", selector: { select: { mode: "dropdown", options: opt(de
              ? [["circle", "Rund"], ["match", "Wie das Cover (abgerundet)"]]
              : [["circle", "Circle"], ["match", "Like the cover (rounded)"]]) } } },
            { name: "collapsed_radius", selector: { number: { min: 0, max: 40, mode: "box", unit_of_measurement: "px" } } },
          ] },
        ],
      },
      {
        type: "expandable", name: "", title: L.s_content, icon: "mdi:music-note-outline", flatten: true,
        schema: [
          { name: "subtitle", selector: { text: {} } },
          { name: "fallback_image", selector: { text: {} } },
          { name: "show_prev_next", selector: { boolean: {} } },
          { name: "show_progress", selector: { boolean: {} } },
          { name: "show_equalizer", selector: { boolean: {} } },
          { name: "marquee", selector: { boolean: {} } },
          { name: "marquee_speed", selector: { number: { min: 5, max: 120, mode: "slider", unit_of_measurement: "px/s" } } },
        ],
      },
      {
        type: "expandable", name: "", title: L.s_actions, icon: "mdi:gesture-tap", flatten: true,
        schema: [
          { name: "tap_action", selector: { select: { mode: "dropdown", options: actions } } },
          { type: "grid", name: "", schema: [
            { name: "art_tap_action", selector: { select: { mode: "dropdown", options: actions } } },
            { name: "hold_action", selector: { select: { mode: "dropdown", options: actions } } },
          ] },
          { name: "panel_show_players", selector: { boolean: {} } },
          { name: "panel_show_volume", selector: { boolean: {} } },
          { name: "panel_show_seek", selector: { boolean: {} } },
          { name: "haptics", selector: { boolean: {} } },
        ],
      },
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this.innerHTML = `<div class="hint" style="font-size:12px;opacity:.7;margin:0 0 12px;line-height:1.4"></div>`;
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => EDITOR_LABELS[this._lang()][s.name] || s.name;
      this._form.computeHelper = (s) => {
        const de = this._lang() === "de";
        if (s.name === "subtitle") return de ? "Platzhalter: {artist} {album} {state} {room} {source} {app}" : "Placeholders: {artist} {album} {state} {room} {source} {app}";
        if (s.name === "accent_color") return de ? "auto = Farbe vom Cover, theme = Primärfarbe deines Themes" : "auto = from the cover, theme = your theme's primary color";
        if (s.name === "background") return de ? "„Wie mein Theme“ übernimmt Farben, Rundung, Rahmen und Schatten deines Themes" : "Theme uses your theme's colors, radius, border and shadow";
        return undefined;
      };
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const cfg = Object.assign({}, ev.detail.value);
        Object.keys(cfg).forEach((k) => {
          if (k !== "type" && k !== "entities" && MPC_DEFAULTS[k] === cfg[k]) delete cfg[k];
          if (cfg[k] === "" || cfg[k] === undefined || cfg[k] === null) delete cfg[k];
        });
        this._config = cfg;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this.querySelector(".hint").textContent = this._lang() === "de"
      ? "Tipp: Raumnamen pro Lautsprecher kannst du im YAML unter names: setzen. Schwebende Positionen werden im Bearbeitungsmodus normal angezeigt."
      : "Tip: set room names per speaker in YAML under names:. Floating positions render inline while editing.";
    this._form.hass = this._hass;
    this._form.data = Object.assign({}, MPC_DEFAULTS, this._config, { entities: [].concat(this._config.entities || []).map((e) => (typeof e === "string" ? e : e.entity)) });
    this._form.schema = this._schema();
  }
}

if (!customElements.get("now-playing-dock-card")) customElements.define("now-playing-dock-card", NowPlayingDockCard);
if (!customElements.get("now-playing-dock-card-editor")) customElements.define("now-playing-dock-card-editor", NowPlayingDockCardEditor);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "now-playing-dock-card")) {
  window.customCards.push({
    type: "now-playing-dock-card",
    name: "Now Playing Dock Card",
    description: "Minimal floating now-playing pill for your speakers – collapsible, with quick panel.",
    preview: true,
    documentationURL: "https://github.com/TillitschScHocK/now-playing-dock-card",
  });
}

console.info(`%c NOW-PLAYING-DOCK-CARD %c v${MPC_VERSION} `, "background:#14141a;color:#8ab4ff;font-weight:700;border-radius:4px 0 0 4px;padding:2px 4px", "background:#8ab4ff;color:#14141a;border-radius:0 4px 4px 0;padding:2px 4px");
