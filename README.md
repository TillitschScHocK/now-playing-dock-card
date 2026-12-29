<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/social-preview.png" alt="Now Playing Dock Card" width="100%">
</p>

<p align="center">
  <b>A minimal floating "now playing" dock for Home Assistant.</b><br>
  It sits over your dashboard, shows whatever is playing on your speakers,<br>
  and folds into a tiny bubble at the screen edge when you don't need it.
</p>

<p align="center">
  <a href="https://github.com/hacs/integration"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5?style=for-the-badge" alt="HACS Custom"></a>
  <a href="https://github.com/TillitschScHocK/now-playing-dock-card/releases"><img src="https://img.shields.io/github/v/release/TillitschScHocK/now-playing-dock-card?style=for-the-badge&color=ff6a88" alt="Release"></a>
  <img src="https://img.shields.io/badge/visual_editor-yes-8ab4ff?style=for-the-badge" alt="Visual editor">
  <img src="https://img.shields.io/badge/dependencies-none-2ea44f?style=for-the-badge" alt="No dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/TillitschScHocK/now-playing-dock-card?style=for-the-badge" alt="License"></a>
</p>

---

## ✨ Why you'll want it

- 🎧 **Follows your speakers.** Add all your speakers (Sonos, Alexa, Music Assistant, Cast, Spotify...). The dock always shows the one that is playing right now.
- 🫧 **Folds out of the way.** Swipe it, tap the arrow or let it auto-collapse. It turns into a small bubble at the screen edge with a progress ring around the cover.
- 🎨 **Matches your cover art.** The accent color comes from the album cover. Or use your theme's colors.
- 🎚️ **Quick panel.** One tap opens seeking, volume, shuffle and repeat, plus all your speakers with their own play/pause.
- 🔎 **Music Assistant built in.** Search your music, start playlists and see what's up next, right in the dock.
- 🪶 **Lightweight.** A single JS file. No `card-mod`, no `button-card`, no helper sensors, no templates.
- 🛠️ **Fully configurable in the UI.** Every option is in the visual editor.

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/collapse.gif" alt="Collapse to the edge" width="720"><br>
  <sub>Collapses into a bubble at the screen edge, and back.</sub>
</p>

---

## 📱 Made for phones and wall tablets

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/mobile.png" alt="Mobile views" width="100%">
</p>

The dock stays inside your dashboard area: it never hides under the sidebar and it respects the safe area on phones. Bubble Card pop-ups, dialogs and the mobile menu always stay on top of it.

---

## 🎨 Pick your style

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/styles.png" alt="Style variants" width="100%">
</p>

| Background | Looks like |
|---|---|
| `glass` | Dark frosted glass with blur (default) |
| `tinted` | Glass with a soft glow in the cover's color |
| `solid` | Opaque dark pill |
| `theme` | Uses your Home Assistant theme: colors, corner radius, border, shadow and font. Works in light and dark mode. |

You can also choose a rounded, circle or square cover. When collapsed, the bubble is round (`collapsed_shape: circle`) or keeps the rounded corners of the cover (`collapsed_shape: match`).

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/light_theme.png" alt="Theme style in light mode" width="80%"><br>
  <sub><code>background: theme</code> in light mode</sub>
</p>

---

## 🎚️ Quick panel

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/panel.png" alt="Quick panel" width="520">
</p>

Tap the dock to open:

- a **seek bar** with elapsed and total time
- **volume** and mute, **shuffle** and **repeat** (only shown if the speaker supports them)
- **all your speakers** with their state and what they play. Tap one to pin it, or use its play/pause button.
- **Pause all**

---

## 🔎 Music Assistant

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/music_assistant.png" alt="Music Assistant: quick access, search and queue" width="100%">
</p>

If a speaker comes from the [Music Assistant](https://www.home-assistant.io/integrations/music_assistant/) integration, the panel gets one extra row. Without Music Assistant nothing changes.

- **Search** as you type: tracks, playlists, albums, artists and radio stations. Tap a result to play it. An artist opens a page with their songs and a shuffle button. The three dots offer **Play next**, **Add to queue** and **Start radio** (similar music).
- **Quick access** while the search field is empty: your playlists, favorites and recently played music, plus radio stations if you like. You choose the lists and their order
- **Queue**: the next tracks (view only)
- **Heart**: add the current track to your favorites. Home Assistant can only add, so remove favorites in Music Assistant.
- **Move the music**: the arrow next to another Music Assistant speaker continues the music there

```yaml
type: custom:now-playing-dock-card
entities:
  - media_player.kitchen_ma
  - media_player.office_ma
names:
  media_player.kitchen_ma: Kitchen
ma_default_player: media_player.kitchen_ma
```

**Search when nothing plays:** normally the dock hides when nothing is on. With `ma_default_player` it stays as a small bubble with a search icon instead (with `show_when: active`). The search field always shows where the music will play. If the dock shows a speaker that doesn't belong to Music Assistant, the search is hidden.

**Several speakers:** add as many Music Assistant speakers as you like. In the search, tap the speaker name to play somewhere else. With `ma_players` you limit the search and the other extras to certain speakers; all others stay normal speakers in the dock.

**Your own quick access:** choose the lists and their order, in the editor or in YAML:

```yaml
ma_tabs:
  - radio
  - playlists
  - favorites
```

**Your own icon:** replace the magnifier with any icon and color.

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/music_assistant_icon.png" alt="Search button with a custom icon" width="80%">
</p>

```yaml
ma_icon: mdi:music-box-multiple
ma_icon_color: "#ff8a5c"
```

---

## 📜 Long titles? No problem

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/marquee.gif" alt="Scrolling long titles" width="420">
</p>

Titles and artists that don't fit scroll smoothly. They fade at the edge and pause at the start.

---

## 🚀 Installation

### HACS (recommended)

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=TillitschScHocK&repository=now-playing-dock-card&category=plugin)

1. Open **HACS**, then **⋮** → **Custom repositories**.
2. Add `https://github.com/TillitschScHocK/now-playing-dock-card` with the type **Dashboard**.
3. Install **Now Playing Dock Card** and reload your browser.

### Manual

1. Download `now-playing-dock-card.js` from the [latest release](https://github.com/TillitschScHocK/now-playing-dock-card/releases).
2. Copy it to `config/www/now-playing-dock-card/`.
3. Add a resource under **Settings → Dashboards → ⋮ → Resources**:
   `/local/now-playing-dock-card/now-playing-dock-card.js` with the type **JavaScript module**.

---

## ⚡ Quick start

Add the card with the card picker (**Now Playing Dock Card**) and choose your speakers. Or use YAML:

```yaml
type: custom:now-playing-dock-card
entities:
  - media_player.living_room
  - media_player.kitchen
  - media_player.bathroom
```

That's it. The dock floats at the bottom center, appears when something plays and hides when nothing does.

### More examples

<details>
<summary><b>Bottom right, docked to the edge, tinted by the cover</b></summary>

```yaml
type: custom:now-playing-dock-card
entities:
  - media_player.living_room
  - media_player.kitchen
names:
  media_player.living_room: Living Room
  media_player.kitchen: Kitchen
position: bottom-right
collapse_style: edge
collapsed_shape: match
background: tinted
show_prev_next: true
```
</details>

<details>
<summary><b>Matches your theme, collapses after 15 seconds</b></summary>

```yaml
type: custom:now-playing-dock-card
entities:
  - media_player.living_room
background: theme
accent_color: theme
auto_collapse: 15
```
</details>

<details>
<summary><b>Collapse on pause, expand on play</b></summary>

```yaml
type: custom:now-playing-dock-card
entities:
  - media_player.living_room
  - media_player.office
collapse_on_pause: true
show_when: active
grace_period: 10
```
</details>

<details>
<summary><b>Inline, as a normal card in a dashboard</b></summary>

```yaml
type: custom:now-playing-dock-card
entities:
  - media_player.living_room
position: inline
show_when: always
```
</details>

---

## 🛠️ Visual editor

<p align="center">
  <img src="https://raw.githubusercontent.com/TillitschScHocK/now-playing-dock-card/main/docs/images/editor.png" alt="Visual editor" width="90%">
</p>

While you edit the dashboard, a floating dock is shown as a normal card, so you can edit it like any other card.

---

## ⚙️ Options

<details open>
<summary><b>Speakers and visibility</b></summary>

| Option | Default | Description |
|---|---|---|
| `entities` | – | Media players to follow (strings or `{entity, name}`) |
| `names` | `{}` | Room name per entity, e.g. `media_player.kitchen: Kitchen` |
| `show_when` | `active` | `active` (a speaker has media), `playing` (only while playing) or `always` |
| `include_idle` | `true` | Also show idle speakers that still have media |
| `grace_period` | `5` | Seconds the last speaker stays visible after it stops |

</details>

<details>
<summary><b>Position and layout</b></summary>

| Option | Default | Description |
|---|---|---|
| `position` | `bottom-center` | `bottom-left`, `bottom-center`, `bottom-right`, `top-left`, `top-center`, `top-right` or `inline` |
| `width` | `340` | Width in px (never wider than the screen) |
| `offset_x` / `offset_y` | `12` / `10` | Distance from the side / from the top or bottom in px |
| `z_index` | `4` | Stacking order. `4` keeps the dock below Bubble Card pop-ups, dialogs and the mobile menu |

</details>

<details>
<summary><b>Collapsing</b></summary>

| Option | Default | Description |
|---|---|---|
| `collapsible` | `true` | Allow collapsing into a bubble |
| `collapse_direction` | `auto` | `auto` (based on the position), `left` or `right` |
| `collapse_style` | `bubble` | `bubble` (floating) or `edge` (docked flush to the screen edge) |
| `collapsed_shape` | `circle` | `circle` (spins slowly while playing) or `match` (keeps the cover's rounding) |
| `collapsed_radius` | auto | Corner radius of the bubble in px (with `match`) |
| `start_collapsed` | `false` | Start collapsed |
| `remember_state` | `true` | Remember collapsed or expanded per device |
| `auto_collapse` | `0` | Collapse after N seconds without interaction (`0` = off) |
| `collapse_on_pause` | `false` | Collapse on pause, expand on play. An open panel stays open, the dock collapses once you close it |
| `show_collapse_button` | `true` | Show the small arrow |
| `swipe` | `true` | Swipe towards the edge to collapse, away from it to expand |

</details>

<details>
<summary><b>Design</b></summary>

| Option | Default | Description |
|---|---|---|
| `background` | `glass` | `glass`, `tinted`, `solid` or `theme` |
| `accent_color` | `auto` | `auto` (from the cover), `theme` (theme primary color) or any CSS color |
| `art_shape` | `rounded` | `rounded`, `circle` or `square` |
| `radius` | `22` | Corner radius of the dock in px (with `theme`: your theme's card radius) |
| `opacity` | `0.82` | Background opacity |
| `blur` | `16` | Background blur in px |

</details>

<details>
<summary><b>Content</b></summary>

| Option | Default | Description |
|---|---|---|
| `subtitle` | `{artist} · {state} {room}` | Template. Placeholders: `{artist}` `{album}` `{state}` `{room}` `{source}` `{app}` |
| `fallback_image` | – | Cover to show when the speaker has no picture |
| `show_prev_next` | `false` | Show previous / next buttons |
| `show_progress` | `true` | Progress line (and progress ring when collapsed) |
| `show_equalizer` | `true` | Small animated equalizer on the cover |
| `marquee` | `true` | Scroll long titles |
| `marquee_speed` | `30` | Scroll speed in px/s |

</details>

<details>
<summary><b>Actions and panel</b></summary>

| Option | Default | Description |
|---|---|---|
| `tap_action` | `panel` | Tap on the dock: `panel`, `more-info`, `collapse`, `play-pause` or `none` |
| `art_tap_action` | `collapse` | Tap on the cover (same values) |
| `hold_action` | `more-info` | Long press (same values) |
| `panel_show_seek` | `true` | Seek bar in the panel |
| `panel_show_volume` | `true` | Volume, mute, shuffle and repeat in the panel |
| `panel_show_players` | `true` | Speaker list in the panel |
| `haptics` | `true` | Haptic feedback in the companion app |

</details>

<details>
<summary><b>Music Assistant</b></summary>

| Option | Default | Description |
|---|---|---|
| `music_assistant` | `auto` | `auto` (detects Music Assistant speakers) or `off` |
| `ma_players` | all | Only these Music Assistant speakers get the search, queue, heart and moving music. They are followed even if they are not in `entities` |
| `ma_default_player` | – | Speaker for the search when nothing plays. Also keeps the dock visible as a search bubble when nothing plays. It is followed even if it is not in `entities` |
| `ma_icon` | magnifier | Icon for the search bubble and the search button in the pill, e.g. `mdi:music` |
| `ma_icon_color` | – | Color of that icon: `theme` (theme primary color) or any CSS color |
| `ma_search` | `true` | Search field in the panel |
| `ma_search_button` | `true` | Small search button in the pill (not shown together with `show_prev_next`) |
| `ma_quick` | `true` | Quick access lists while the search field is empty |
| `ma_tabs` | `[playlists, favorites, recent]` | Which quick access lists are shown, in this order: `playlists` `favorites` `recent` `radio` |
| `ma_queue` | `true` | Queue button in the panel |

</details>

---

## 🌍 Languages

The card follows the language of the logged-in Home Assistant user: English, German, French, Spanish, Italian, Dutch and Polish. Other languages fall back to English. The editor is available in English and German.

## 💡 Good to know

- **Which speaker is shown?** A playing speaker first, then a paused one, then an idle one that still has media. The dock stays on the last active speaker, so it doesn't jump around. You can pin a speaker in the quick panel.
- **Recently played** lists tracks from your Music Assistant library, plus what you started from this card on this device.
- **Covers missing away from home?** Covers that Music Assistant serves over plain `http://` are blocked by browsers on an `https://` page. The card then shows a note icon.
- **Speaker groups** work too: just add the group's media player.
- **Accessibility:** if your device has "reduce motion" turned on, the animations are turned off.

## 🤝 Contributing

Found a bug or have an idea? [Open an issue](https://github.com/TillitschScHocK/now-playing-dock-card/issues). Pull requests are welcome.

## 📄 License

[MIT](LICENSE)
