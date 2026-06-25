# 🌌 AI Cosmos

An interactive 3D galaxy built with Three.js where each star represents a key concept in Artificial Intelligence. Click on any star to get a poetic, encyclopedic description powered by the Anthropic Claude API. Built using vibe coding — developed entirely with [Antigravity](https://deepmind.google/antigravity/), an AI coding assistant by Google DeepMind.

## 🔗 Live Preview

**[senyakir.github.io/ai-cosmos](https://senyakir.github.io/ai-cosmos/)**

## 🛠️ Technologies Used

- **HTML5** — structure and semantics
- **CSS3** — glassmorphism UI, animations, responsive layout
- **JavaScript (ES Modules)** — scene logic and API integration
- **[Three.js r128](https://threejs.org/)** — 3D rendering, OrbitControls, raycasting
- **[Anthropic Claude API](https://docs.anthropic.com/)** — AI-generated concept descriptions
- **GitHub Pages** — static hosting and deployment

## ✨ Features

- 30 interactive 3D star-spheres, each representing a unique AI concept
- Click any star to open a floating glassmorphism card with a Claude-generated description
- Smooth pulse & glow animations on every star
- Hover tooltips with concept names
- Background particle dust field for a deep-space atmosphere
- OrbitControls — drag to rotate, scroll to zoom, auto-rotation when idle
- Fully responsive, works on desktop and mobile (touch support)

## 🚀 Getting Started

No dependencies to install — the project uses vanilla JS with Three.js via CDN.

Since the project uses ES Modules (`import/export`), you need a local server to run it (browsers block modules over `file://`):

```bash
# Using Node.js (npx)
npx serve .

# Or using Python
python -m http.server 3333
```

Then open **[http://localhost:3333](http://localhost:3333)** in your browser.
