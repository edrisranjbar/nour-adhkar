# Nour Adhkar

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## English pages

The English homepage at `/en` is prerendered with the Vue landing component. Its route and static
head share `src/english-home.js`. The content generator creates the English app, about, reading guide
and collection pages. English navigation is LTR while Arabic recitations retain their RTL direction.
Use locale `en` and the same translation group as the original article to enable reciprocal hreflang.
Run `node scripts/verify-built-seo.mjs` after a production build with release history available.
Run `node --test scripts/__tests__/refresh-articles.test.mjs` to check incremental publication.
