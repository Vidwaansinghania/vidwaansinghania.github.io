# vidwaansinghania.github.io

The personal website of Vidwaan Singhania, a BCom student at UVic Gustavson working toward finance and consulting, with AI tools in both.

**[vidwaansinghania.github.io](https://vidwaansinghania.github.io/)**

![The home page](assets/preview.jpg)

## What's on the site

| Page | Contents |
|---|---|
| Home | Opens with who I am and what I am looking for, then the showcase: four projects, each a sculpture made of particles that melts into the next. Ten-agent research is a courtroom: evidence, a bull and a bear, and a judge who settles the rating. Equity research is a bull and a bear among the logos of the 33 companies covered. Then the I to E consulting method and fourteen open-source AI skills. Each opens a page with sample reports, a table and links |
| About | Background, skills, experience, leadership and case competitions |
| Equity research | A separate page with every public report as a PDF, a rating filter and a table of the companies both methods cover |

## How it's built

- Plain HTML, CSS and JavaScript with raw WebGL. No framework, no libraries and no build step.
- Each sculpture is tens of thousands of points moved on the graphics card. The courtroom is laid out and moved frame by frame in a script. Moving the cursor stirs the particles.
- Company logos are turned into coloured particles by sampling the images.
- Visitors who ask for reduced motion see the finished courtroom scene without the animation.
- Headlines use Bahnschrift where it is installed and Source Sans 3 everywhere else. Fonts are self-hosted, so the site makes no third-party requests.
- Served by GitHub Pages from the `main` branch.

```
index.html          the page: intro, work view and About
app.js              the projects, their pages, routing and the intro
scene.js            the sky, particle drawing, cursor camera and stirring
shapes.js           the project sculptures and the particle company logos
court.js            the ten-agent courtroom
beasts.js           the bull and bear models
style.css           type, layout and colours
assets/             photos, report covers, favicon and share image
assets/logos/       company logos
assets/fonts/       JetBrains Mono, Source Sans 3 and Source Serif 4, with their licences
assets/img/         report cover images for the equity research page, and images from the older design
papers/             white paper and sample reports (PDF)
papers/equity-research/   the Method 1 and multi agent reports (PDF)
equity-research.html the equity research page, built from the list of reports by a script
assets/er.css        its styles
assets/equity.js     its rating filter
about.html, experience.html, 404.html, assets/style.css, assets/main.js
                    redirects and the not-found page, from the older design
```

## Run it locally

```
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk won't work, because the page loads its scripts and images as separate files.

## Credits and licence

Source Serif 4 (older pages only), Source Sans 3 and JetBrains Mono are under the SIL Open Font License; the licence texts are in `assets/fonts/`.

Company logos are trademarks of their owners. They appear only to identify the companies covered by my research, with no affiliation or endorsement. They come from Wikipedia, Wikimedia Commons and the companies' own sites.

Site content and the PDFs in `papers/` are © 2026 Vidwaan Singhania. The reports are student research for educational purposes and are not investment advice.