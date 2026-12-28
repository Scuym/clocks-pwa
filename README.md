# Horloges

A personal animated clock for the iPhone, installed as a web app (PWA). Inspired by [Clocks](https://www.clocks.app/).

```
npm install
npm run dev      # http://localhost:5173
npm test
npm run build    # static site in dist/
```

## Where things are

- `src/backgrounds/`: one shader per file. To add one, copy a file and list it in `index.ts`.
- `src/layouts/`: the clock faces. To add one, put its id in `ids.ts` and its component in `index.tsx`. Sizes use `--u` (1% of a landscape card's width), so a face works from thumbnail to full screen.
- `src/lib/renderer.ts`: one hidden WebGL canvas draws every background, because iOS limits how many a page may have.
- `src/lib/store.ts`: clocks and settings, saved in `localStorage`.
- `src/lib/timer.ts`: the Pomodoro, as pure functions. `timerStore.ts` saves and runs it; `completed` counts finished work sessions.
- `src/screens/`: gallery, editor, full screen, settings.

## On the iPhone

It needs iOS 18.4 or later to keep the screen on, and an HTTPS address for that and for offline use.
Open the address in Safari, then Share > Add to Home Screen. Turn off rotation lock to use it in landscape.

Weather comes from [Open-Meteo](https://open-meteo.com/), only once a city is chosen in the settings.

## Publishing

Every push to `main` runs the tests, builds the app and publishes it on GitHub Pages: https://scuym.github.io/clocks-pwa/
