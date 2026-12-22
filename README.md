# Hi, I'm Lydia

I'm a software engineer.

## Flourish & Blotts

The Diagon Alley bookshop, built as a full-stack web app. 109 books you can pick up and open, four languages, a demo checkout, and a back office behind a brick wall.

**[Visit the shop →](https://flourishandblotts.pages.dev)**

[![Turning a 3D book around, opening it and turning a page](images/book.gif)](https://flourishandblotts.pages.dev/en/book/fb/)

<table>
<tr>
<td width="50%" valign="top"><a href="https://flourishandblotts.pages.dev/admin/"><img src="images/wall.gif" width="100%" alt="Tapping a brick opens the wall onto the back office"></a><br><b>Tap the right brick</b> to reach the back office. It rains or snows there when it does in London.</td>
<td width="50%" valign="top"><a href="https://flourishandblotts.pages.dev/en/guide/diary-that-writes-back/"><img src="images/diary.gif" width="100%" alt="Writing in a diary, which writes an answer back"></a><br><b>Write in the diary</b> and an LLM writes back. The site doesn't store what you write.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://flourishandblotts.pages.dev/en/"><img src="images/lumos.gif" width="100%" alt="Typing Lumos in the search box darkens the page, and the pointer becomes a light"></a><br><b>Type "Lumos" in the search box.</b> Spells work in all four languages.</td>
<td width="50%" valign="top"><a href="https://flourishandblotts.pages.dev/en/"><img src="images/flourish-home.jpg" width="100%" alt="The shop's home page"></a><br><b>Tap the teacup</b> on the home page to read today's tea leaves.</td>
</tr>
</table>

### Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["Preact + Signals"]
    GL["three.js + GLSL"]
  end
  subgraph Cloudflare
    CDN["Pages: 500+ static pages"]
    API["Pages Functions: REST API"]
    DB[("D1 (SQLite)")]
    AI["Workers AI"]
  end
  UI --- GL
  CDN --> UI
  UI <--> API
  API <--> DB
  API <--> AI
  API --> W["Weather API"]
```

| Layer | What's in it |
|---|---|
| **Frontend** | Preact, Signals, code splitting, responsive layout, keyboard and reduced-motion support |
| **3D** | three.js, custom GLSL, covers and material maps generated at runtime |
| **Backend** | Serverless REST API for analytics, the AI assistant and weather |
| **Data** | D1 (SQLite), batched upserts, edge and in-memory caching |
| **AI** | Workers AI with rate limits, a daily budget, model fallback and a rule-based backup |
| **Security and privacy** | Input allow-lists, origin checks, no cookies, no stored IP addresses |
| **SEO and i18n** | Pre-rendered pages, structured data; English, Simplified and Traditional Chinese, Japanese |
| **Delivery** | esbuild, content-hashed assets, deploy on push to `main` |
| **Asset pipeline** | Python, Gemini API, ffmpeg, Blender scripts |

### Engineering choices

- **One WebGL context for every book.** Browsers cap contexts, so one renderer draws every book and copies the frames to 2D canvases. Shelf books render once, then free their textures.
- **No database write per visitor.** Each server instance counts hits in memory and sends D1 one batch every 15–20 seconds, with at most three statements. If a write fails, it keeps the counts and backs off.
- **The assistant degrades gracefully.** If the model is slow, down or over budget, a rule-based helper in the browser takes over.
- **Covers are typeset in the browser.** A new language needs a translation, not new artwork:

![The same book on a phone in English, Simplified Chinese, Traditional Chinese and Japanese](images/languages.jpg)

### Built with AI

I wrote the code with Claude Code and made most of the artwork with Gemini. The source is private.

<sub>A non-commercial fan project. It takes no payments or donations, and isn't affiliated with or endorsed by J.K. Rowling, her publishers or Warner Bros.</sub>
