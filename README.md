# Essam Alarbashli: portfolio

The source of [nightraven20x.github.io/essam-portfolio](https://nightraven20x.github.io/essam-portfolio/), built with Next.js, React and TypeScript, with Lenis for smooth scrolling. There is no animation library: one frame loop in `site/lib/scroll.ts` drives every scene.

## Run it

```bash
cd site
npm install
npm run dev            # http://localhost:3000
npm run publish:pages  # builds the site into the repository root, ready to commit
```

## Where things are

- `site/` is the source. Edit here.
- Everything else in the root is the built site that GitHub Pages serves.
- All text is in `site/content.ts`. Set `show: false` on a project there to take it off the site.
- Each scene is one file in `site/components/`, with its scroll timing listed at the top.

My first portfolio, from April 2026, is kept on the [`old-portfolio`](https://github.com/NightRaven20x/essam-portfolio/tree/old-portfolio) branch.
