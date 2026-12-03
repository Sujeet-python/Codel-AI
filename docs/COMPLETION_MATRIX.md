# Completion matrix

Statuses are evidence-based. UI controls and source files alone do not mean a feature is verified complete.

| Area | Status | Evidence / remaining work |
|---|---|---|
| Expo SDK configuration | IMPLEMENTED BUT UNTESTED | Manifest aligned with SDK 58 compatibility output; CI prebuild/build result pending |
| Navigation and themes | PARTIALLY IMPLEMENTED | Four tabs exist; persistence and UI test pending |
| SQLite persistence | PARTIALLY IMPLEMENTED | CRUD, migration groundwork, usage and snapshots are present; integrity tests pending |
| Secure API key storage | PARTIALLY IMPLEMENTED | SecureStore adapter exists; key validation and edge-case tests pending |
| OpenAI adapter | PARTIALLY IMPLEMENTED | Direct request and SSE stream; native tools, image input and live account verification pending |
| Anthropic adapter | PARTIALLY IMPLEMENTED | Messages request and SSE stream; native tools, image input and live account verification pending |
| Gemini adapter | PARTIALLY IMPLEMENTED | GenerateContent and stream parser; multimodal image input and live account verification pending |
| OpenRouter adapter | PARTIALLY IMPLEMENTED | Compatible chat completion and SSE; per-model capability checks pending |
| Model manager | PARTIALLY IMPLEMENTED | Model list discovery and custom IDs exist; task-specific routing and capability tests pending |
| Chat streaming/cancellation | IMPLEMENTED BUT UNTESTED | Incremental SSE stream, abort signal, partial/cancelled status; CI tests pending |
| Usage records | IMPLEMENTED BUT UNTESTED | Provider-reported usage is written to SQLite; cost estimates intentionally omitted |
| AI task orchestration | PARTIALLY IMPLEMENTED | Deterministic classification, bounded website validation/correction; general tool-action loop pending |
| Automatic skills | IMPLEMENTED BUT UNTESTED | 20+ bundled playbooks, 19 source references, task-specific prompt injection and enable/disable setting |
| Website builder | PARTIALLY IMPLEMENTED | Static project generation, output schema/path validation and one correction attempt; runtime visual checks pending |
| Project file operations | PARTIALLY IMPLEMENTED | Create, edit, rename, delete, search, snapshots and restore; folder tree/copy/move and UI tests pending |
| ZIP export | IMPLEMENTED BUT UNTESTED | JSZip export exists; archive integrity and Android test pending |
| Static preview | PARTIALLY IMPLEMENTED | WebView preview with JavaScript disabled and navigation restriction; runtime test pending |
| GitHub OAuth | BLOCKED BY EXTERNAL REQUIREMENT | Device Flow source exists; needs registered OAuth App, Device Flow enabled and public client ID |
| GitHub repository operations | IMPLEMENTED BUT UNTESTED | Repository/branch listing, text import and reviewed non-force commit; OAuth and remote tests pending |
| Attachments | NOT IMPLEMENTED | Picker dependencies exist; file/image transfer and provider capability gating pending |
| Automated tests | PARTIALLY IMPLEMENTED | Real unit tests and Jest harness; CI results pending |
| Android APK | BLOCKED BY EXTERNAL REQUIREMENT | GitHub Actions workflow configured; actual successful build and uploaded APK not yet verified |
| Production security review | NOT IMPLEMENTED | Full audit, provider live tests and device verification pending |
