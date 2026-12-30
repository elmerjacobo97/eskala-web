---
name: blog-post
description: Write a blog article (ES + EN) for this portfolio from a topic, in Elmer's voice and run through humanizer. Use when the user asks to "write a post", "create an article", or passes a topic, a Notion page from the TikTok content calendar, or a repo to turn into an article.
---

# blog-post

Creates `content/blog/es/<slug>.mdx` and `content/blog/en/<slug>.mdx`, and adds the article's drawing to `src/features/blog/data/post-scenes.ts`. Does not commit.

## Input

- **Topic** (required): one sentence.
- Optional: Notion URL, repo/reference URL, keyword, angle, notes.

If a real fact is missing and the sources don't provide it, ask ONE short question. Never invent numbers, commands, results, or experiences.

## Sources

1. **Notion** (TikTok content calendar): `notion-fetch`. The page holds the topic, keyword, and slide texts. Use them as the outline, not the final content: the article is the deep version of the carousel. Check every detail against the real project.
2. **Elmer's own project**: read its repo/README (`gh repo view`, `gh api`) and `src/features/portfolio/data/projects.ts` before writing. Only `category: "project"` entries can be named; see "Company work privacy".
3. **Libraries or tools**: confirm syntax and versions with Context7 (`find-docs` skill).

## Frontmatter

Validated by zod in `src/features/blog/services/posts.ts`:

```yaml
---
title: ...
description: >-
  1-2 sentences, concrete, no empty promises.
date: 'YYYY-MM-DD'      # Notion row Fecha if from a calendar row (post + TikTok same day); else today
category: <from the table>
tags:                   # 3-6, do not repeat the category
  - ...
---
```

- `slug` = file name, kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), **identical in es and en**. Check it does not exist yet.
- Do not set `draft` unless the user asks.
- Do not add `tiktok:` (not in the schema yet).
- Do not set `cover`: articles open with their text, and the social image is generated from the title. Set `cover` + `coverAlt` only when the user gives a real image.
- When editing a published article, keep `date` and set `updated: 'YYYY-MM-DD'`.

## Categories (use only these)

| es | en |
|---|---|
| IA y Agentes | AI & Agents |
| Next.js y Arquitectura | Next.js & Architecture |
| React y Tooling | React & Tooling |
| Mobile | Mobile |
| Backend y DevOps | Backend & DevOps |
| Producto | Product |

If the topic fits none, ask before creating another.

## Voice and structure

Read 2 existing posts before writing (`deploy-google-cloud-claude-code-agent.mdx`, `feature-based-architecture-nextjs.mdx`).

- First person, natural and direct. Open with the real problem or situation, not a definition.
- No `# H1` (the title comes from frontmatter). `##` sections, short paragraphs, 700-1200 words.
- Fenced code blocks with a language; only code that works or comes from the real source.
- Inline links to docs or repos. `<Callout type="info" title="...">` only when it adds something.
- End with what is useful: what to do now, or the repo link when the project is Elmer's own (never company work). No summary, no sign-off line, and **no contact CTA or `#contact` link** (e.g. "Escríbeme", "Cuéntame el caso", "Write to me") — the blog article layout already renders the "¿Hablamos de tu proyecto?" / "Let's talk about your project?" CTA card below every post.

## Company work privacy (check before writing and before finishing)

Projects in `projects.ts` with `category: "experience"` belong to an employer or client. Today: Tarjetly, TlalocApp, Pluviora, Sismol, IBC Admin Platform, and everything under ABEHA, T-Store/T-Shop.

- **Never name them** in a post, code sample, diagram, folder tree, or example, and never name the employer. Use generic wording ("un SaaS B2B con suscripciones", "una app de monitoreo"), and only when it adds real value.
- **Never share their internals**: user counts, customer data, revenue, scale, infrastructure, migrations, or anything that identifies the product by its details. If the idea only works by describing the company system, ask Elmer first or pick another angle.
- **No pointers into the site**: never write "puedes verlo en la sección de proyectos" / "see it in the projects section" (there is no single section, and it ties the post to the company work).
- **Allowed by name**: personal and open-source projects (`category: "project"`: Eskala Sweep, Forge, Eskala Spec, Architecture Skills, DriftWatch, Eskala Cash, Eskala Book).
- Phrases like "en mis proyectos" or "las APIs que construyo" are fine when generic. If unsure whether a fact comes from company work, ask ONE short question.
- Before step 6, run `grep -rniE "tarjetly|tlalo|pluviora|sismol|ibc|abeha|t-store|t-shop|sección de proyectos|projects section" content/blog` and fix any new hit. Also apply this to LinkedIn/TikTok captions drafted from the post.

## Drawing (required)

Every article has one pixel drawing in `src/features/blog/data/post-scenes.ts`, keyed by `slug`. It shows in the blog index and in "Sigue leyendo", **not inside the article**, so never repeat it or add another image at the top of the MDX. Without an entry the index falls back to a generic page.

- 24 rows of exactly 24 characters, in the format of `PixelScene`: `.` empty, `c` outline, `d` fill, `b` muted detail, `a` faint, `o` accent.
- One recognizable object from the topic, understood without reading the title: an iceberg for hidden costs, a padlock for permissions. No abstract shapes, no text, no logos.
- Accent on one element only. Leave about 2 empty pixels around the object.
- Read 2 or 3 existing drawings first and match their weight; do not repeat an object already used.

## Diagrams (rare)

The default is **no diagram**: the before/after code and the prose carry the article. Add one only when the post is about a path with several steps or actors that the code cannot show (webhook retries, RLS checks). If the code already shows it, as in `cuando-no-usar-useeffect.mdx`, leave it out.

- **Always a fenced ` ```mermaid title="..." ` block**, one per article at most, in both `es` and `en`. It renders as a static SVG through `mermaid-diagram.tsx`. Never build a one-off or interactive graphic component.
- **Reference:** the before/after `flowchart TD` in `content/blog/es/postgres-indice-no-usado.mdx`.
- **Colors:** subgraph ids `bad` and `good` get the red and green frames; nodes take `:::info`, `:::warn`, `:::danger` or `:::ok`. No other styling, no emojis or checkmarks.
- **Order:** the layout places the smaller group first, so keep `bad` smaller than `good` to get it on the left. Do not link both groups to a shared node: the lines cross the group titles.
- **Text:** short labels (about 30 characters), and subgraph titles shorter than their widest node so they fit the header.

## Steps

0. Gate: write the article only if at least two are true: someone would search it in 6 months, it needs more than 6 slides to explain well, it works as proof for clients. Otherwise say so and stop. Rows with goal "Clientes" use the contact CTA, not a blog link.
1. Gather sources; decide slug, category, tags.
2. Write the ES version.
3. Run the prose through the **humanizer** skill (leave frontmatter and code untouched).
4. Translate to EN: same order, same code blocks, natural (not literal) English. Run humanizer on it too.
5. Add the article's drawing (see "Drawing"). Check that it has 24 rows of 24 characters: a row of another length draws wrong without any error.
6. Run `pnpm lint && pnpm exec tsc --noEmit && pnpm build` and check that `/es/blog/<slug>` and `/en/blog/<slug>` appear in the build output. Do not start `pnpm dev`; if the user already has it on `localhost:3000`, look at the drawing in `/es/blog`, in dark and light. If the frontmatter fails the schema, the post silently disappears.
7. If the topic came from a Notion calendar row, update that row's captions: TikTok and Instagram get "Guía completa con ejemplos en eskala.dev (sección Blog) 🔗" (Instagram: "en el link de mi bio"), Facebook gets `https://eskala.dev/es/blog/<slug>`. Add a "Antes de publicar: despliega el artículo" note at the top of the row.
8. Report in 3 lines: files created (with what the drawing shows), category, which fact Elmer should double-check (and confirm the privacy grep came back clean).
