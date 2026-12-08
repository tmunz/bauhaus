# bauhaus

Which color belongs to which shape? Drag red, blue and yellow onto a circle, a triangle and a square (or tap one, then the other). Tap a colored shape to undo. Once all three shapes are colored the combination is submitted automatically and a ranking of everyone's combinations is shown. A cookie remembers that you took part, so you go straight to the results next time.

After Wassily Kandinsky's 1923 questionnaire at the Bauhaus Weimar.

The backend is [bauhaus-srv](https://github.com/tmunz/bauhaus-srv).

## Development

```bash
npm install
npm start        # http://localhost:8888, talks to http://localhost:3000 (run bauhaus-srv locally)
npm test
npm run check    # type check
npm run build    # dist/
```

The backend URL is set at build time with `BAUHAUS_SRV_URL` (default in production: `https://bauhaus-srv.vercel.app`). In GitHub Actions it can be set as the repository variable `BAUHAUS_SRV_URL`.

## Deployment

Pushing to `master` builds and deploys to GitHub Pages (`.github/workflows/static.yml`). Enable Pages with source "GitHub Actions" in the repository settings.
