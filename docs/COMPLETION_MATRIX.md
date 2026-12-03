# Completion matrix

Statuses are evidence-based. UI controls and source files alone do not mean a feature is verified complete.

| Area | Status | Evidence / remaining work |
|---|---|---|
| Expo SDK configuration | IMPLEMENTED BUT UNTESTED | Manifest aligned with SDK 58 docs; install/prebuild pending CI |
| Navigation and themes | PARTIALLY IMPLEMENTED | Four tabs exist; theme persistence and UI test pending |
| SQLite persistence | PARTIALLY IMPLEMENTED | Basic CRUD exists; migrations, snapshots and integrity tests pending |
| Secure API key storage | PARTIALLY IMPLEMENTED | SecureStore exists; key validation and edge-case tests pending |
| OpenAI adapter | PARTIALLY IMPLEMENTED | Non-streaming request exists; stream/model/tool/image support pending |
| Anthropic adapter | PARTIALLY IMPLEMENTED | Non-streaming Messages request exists; stream/tool/image support pending |
| Gemini adapter | PARTIALLY IMPLEMENTED | Non-streaming request exists; stream/tool/image support pending |
| OpenRouter adapter | PARTIALLY IMPLEMENTED | Compatible non-streaming request exists; stream/capabilities pending |
| Model manager | NOT IMPLEMENTED | Manual model ID exists; model discovery and task routing pending |
| Chat streaming/cancellation | NOT IMPLEMENTED | Normalized streaming and stop control pending |
| Usage and cost records | NOT IMPLEMENTED | Must store provider-reported usage only |
| AI orchestration | PARTIALLY IMPLEMENTED | Basic build-vs-ask branch; general task classifier and validated actions pending |
| Website builder | PARTIALLY IMPLEMENTED | Structured static generation exists; correction and validation pending |
| Project file operations | PARTIALLY IMPLEMENTED | Basic edit/save; nested folders, rename/delete and snapshots pending |
| ZIP export | IMPLEMENTED BUT UNTESTED | Source exists; archive and Android tests pending |
| Static preview | PARTIALLY IMPLEMENTED | WebView exists; navigation sandbox and runtime verification pending |
| GitHub OAuth | BLOCKED BY EXTERNAL REQUIREMENT | Requires a registered OAuth App client ID with Device Flow enabled |
| GitHub repository operations | NOT IMPLEMENTED | Device flow, read/import and reviewed push pending |
| Attachments | NOT IMPLEMENTED | Picker dependencies are added; provider payload flow pending |
| Automated tests | PARTIALLY IMPLEMENTED | Test harness and unit tests being added; CI result pending |
| Android APK | BLOCKED BY EXTERNAL REQUIREMENT | No local SDK/adb; Actions workflow added, result pending |
| Production security review | NOT IMPLEMENTED | Full audit and device verification pending |
