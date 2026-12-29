# ninggiangboy.com

My personal site: a short introduction and a list of my projects. Live at <https://ninggiangboy.com>.

Plain HTML, CSS and JavaScript, built by a small Node script with no dependencies. There may be something hidden in it.

## Getting started

You need [Node.js](https://nodejs.org) 20.11 or later and [pnpm](https://pnpm.io). There is nothing to install.

```sh
pnpm build
open public/index.html   # macOS; or open the file in any browser
```

## Adding a project

Add an entry to `projects.json`. Projects appear in the order they are listed.

```json
{
  "name": "my-project",
  "url": "https://example.com",
  "description": "What it does, in a sentence or two.",
  "source": "https://github.com/ninggiangboy/my-project",
  "stack": ["React", "TypeScript"]
}
```

`name`, `url` and `description` are required; `source` and `stack` are optional.

## Project layout

| Path | Contents |
|---|---|
| `projects.json` | The list of projects |
| `src/template.html` | Page layout and introduction |
| `src/style.css` | Styles |
| `src/effects.js` | Extras that the page works without |
| `build.mjs` | Builds the site into `public/` |
| `cloudflare.config.ts` | Cloudflare deployment settings |

`public/` is generated on every build, so edit the files above instead.

## Deploying

The site is hosted on Cloudflare as static assets. With the [`cf` CLI](https://developers.cloudflare.com) installed and signed in (`cf auth login`):

```sh
pnpm run deploy
```

Pushing to GitHub does not deploy.
