<div align="center">

# 📸 Event Gallery

[![Built with GitHub Copilot](https://img.shields.io/badge/Built%20with-GitHub%20Copilot-8957e5?logo=githubcopilot&logoColor=white)](https://github.com/features/copilot)
[![Deploy to GitHub Pages](https://img.shields.io/github/actions/workflow/status/lucacongiu/EventGallery/deploy.yml?label=deploy&logo=github)](https://github.com/lucacongiu/EventGallery/actions)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://lucacongiu.github.io/EventGallery/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)

**Publish your event's photo gallery and presentation slides on GitHub Pages in minutes.**  
Zero npm dependencies. Zero build tools. Just drop files and push.

</div>

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🖼️ **Masonry Photo Grid** | Responsive column-based layout that preserves each photo's natural aspect ratio |
| 🔍 **Lightbox Viewer** | Full-screen viewing with keyboard navigation and touch swipe support |
| 📊 **Slide Showcase** | Cards with preview thumbnails, format badges, view-in-browser (PDF), and download |
| 🤖 **Auto Thumbnails** | Photo and PDF thumbnails generated at build time — no manual resizing needed |
| 📝 **Auto Captions** | Human-readable captions derived from filenames automatically |
| 🎨 **Modern Dark UI** | Glassmorphism nav, animated hero, staggered reveal animations |
| 📱 **Fully Responsive** | Works beautifully on desktop, tablet, and mobile |
| ⚡ **Zero Dependencies** | Pure HTML/CSS/JS — no frameworks, no bundlers |
| 🚀 **One-Push Deploy** | GitHub Actions builds thumbnails, generates the manifest, and deploys to Pages |

---

## 🚀 Quick Start

### 1. Use this template

Click **"Use this template"** on GitHub, or clone:

```bash
git clone https://github.com/lucacongiu/EventGallery.git
cd EventGallery
```

### 2. Configure your event

Edit `config.json`:

```json
{
  "title": "My Awesome Event 2026",
  "date": "April 2, 2026",
  "description": "Photos and slides from the event.",
  "heroImage": ""
}
```

| Field | Description |
|-------|-------------|
| `title` | Event name — displayed in the hero header and browser tab |
| `date` | Event date — shown as a badge below the title |
| `description` | Short tagline |
| `heroImage` | *(optional)* Path or URL to a hero background image |

### 3. Add photos

Drop images into the `photos/` folder:

```
photos/
  01-keynote.jpg
  02-workshop.jpg
  03-networking.png
```

> Filenames become captions automatically. Leading numbers like `01-` are stripped, dashes and underscores become spaces: `02-workshop-session.jpg` → *"Workshop Session"*.

### 4. Add slides

Drop files into the `slides/` folder:

```
slides/
  intro-to-cloud.pdf
  live-demo.pdf
  microservices-architecture.pptx
```

**Optional manual thumbnails** — place a matching image in `slides/thumbnails/`:

```
slides/thumbnails/
  intro-to-cloud.jpg
```

> If you don't provide one, the CI pipeline auto-generates it from the first PDF page or the embedded PPTX thumbnail.

### 5. Push & publish

```bash
git add .
git commit -m "Add event photos and slides"
git push
```

### 6. Enable GitHub Pages

1. Go to **Settings → Pages**
2. Set **Source** to **GitHub Actions**
3. Your site will be live at `https://<your-user>.github.io/EventGallery/`

---

## 📁 Project Structure

```
EventGallery/
├── .github/workflows/deploy.yml        # CI: thumbnails → manifest → deploy
├── css/style.css                       # All styles (dark theme, masonry, lightbox)
├── js/app.js                           # Gallery logic, lightbox, navigation
├── photos/                             # ← Your event photos here
│   └── thumbnails/                     # (auto-generated at build time)
├── slides/                             # ← Your slide decks here
│   └── thumbnails/                     # Auto-generated or manually provided
├── scripts/
│   ├── generate_thumbnails.py          # Resize photos + render PDF first pages
│   └── generate_manifest.py            # Scan folders → manifest.json
├── config.json                         # Event configuration
├── index.html                          # Main page
├── LICENSE
└── README.md
```

---

## 🔧 How the Build Works

On every push to `main`, the GitHub Actions workflow:

1. **Installs** ImageMagick, Ghostscript, and Pillow on the runner
2. **Generates thumbnails** — resizes photos to 600px and renders PDF first pages
3. **Generates `manifest.json`** — scans `photos/` and `slides/`, links thumbnails
4. **Deploys** the entire folder to GitHub Pages

The grid loads lightweight thumbnails; the lightbox shows the full-resolution originals.

---

## 🧪 Local Development

```bash
# Generate thumbnails (requires Python + Pillow)
pip install Pillow
python scripts/generate_thumbnails.py

# Generate the manifest
python scripts/generate_manifest.py

# Serve locally
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

---

## 📄 License

[MIT](LICENSE)
