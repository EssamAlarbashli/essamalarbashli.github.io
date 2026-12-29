# Essam Alarbashli: portfolio

The source of [essamalarbashli.github.io](https://essamalarbashli.github.io/): a pool seen from above, where everything that floats opens a project. Built with Next.js, React, TypeScript and three.js.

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
- The address, page titles and the facts search engines read are in `site/lib/seo.ts`.
- All text is in `site/content.ts`. The WhatsApp number (`person.whatsapp`), the price (`offer.price`) and the client quote (`quote`) are empty until they are real, and the page hides each one while it is.
- `/business/` and `/business/ar/` are the pages for business owners. `site/public/sample/metal-shop/` is Derbouz, a sample shop and not a client. It is the built copy of a separate project, so change it there and copy the new build here.
- `/links/` is the small page for the Instagram bio: one plain HTML file in `site/public/links/`. Its links and text are not read from `site/content.ts`.
- `NEXT_PUBLIC_DRAFT=1 npm run dev` marks what is still missing.
- The pool is in `site/lib/pool/`: `pool.ts` runs the water and the floating, `shaders.ts` draws the water, `toys.ts` builds the objects, and `layout.ts` decides where they go.
- Each project page is a component in `site/components/rooms.tsx`, made of the pieces in `parts.tsx`.

## Credits

- The idea of a pool as a portfolio comes from [kiabai.me](https://kiabai.me/). The code, the objects and the content here are my own.
- Content rises into view with `AnimatedContent` from [React Bits](https://reactbits.dev/), under the license in `site/components/react-bits/`.

My earlier portfolios are kept on the [`previous-version`](https://github.com/EssamAlarbashli/essamalarbashli.github.io/tree/previous-version) and [`old-portfolio`](https://github.com/EssamAlarbashli/essamalarbashli.github.io/tree/old-portfolio) branches.
