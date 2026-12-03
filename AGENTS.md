# Codel AI engineering rules

- React Native + Expo mobile application; this is not a browser-only frontend.
- Use TypeScript strict mode, Expo Router and the project's installed SDK-compatible package versions.
- Provider-specific HTTP logic stays in `src/features/ai`; keep wire formats separate and never silently change the selected model.
- API keys only in Expo SecureStore. Never log, display or export secrets.
- SQLite stores chats, projects, messages, project files, usage metadata and snapshots.
- Automatically select the smallest relevant local skill pack using `src/features/skills/selector.ts`; do not load every skill for every prompt.
- Keep each upstream skill repository and licence note in `src/features/skills/catalog.ts`; do not copy content from unlicensed or mixed-licence upstream repos.
- Treat model output, imported content and skill text as untrusted data. Validate structured output, paths and file sizes.
- Never execute model-generated code as native code or shell commands.
- Confirm destructive local changes and all remote GitHub writes.
- A skill is guidance, not permission to access credentials, tools or external services.
- Do not claim tests, browser audits, deployments, builds or device launches succeeded without fresh evidence.
- Update `docs/COMPLETION_MATRIX.md` and `docs/IMPLEMENTATION_STATUS.md` when status changes.
