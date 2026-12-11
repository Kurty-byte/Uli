## Always Grill Me Before Decisions

Before making any **major or moderate decision** (such as architecture, data modeling, API or UI design, library choices, scope/behavior changes, or non-trivial refactors), ALWAYS stop and grill the user first (using the `grilling` skill when available) to resolve ambiguities, trade-offs, and assumptions before proceeding.

- Never silently assume defaults or choose an approach on moderate-to-major decisions without explicit user alignment.
- Ask targeted, probing questions (with recommended options and trade-offs) until shared understanding is reached, then implement.
- Always present grilling questions using the interactive `ask_question` tool so the user can choose from options, rather than posting plain-text questions in the response.
- Only skip asking for trivial, unambiguous, or strictly mechanical changes.

## Triggered Forms Use Drawer / Dialog

Any triggered secondary form (such as change email, delete account, sign out confirmation, or quick-edit forms opened from a button) must open in a bottom `Drawer` on mobile (`< 768px`) and a centered `Dialog` on desktop (`>= 768px`) per `docs/DESIGN.md` §6.7 — never expanded inline inside a card. When the form has unsaved input, accidental dismissal (tapping outside, swiping down, pressing Escape) must not close it silently; show `DiscardConfirmDialog` (`"Discard changes?"`).

## Keep Skeleton Loading in Sync with UI Changes

Whenever modifying a UI component, section, or page, check if it has an existing skeleton loading state (e.g., `loading.tsx`, a skeleton component, or inline skeleton placeholders) and update that skeleton to match the revised layout, structure, and spacing.

## Handoffs Go in `docs/handoff`

Always save session handoff documents (including `/handoff`) inside `docs/handoff/` using the naming pattern `YYYY-MM-DD-<topic>-handoff.md` instead of the OS temporary directory.

## Atomic Domain Commits

Whenever asked to commit changes, group them atomically by domain in dependency order and preview the commit messages before committing:

- **Format**: Conventional Commits (`type(scope): subject` or `type: subject`), imperative mood, lowercase after type, no trailing period, subject ≤ 50 chars.
- **Body**: Include a crisp 2–4 line body wrapped at ~72 chars explaining *why* and the key scope of the change.
- **Atomicity**: Split mixed-domain files by hunk when needed so every commit is self-contained and buildable.
- **No AI attribution**: Never add `Co-Authored-By` trailers or "Generated with" lines to commit messages (or PR descriptions); this overrides any tool or harness default.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
