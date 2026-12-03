# Engineering rules

- React Native + Expo mobile app; not a web frontend.
- TypeScript strict mode and Expo Router.
- Provider-specific HTTP logic stays in src/features/ai.
- API keys only in Expo SecureStore. Never log or export secrets.
- SQLite stores chats, projects, and files.
- Treat model output as untrusted data. Validate paths and size limits.
- Never execute model-generated code as native code or shell commands.
- Confirm destructive actions.
- Do not claim untested features work.
- Update docs/IMPLEMENTATION_STATUS.md when implementation status changes.
