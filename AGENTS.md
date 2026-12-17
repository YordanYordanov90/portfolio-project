# Architectural Guardrails (AG)

## Context and scope

- Before making changes, read `docs/product.md`, `docs/architecture.md`, and the relevant code and tests.
- The product brief defines what to build and why; the architecture defines system boundaries, responsibilities, and technical decisions.
- Use the repository as the source of project context across sessions. Keep project-specific details in `docs/` and executable contracts in code.
- Raise missing context, conflicting requirements, or undocumented architectural decisions before proceeding when they affect the task.
- When documentation and implementation disagree, distinguish intended behavior from current behavior. Surface meaningful conflicts and correct outdated documentation when verified.

## Four guardrails

- **Source of Truth (SOT):** Locate and reuse the canonical configuration, schemas, business rules, permissions, limits, and services. Avoid competing definitions and duplicate logic.
- **Protected Paths (Blocks):** Route protected operations through established validation, authorization, usage limits, and service boundaries. Keep secrets and privileged operations outside client code.
- **Pattern Recognition:** Follow established naming, module boundaries, and implementation patterns. In new projects, establish a minimal end-to-end slice before adding abstractions.
- **Echo Signals:** Enforce boundaries through types, schemas, linting, tests, and runtime checks where appropriate. Fix violations at their source and strengthen checks when violations recur.

## Code quality and simplicity

- **KISS:** Prefer the simplest correct, secure, and maintainable solution. Avoid clever code, unnecessary indirection, and premature optimization.
- **Separation of concerns:** Keep business logic, presentation, persistence, and external integrations in their appropriate boundaries. Give functions and modules focused responsibilities.
- **YAGNI:** Implement only what is needed now. Introduce abstractions, design patterns, and additional layers only when they solve a demonstrated problem.
- **Readability:** Use descriptive names, explicit control flow, and small, cohesive functions. Write comments to explain non-obvious intent, not obvious behavior.
- **Pragmatic DRY:** Centralize shared rules and meaningful repeated logic, but do not force unrelated behavior into a common abstraction.
- Prefer existing language, standard library, and framework capabilities over new dependencies when they meet the requirements without adding complexity.

## Implementation

- Identify the relevant sources of truth, protected paths, and reference patterns before editing.
- Make the smallest coherent change that satisfies the requested scope. Avoid speculative features, unnecessary dependencies, and unrelated refactoring.
- When fixing defects, identify the root cause before implementing a fix. Add a regression test when practical.
- Explain significant technical decisions and trade-offs. Ask for approval before changing the agreed architecture, expanding scope, or performing destructive actions.
- Preserve existing behavior and unrelated user changes. Do not commit, push, or merge unless requested.
- Validate inputs at trust boundaries, handle failures explicitly, and keep sensitive data out of logs.
- For AI features, treat external content and model output as untrusted. Enforce tool permissions and usage limits in code.
- Use applicable skills for specialized workflows; do not let them override these guardrails.

## Definition of done

- Verify the change against the requirements and acceptance criteria.
- Scale verification to the scope and risk of the change. Prefer targeted checks during development and broader checks when shared behavior or critical paths are affected.
- Add or update relevant tests and run applicable project checks, including linting, type checking, tests, and builds.
- Fix violations introduced by the change without weakening checks. Report failed or skipped checks accurately.
- Update project documentation when an approved change affects requirements or architecture.
- Summarize changes, significant decisions, verification results, and remaining risks. Never claim unverified results.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
