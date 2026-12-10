# studio

The Sanity Studio for breadhopelife.org (project `tsc50jyq`, dataset `production`).
The website lives in [`../page`](../page) and reads this content with GROQ.

```sh
bun install
bun run dev       # Studio at http://localhost:3333
bun run typegen   # after changing a schema or a query: writes ../page/src/sanity/types.ts
bun run deploy    # publish the hosted Studio
```

Layout follows the portfolio Studio: `schemaTypes/documents`, `schemaTypes/objects`,
shared values in `schemaTypes/constants.ts`, and the sidebar in `structure.ts`.
