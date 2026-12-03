# Content accessors

The **only** way pages and components read content. Each accessor is an async,
cached (`"use cache"` + `cacheLife` + `cacheTag`) function.

- **Now (Phases 0–7):** reads the validated local files in `src/content`.
- **Phase 8:** swap the function bodies for GROQ queries against Sanity. Keep
  the signatures and cache tags the same; Sanity's publish webhook then calls
  `revalidateTag(<tag>)` and nothing else in the app changes.

Cache tags: `site`, `impact-stats`, `programme`, `campaign`, `campaign:<slug>`,
`post`, `event`, `person`, `testimonial`, `partner`, `gallery`, `job`, `legal`.
