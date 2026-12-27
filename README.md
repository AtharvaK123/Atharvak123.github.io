# Atharva Kadam

[Portfolio](https://atharvak123.github.io/) · [Blogs](https://atharvak123.github.io/blogs/) · [Projects](https://atharvak123.github.io/#projects)

My personal site runs on GitHub Pages. It uses plain HTML, CSS and JavaScript. From the repository root, run `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/). There is no build or package installation step.

## How it works

- `index.html` contains the introduction, selected projects, playground, background and contact links.
- `assets/studio.js` builds the retro computer in WebGL 2. Drag or use the left and right arrow keys to rotate it. Home resets the angle. Click or press Enter to change the face. The static render in `assets/desktop.webp` is the fallback.
- `assets/site.js` handles navigation, scroll depth and blog filtering. The scene respects reduced motion preferences.
- `assets/demos.js` contains the interactive Julia set, Minesweeper, budget tracker, particle field and terminal. The budget demo keeps entries in memory until the dialog closes.
- `assets/site.css` styles all pages, including the mobile menu, article layout and demo dialogs.

## Adding a blog post

1. Copy an existing directory in `blogs/` to a new lowercase, hyphenated slug.
2. Update the title, description, canonical and Open Graph URLs, date, reading time, body and next article link in the new `index.html`.
3. Add a matching preview in `blogs/index.html`. Search uses the visible preview text and date. Update the homepage’s three featured links as needed.

The six original articles come from [the earlier blog archive](https://github.com/AtharvaK123/Atharvak123.github.io/blob/9a2c0bb7707b8a5486aba61dda46867d35b8e9ed/my-blogs.html). The restored Niagara Falls post credits its daytime photo to Encyclopædia Britannica. The former nighttime image URL now redirects, so the article links to Niagara Parks’ illumination page.

DM Sans, DM Mono and Caveat are served locally. Their SIL Open Font Licenses are in `assets/fonts/`.
