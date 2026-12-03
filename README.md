<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/assets/logo-inverted.svg">
  <source media="(prefers-color-scheme: light)" srcset="public/assets/logo.svg">
  <img src="public/assets/logo-inverted.svg" alt="AcePapers" width="320">
</picture>

### 📚 Every past paper, at your fingertips.

Free past papers, mark schemes and revision resources for **IGCSE**, **O Level**, **A Level** and **GCSE**, all in one place.

<p>
  <a href="https://acepapers.pages.dev/"><img src="https://img.shields.io/badge/🌐_Live_site-acepapers.pages.dev-34322d?style=for-the-badge" alt="Live site"></a>
  <a href="https://ko-fi.com/luc1d23"><img src="https://img.shields.io/badge/☕_Support-Ko--fi-ff5e5b?style=for-the-badge&logo=kofi&logoColor=white" alt="Support on Ko-fi"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/papers-13%2C800%2B-e8a33d?style=flat-square" alt="13,800+ papers">
  <img src="https://img.shields.io/badge/subjects-66-6c9a8b?style=flat-square" alt="66 subjects">
  <img src="https://img.shields.io/badge/TanStack_Start-React_19-ff4154?style=flat-square&logo=react&logoColor=white" alt="TanStack Start">
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Cloudflare-Pages-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Pages">
</p>

<a href="https://acepapers.pages.dev/"><b>Open AcePapers</b></a> •
<a href="#-features"><b>Features</b></a> •
<a href="#-screenshots"><b>Screenshots</b></a> •
<a href="#-getting-started"><b>Getting started</b></a> •
<a href="#-support"><b>Support</b></a>

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="public/assets/homepage.png" alt="AcePapers homepage">
      <br><sub>🏠 <b>Homepage</b>: search every subject and paper from one bar</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/assets/subjectpick.png" alt="Choosing a subject">
      <br><sub>🧭 <b>Pick a subject</b>: every syllabus with its code and paper count</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/assets/paperpick.png" alt="Choosing a paper">
      <br><sub>🗂️ <b>Pick a paper</b>: every session, year and variant, with QP &amp; MS side by side</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/assets/startsolving.png" alt="Solving a paper in the viewer">
      <br><sub>✍️ <b>Start solving</b>: open the paper right in your browser</sub>
    </td>
  </tr>
</table>

## ✨ Features

| | |
| --- | --- |
| 📄 **13,800+ past papers** | Question papers, mark schemes and inserts across 66 subjects |
| 🔗 **Paired documents** | Every question paper links straight to its mark scheme and insert |
| 📅 **Browse by session** | Feb/Mar, May/Jun and Oct/Nov, grouped by paper and variant |
| 👀 **In-browser viewer** | Read PDFs on the site, or download them in one click |
| 🔖 **Bookmarks** | Save papers locally in your browser, with no account needed |
| 🧩 **Topicals** | Practice organised by subject and topic |
| 🌗 **Light & dark mode** | Warm editorial design that works on desktop and mobile |
| 🔎 **SEO-ready** | Server-rendered pages, canonical links, structured data and XML sitemaps |

## 🎓 Exam boards & qualifications

<table>
  <tr>
    <td align="center" width="50%">
      <picture><source media="(prefers-color-scheme: dark)" srcset="public/assets/cambridge-inverted.png"><source media="(prefers-color-scheme: light)" srcset="public/assets/cambridge.png"><img src="public/assets/cambridge-inverted.png" alt="Cambridge" height="90"></picture><br>
      <b>Cambridge International</b><br>
      <sub>🌍 IGCSE (25 subjects) • 📘 O Level (12) • 🎓 A Level (15)</sub>
    </td>
    <td align="center" width="50%">
      <picture><source media="(prefers-color-scheme: dark)" srcset="public/assets/aqa-inverted.png"><source media="(prefers-color-scheme: light)" srcset="public/assets/aqa.png"><img src="public/assets/aqa-inverted.png" alt="AQA" height="90"></picture><br>
      <b>AQA</b><br>
      <sub>🇬🇧 GCSE (14 subjects)</sub>
    </td>
  </tr>
</table>

## 🛠️ Tech stack

| Area | Tools |
| --- | --- |
| ⚛️ Framework | [TanStack Start](https://tanstack.com/start) (React 19, file-based routing, SSR) |
| 🎨 Styling | Tailwind CSS v4, Radix UI primitives, lucide icons |
| 📦 Build | Vite, Nitro |
| ☁️ Hosting | Cloudflare Pages / Workers |

## 🗂️ Project structure

```
src/
  routes/            # Pages and server routes (papers, viewer, topicals, bookmarks, sitemaps)
  components/        # Shared UI and the design system
  data/
    catalog/         # Generated past-paper catalog (JSON, one file per subject)
    catalog.ts       # Typed access to the catalog
    sitemap.ts       # Sitemap helpers
scripts/
  build-catalog.mjs  # Regenerates src/data/catalog
public/              # Static assets
```

## 🚀 Getting started

> [!NOTE]
> You need **Node.js 22** or newer.

```sh
git clone https://github.com/1uc1d23/acepapers.git
cd acepapers
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:8080
```

### 🔐 Environment variables

| Variable | Scope | Purpose |
| --- | --- | --- |
| `FILE_SOURCE` | 🔒 Server only | Origin that PDF files are proxied from. Never give it a `VITE_` prefix. |
| `VITE_SITE_URL` | 🌐 Public | Canonical site origin used for SEO links, for example `https://acepapers.pages.dev` |

In production, set these as environment variables or secrets in Cloudflare.

### 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | ▶️ Starts the dev server |
| `npm run build` | 🏗️ Builds for production |
| `npm run preview` | 👀 Previews the production build |
| `npm run catalog` | 🔄 Rebuilds the past-paper catalog (needs `FILE_SOURCE`) |
| `npm run lint` | 🧹 Lints the code |
| `npm run format` | 💅 Formats the code with Prettier |

## 💖 Support

AcePapers is free and always will be. If it helped you revise, you can help keep it running:

<a href="https://ko-fi.com/luc1d23"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi"></a>

## ⚖️ Disclaimer

AcePapers is an independent study resource. It is not affiliated with or endorsed by Cambridge International Education or AQA. All past papers and mark schemes remain the copyright of their respective exam boards.

<div align="center">
  <br>
  <img src="public/assets/icon.png" alt="AcePapers icon" width="56">
  <br>
  <sub>Made with ❤️ for students everywhere. Good luck in your exams! 🍀</sub>
</div>
