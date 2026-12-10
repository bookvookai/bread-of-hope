# Content accessors

The **only** way pages and components read content. Each accessor is an async,
cached (`"use cache"` + `cacheLife` + `cacheTag`) function.

- Every accessor reads Sanity through `src/sanity/data` (one generic loader,
  `generic.ts`; campaigns keep a typed GROQ query in `src/sanity/queries`)
  and checks the result with the zod schemas in `src/content/schema.ts`.
  Sanity is the only source: there are no local copies. A page whose
  document is missing or invalid fails the build (and logs why); one bad
  item in a list is skipped and logged.
- Signatures and cache tags are unchanged. `<SanityLive />` and the publish
  webhook (`/api/sanity/webhook`) expire them; nothing else in the app changes.

Cache tags: `site`, `impact-stats`, `programme`, `campaign`, `campaign:<slug>`,
`post`, `event`, `person`, `testimonial`, `partner`, `gallery`, `job`, `legal`,
`page`, `page:<name>` (`page:donation` for the donation pages).
