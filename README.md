# vidwaansinghania.github.io

The personal website of Vidwaan Singhania, a BCom student at UVic Gustavson working toward finance and consulting, with AI tools in both.

**[vidwaansinghania.github.io](https://vidwaansinghania.github.io/)**

![The home page](assets/preview.jpg)

## What's on the site

| Page | Contents |
|---|---|
| Home | Opens on a shelf of all forty-five equity research reports. Drag or flick it, filter by rating, or search by company or ticker; the company's logo forms in particles behind the report you stop on. Opening a cover shows the rating and target, and the PDF can be read in the page. Every report has its own link, such as `#/r/nvidia-method-1` |
| Projects | A full-width card for the ten-agent research, which opens the full story and a comparison with my own calls, then cards for Freetools.io, The House Always Wins, the I to E consulting method, the open-source AI skills and a fix merged into Microsoft's SkillOpt. The particle sculpture behind them changes with the project you are reading |
| About | Background, skills, experience, leadership and case competitions |
| Equity research | A separate page with every public report as a PDF, a rating filter and a table of the companies both methods cover |

## How it's built

- Plain HTML, CSS and JavaScript with raw WebGL. No framework, no libraries and no build step.
- Each sculpture is tens of thousands of points moved on the graphics card. The courtroom is laid out and moved frame by frame in a script. Moving the cursor stirs the particles.
- A company's logo becomes a sculpture by sampling the image into points, which then flow out of the previous shape.
- The shelf, sheets and reader move on springs: a drag follows the finger, a flick carries on to where it would naturally stop, and anything moving can be caught mid-way.
- Visitors who ask for reduced motion get the same pages with the motion replaced by plain changes.
- Text is set in Source Sans 3. Fonts are self-hosted.
- Served by GitHub Pages from the `main` branch.

```
index.html          the page: the research shelf, projects and About
app.js              the shelf, filters, search, report sheets, reader, links and how the scene follows the page
motion.js           springs, flick projection and the sheets that open from what was tapped
logos.js            turns a company logo into a particle sculpture
reports.js          the list of reports
scene.js            the sky, particle drawing, cursor camera and stirring
shapes.js           the project sculptures
court.js            the ten-agent courtroom
beasts.js           the bull and bear models
style.css           type, layout and colours
assets/             photos, report covers, project screenshots, favicon and share image
assets/logos/       company logos
assets/fonts/       JetBrains Mono, Source Sans 3 and Source Serif 4, with their licences
assets/img/         report cover images for the equity research page, and images from the older design
papers/             white paper and sample reports (PDF)
papers/equity-research/   the Method 1 and multi agent reports (PDF)
equity-research.html the equity research page, built from the list of reports by a script
assets/er.css        its styles
assets/equity.js     its rating filter
404.html            the not-found page
about.html, experience.html, assets/style.css, assets/main.js
                    redirects from the older design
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