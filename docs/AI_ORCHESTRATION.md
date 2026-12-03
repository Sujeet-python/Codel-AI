# AI orchestration

## Request pipeline

1. Classify the user's request with deterministic application rules.
2. Resolve explicit provider/model selection and required capabilities.
3. Select the relevant local skill pack from `src/features/skills/catalog.ts` and `selector.ts`.
4. Build bounded context from recent messages and active project metadata.
5. Inject the selected playbooks as application-owned system guidance.
6. Request a narrow response or structured file action.
7. Parse and validate model output with application schemas.
8. Apply safe file changes only inside the active project.
9. Run available validators; do not claim execution if no runtime exists.
10. Allow a bounded correction pass for detected validation failures.
11. Persist results, usage and task status.

## Automatic skill bundles

A website build selects website brief/information architecture, project planning, UI/UX design, design-system consistency, frontend engineering, responsive layout, accessibility, web quality, performance, SEO, visual critique and evidence-based verification. Website edits use a smaller but related pack. Debugging selects root-cause investigation, regression testing, code review and verification. GitHub requests select safe synchronization, security and review. Domain terms append focused Supabase/Postgres, Cloudflare Workers, Azure SDK or provider-API guidance.

Skill selection is local and deterministic; the model does not need to discover or install skills itself. The library is selective rather than loading thousands of skills into every request. Users can disable automatic skills in Settings.

## Source/licence policy

All 19 owner-supplied repositories are indexed in `SKILL_SOURCES`. Bundled playbooks are concise, independently authored summaries with source attribution. Unlicensed repositories, imported catalogues with mixed licensing, and tools requiring unavailable MCP/CLI dependencies remain reference-only. See [SKILLS_LIBRARY.md](SKILLS_LIBRARY.md).

Skills are prompt guidance, not permissions. They cannot run arbitrary shell commands, bypass path validation, access credentials, deploy remotely or claim unavailable tool execution.

## Safety boundary

The model never chooses arbitrary filesystem paths, native commands or unrestricted device operations. Model content is untrusted. Project paths are normalized through a shared validator. Destructive edits require user review. No arbitrary shell execution is provided in the mobile application.

## Current limitation

The website generator performs one structured static-site request with one bounded correction attempt. The app is not yet a general multi-tool agent loop and has no execution sandbox. Those capabilities are not marked complete.
