# Atharva Kadam

[Portfolio](https://atharvak123.github.io/) · [Playground](https://atharvak123.github.io/#playground) · [About](https://atharvak123.github.io/#about) · [Blogs](https://atharvak123.github.io/blogs/) · [Projects](https://atharvak123.github.io/#projects)

My personal site runs on GitHub Pages. It uses plain HTML, CSS and JavaScript. From the repository root, run `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/). The browser builds are checked in, so visitors only need a browser.

## How it works

- `index.html` contains the introduction, selected projects, playground, background and contact links.
- `assets/studio.js` builds the retro computer in WebGL 2. Drag or use the left and right arrow keys to rotate it. Home resets the angle. Click or press Enter to change the face. The static render in `assets/desktop.webp` is the fallback.
- `assets/site.js` handles navigation, scroll depth and blog filtering. The scene respects reduced motion preferences.
- `assets/site.css` styles the homepage, playground, archive and articles.

## Playground

Select a project to run it. **View source** shows the original file from the public revision linked by the GitHub button. The maze includes both Java and the level file.

| Project | What runs here |
| --- | --- |
| [Julia Set](https://github.com/AtharvaK123/JuliaSet) | The Java renderer runs in a web worker. Change the parameters and save a PNG. |
| [Elsewhere](https://github.com/AtharvaK123/elsewhere) | The [live Three.js app](https://atharvak123.github.io/elsewhere/) opens inside the page. It needs a network connection and WebGL. The source viewer shows pinned copies of the app, map builder, shaders, interiors and weather code. These can differ from later deployments. |
| [2D / 3D Maze](https://github.com/AtharvaK123/2D3DMaze) | The Java movement and rendering code uses the original map. Use the arrows or on-screen controls to navigate. |
| [Minesweeper](https://github.com/AtharvaK123/MineSweeper) | The Java game handles board generation, clicks, flags, timing and results. The tiles use the original PNGs. |

### Rebuilding the Java projects

To rebuild from the repository root with Python 3.10+ and JDK 21, run `python3 tools/playground/prepare.py /tmp/portfolio-build`. The temporary folder holds the downloaded sources, dependencies and intermediate classes. Use a fresh folder when changing revisions.

- `tools/playground/projects.json` pins public commits and Git blob IDs. `dependencies.json` pins compiler dependencies by SHA-256. The script verifies the downloads and preserves the original files for the viewer.
- `Runner.java` connects the desktop drawing calls and event handlers to the browser. The maze build reads all 41 rows with one cell per character, allows movement onto the entrance and exit, and omits debug printing. These changes only affect the temporary build copies.
- `Compile.java` uses [TeaVM](https://teavm.org/) 0.12.3 ([Apache 2.0 license](tools/playground/Apache-2.0.txt)) to produce `assets/playground/games.js`. The script also writes `icons.json` and `sources.json`.
- `assets/demos.js` contains the controls, source links and project switcher. Keep its GitHub links in sync with `projects.json` when updating the pinned revisions. `assets/playground/fractal.js` runs the Julia renderer off the main thread.

## Adding a blog post

1. Copy an existing directory in `blogs/` to a new lowercase, hyphenated slug.
2. Update the title, description, canonical and Open Graph URLs, date, reading time, body and next article link in the new `index.html`.
3. Add a matching preview in `blogs/index.html`. Search uses the visible preview text and date. Update the homepage’s three featured links as needed.

The six original articles come from [the earlier blog archive](https://github.com/AtharvaK123/Atharvak123.github.io/blob/9a2c0bb7707b8a5486aba61dda46867d35b8e9ed/my-blogs.html). The restored Niagara Falls post credits its daytime photo to Encyclopædia Britannica. The former nighttime image URL now redirects, so the article links to Niagara Parks’ illumination page.

DM Sans, DM Mono and Caveat are served locally. Their SIL Open Font Licenses are in `assets/fonts/`.
