# Hi, I'm Lydia

I'm a software engineer. I build for the web, from WebGL in the browser to functions at the edge.

## Flourish & Blotts

An online shop for the bookshop in Diagon Alley, with 109 books you can pick up, turn around and open. Four languages, prices in Galleons, no real checkout.

**[flourishandblotts.pages.dev](https://flourishandblotts.pages.dev)**

[![The Flourish & Blotts home page, with a 3D book in the carousel](images/flourish-home.jpg)](https://flourishandblotts.pages.dev/en/)

**Stack:** Preact + Signals, three.js, GLSL, esbuild, Cloudflare Pages Functions, D1, Workers AI. No build step in development.

### How it works

**One WebGL context for every book.** Browsers cap how many contexts a page can have, so a canvas per book was never going to work. All the books share one renderer, and each frame is copied to that book's own 2D canvas. Shelf cards render once and free their textures. Only books that are on screen and interactive stay in the render loop.

**Covers are drawn in code.** Cloth grain, foil stamping and lettering go onto a canvas at runtime, which also produces the normal and roughness/metalness maps. That way a title can be re-set in another language without exporting a single texture. The illustrations on the covers can play video, through a patched three.js material.

**Analytics that fit in a free tier.** Hits are tallied in memory and flushed to D1 about every 20 seconds, in at most three upserts per batch however many visitors there are. If D1 fails, the counts are kept and the writes back off. It stores daily totals only: no cookies, IP addresses or user IDs.

**An LLM assistant that can fail quietly.** It runs on Workers AI with per-visitor limits, a shared daily budget and cached first questions. When it's over budget, slow or down, a rule-based helper in the browser answers instead.

**Static pages for search and link previews.** The build writes 500+ HTML pages, one per book, shelf and guide in each language, with their own metadata and structured data. The app takes over once it loads.

**Simplified to Traditional Chinese is more than a character swap.** Taiwan has its own published translation, with different names for people, places and books. A script runs OpenCC first, then a name table on top.

| [![A 3D book with a cloth cover and gold foil lettering](images/flourish-book.jpg)](https://flourishandblotts.pages.dev/en/book/fb/) | [![The staff entrance: a brick wall and a dustbin](images/flourish-wall.jpg)](https://flourishandblotts.pages.dev/admin/) |
|---|---|
| Drag to turn it, click to open it. | The staff entrance. I modelled the wall in Blender with Python, and it shows London's current rain or snow. Tap the right brick to get in. |

Most of the illustrations and clips are AI-generated. I wrote a Python pipeline around the Gemini API for them, with cost estimates, resumable runs and ffmpeg post-processing.

The source is private, but the site is open to everyone, back office included.

<sub>Flourish & Blotts is a non-commercial fan project. It takes no payments or donations, and isn't affiliated with or endorsed by J.K. Rowling, her publishers or Warner Bros.</sub>
