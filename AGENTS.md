<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Master Workflow

Read [WORKFLOW.md](./WORKFLOW.md) before starting any implementation phase. It defines the official HAKASA Group development rules, Cloudflare architecture (`Workers + D1 + Drizzle + R2`), database schema blueprint, security standards, phased roadmap (Fase 0–5), and token-saving discipline.

For visual redesign work (**Fase 6A–6D**), also read [REDESIGN_WORKFLOW.md](./REDESIGN_WORKFLOW.md) — it defines the Emerald/Amber design system, *zero gimmick* policy, image asset plan, and sub-phase execution steps without breaking any D1/CMS/RBAC/Invoice features.

For content, client marquee, E-Commerce catalog, pricing cleanup, and B2B quotation form work (**Fase 7A–7E**), also read [CONTENT_UPGRADE_WORKFLOW.md](./CONTENT_UPGRADE_WORKFLOW.md).


<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
