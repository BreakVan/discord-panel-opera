![Panel for Discord — a preview of the language picker](docs/banner.svg)

<p align="center">
  <a href="https://github.com/BreakVan/discord-panel-opera/releases/latest"><strong>Download</strong></a> ·
  <a href="docs/be.md">Беларуская</a> ·
  <a href="docs/ru.md">Русский</a> ·
  <a href="#privacy-and-permissions">Privacy</a> ·
  <a href="https://github.com/BreakVan/discord-panel-opera/issues">Report a bug</a>
</p>

# Panel for Discord

Open your direct messages alongside the page you’re reading. The panel adjusts its zoom as you drag the edge. For a wider view, open Discord in a tab or a separate window.

## Opera Add-ons

**Panel for Discord** · Social · [Opera Add-ons catalog](https://addons.opera.com/en/extensions/)

**Awaiting moderation** · Version 1.2.1 was submitted to Opera Add-ons on 28 December 2026. Until the listing is approved, [download the same build from GitHub](https://github.com/BreakVan/discord-panel-opera/releases/tag/v1.2.1) and follow the steps below.

## Install

1. Download the extension ZIP from [Releases](https://github.com/BreakVan/discord-panel-opera/releases/latest) and extract it to a permanent folder.
2. Open `opera://extensions` in desktop Opera. Turn on **Developer mode** and click **Load unpacked**.
3. Choose the folder containing `manifest.json`. In a source checkout, select **extension**.
4. Open **Sidebar setup → Extensions** and enable **Panel for Discord**. Sign in at [discord.com](https://discord.com/channels/@me) if needed.

> Opera places extension icons in **Extensions**. The built-in **Messengers** group is controlled by Opera. This package leaves your browser profile and flags alone.

To update, replace the files in the same folder and click **Reload** on the extension card. Keeping the same folder helps preserve your preferences.

## Controls

| Control | Action |
| --- | --- |
| Discord | Return to direct messages |
| Globe | Follow Opera or choose a panel language |
| − / + | Change zoom in 5-point steps from 40% to 120% |
| Percentage | Restore automatic fit |
| ↻ / ↗ | Reload the panel or open Discord in a tab |
| Toolbar icon | Open a separate Discord window |

**Follow Opera** uses the browser UI language. A regional variant such as `fr-CA` selects French. Unrecognized languages use English. If a custom browser translation still reports English, use the globe. This changes the panel controls immediately. Discord manages the language of its own site.

**Languages** · Беларуская · Deutsch · English · Español · Français · Nederlands · Polski · Русский · Türkçe · Українська

## Privacy and permissions

- **Site access** is limited to `https://discord.com/*`. A script on app, channel and login pages signals document readiness when embedded in this panel. It does not read chats or credentials.
- **Network rules** remove `X-Frame-Options` only for matching Discord subframes initiated by this extension so the page can load inside the panel. Content Security Policy remains in effect.
- **Local settings** store zoom and an optional language choice. The extension includes no analytics. Discord handles your account and its own site data.

If the panel stays blank, check site access, sign in through a normal tab and reload. Discord may restrict embedding. Use the separate window for calls or screen sharing if the panel does not support them.

## Development

Load `extension/` directly. No build step or npm packages are required. Run the tests with Node.js 20 or later.

```sh
node --test tests/panel.test.cjs
```

Panel strings live in `extension/languages.js`. Manifest descriptions and toolbar titles live in `extension/_locales/`. Keep both sets in sync. The tests simulate the browser APIs and check language fallback, live switching, permissions, frame scope and zoom.

---

Independent project by [BreakVan](https://github.com/BreakVan). Discord and Opera are trademarks of their respective owners. The chat bubble icon is original artwork for this extension. This project is unaffiliated with either company.

