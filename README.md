# المبرمج العربي

Arabic technical blog published at [arabic.dev](https://arabic.dev): articles and tutorials on programming, infrastructure, and the developer tools used in daily work.

## Stack

- Astro with MDX content collections
- Tailwind CSS with `@tailwindcss/typography`
- Mermaid diagrams rendered in the browser
- Cloudflare Workers Static Assets via `@astrojs/cloudflare`, configured in `cloudflare.config.ts` and deployed with `cf`
- Biome for formatting and linting
- Sitemap, RSS, Atom feeds, and generated Open Graph cards

## Requirements

- Node.js 26.12 or newer (matching `.github/workflows/ci.yml` and `cf`'s supported Node.js range)
- npm (do not use Bun to load `cloudflare.config.ts`, and do not run `npm run dev` in browser WebContainers such as StackBlitz where `workerd` cannot run)

## Development

```bash
npm ci
npm run dev         # start Astro dev server on the Cloudflare Vite runtime
npm run build       # build static output into .cloudflare/output/v1/
npm run preview     # serve the existing build with Astro on workerd
npm run preview:cf  # build and serve locally with Astro on workerd
```

`npm run dev`, `npm run build`, and `npm run preview` run locally without a Cloudflare account or `cf auth login`.
After pulling updates from `main`, run `npm ci` to keep local dependencies in sync without modifying `package-lock.json`.
Do not add Wrangler config files (`wrangler.jsonc`, `wrangler.toml`, or `wrangler.json`), because `@astrojs/cloudflare` v15 ignores them in favor of `cloudflare.config.ts`.
Do not edit or commit `.cloudflare/` (generated Worker types in `.cloudflare/types/` and build output in `.cloudflare/output/v1/`); both are generated and gitignored.

Articles live in `src/content/posts/<category>/<slug>/index.md` (or `.mdx`), with their images in the same folder. Site pages live in `src/content/pages/`. Shared strings are in `src/constants.ts`.

## Checks

```bash
npm run format:check
npm run lint
npm run check        # astro check
npm run check:all    # lint plus types
npm run validate:content  # article layout and safety rules
npm run new-article -- <category> <slug>  # scaffold an article from the template
```

## Deployment

Cloudflare Workers Builds handles deployments through the connected GitHub repository, with Preview Builds enabled for non-production branches.
Build and deployment commands are configured in the Worker's **Settings > Build** section in Cloudflare: build with `npm run build`, deploy production with `npx cf deploy --prebuilt`, and deploy Preview Builds with `npx cf previews deploy --prebuilt`.
Manual deploys use `npm run deploy` (`npm run check:all && npm run build && cf deploy --prebuilt`) and require `cf` authentication via `npx cf auth login` or `CLOUDFLARE_API_TOKEN` (separate from Wrangler credentials).
`cloudflare.config.ts` targets the `arabic.dev` custom domain and defines native Worker Preview settings.
Keep `worker.name` as a plain string literal inside `worker: { ... }` in `cloudflare.config.ts`, because `.github/workflows/preview-cleanup.yml` extracts it statically rather than executing TypeScript.
Pushed non-production branches of this repository get a Preview at `https://<preview-name>.contribution.arabic.dev`, and Cloudflare posts the link on the pull request.
For pull requests from this repository, `.github/workflows/pr-preview-comment.yml` posts the expected URL without waiting for the Cloudflare build.
The `contribution.arabic.dev` custom domain serves Preview traffic only, and `public/_headers` marks it `noindex`.
If the preview hostname changes in `cloudflare.config.ts`, update `public/_headers` and `.github/workflows/pr-preview-comment.yml` together.
Pull requests from forks do not trigger Cloudflare Workers Builds, so `.github/workflows/ci.yml` uploads static preview assets when a fork pull request build succeeds.
`.github/workflows/fork-pr-preview.yml` runs on `workflow_run` from `main`, waits for maintainer approval on the `fork-preview` GitHub Environment, deploys to `https://pr-<number>.contribution.arabic.dev` with `public/_headers` from `main`, and posts or updates the preview comment.
Workers Builds does not delete Previews, so `.github/workflows/preview-cleanup.yml` runs on `pull_request_target` (`closed`) under a scoped Actions policy and deletes same-repository branch Previews and `pr-<number>` fork Previews when a pull request is merged or closed.
It calls the Cloudflare API with the `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID` repository secrets.
In `astro.config.mjs`, keep `prerenderEnvironment: "node"` (RSS and Atom feed prerendering uses `@astrojs/markdown-satteri`'s native binding) and `session: false` (otherwise `@astrojs/cloudflare` v15 enables KV sessions by default and adds a `SESSION` KV binding that `cf deploy` attempts to auto-provision).

GitHub Actions runs repository checks through `.github/workflows/ci.yml` on pushes and pull requests to `main`, or through a manual run; it does not deploy or create Previews.
IndexNow submission is no longer automatic; `scripts/autoindex.mjs` remains available to run manually with `INDEXNOW_KEY` after building.

## Contributing

Contributors add one article per pull request, in its own folder: `src/content/posts/<category>/<slug>/index.md` (or `index.mdx`) with its images beside it.
The full guide is `src/content/pages/contributions.mdx`, published at `/contributions`, and the starting template is `src/content/posts/template.txt`.
Run `npm run validate:content` before opening a pull request against `main`; CI runs it too.

## License

- Code: MIT, see [LICENSE.md](LICENSE.md).
- Content: articles and their images in `src/content/posts/`, and pages in `src/content/pages/`, are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/), see [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
  Each article's author keeps the copyright and is credited in the article byline.
- Content published before 2026-11-16 was also released under MIT, and that grant still applies to copies obtained under it.
