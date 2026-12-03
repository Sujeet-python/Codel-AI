# Codel AI

Mobile-first, local-first BYOK AI coding and design assistant built with Expo, React Native and TypeScript.

## Current scope

- Bring your own OpenAI, Anthropic, Gemini or OpenRouter API key.
- Chat with incremental streaming and stop generation.
- Automatically select task-specific local skill playbooks.
- Generate static HTML/CSS/JavaScript website projects from natural-language requests.
- Edit, save, rename, delete, snapshot and restore project files.
- Preview supported static pages in a restricted WebView and export ZIP archives.
- Connect GitHub through OAuth Device Flow once the owner configures an OAuth App client ID.

## Automatic skills

Codel AI classifies each request and injects only relevant guidance. Website generation loads a combined pack for planning, information architecture, UI/UX, design systems, frontend implementation, responsive layout, accessibility, web quality, performance, SEO, visual critique and verification. Debugging, GitHub, Supabase/Postgres, Cloudflare and Azure requests receive different specialist packs.

The app indexes 19 supplied skill repositories. It bundles concise, independently authored summaries from selected MIT/Apache sources and keeps unlicensed or mixed-licence collections as reference links. It does not download thousands of skill files, execute arbitrary skill scripts or claim unavailable MCP tools are connected. See [docs/SKILLS_LIBRARY.md](docs/SKILLS_LIBRARY.md).

## Setup

Use a compatible Node.js release and Android Studio. Install dependencies with `npm install`, then run `npx expo install --check`, `npm run typecheck`, `npm run lint` and `npm test`. Start Metro with `npm start`.

The Android Actions workflow runs package compatibility checks, TypeScript, lint, tests, Expo diagnostics, native prebuild and a Gradle debug APK build. CI artifact availability is shown in the [Actions tab](https://github.com/Sujeet-python/Codel-AI/actions).

## Current limitations

The initial website builder targets static HTML/CSS/JavaScript. Node/Next.js projects are not executed inside the WebView. Provider tools, image input and document attachments are not fully implemented. GitHub Device Flow needs a registered OAuth App client ID. No production signing key is committed.

Provider charges, rate limits and data retention are controlled by the selected provider. Prompt content sent through chat goes directly to that provider. API keys are stored locally with platform secure storage.

## Project documentation

See [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md), [docs/COMPLETION_MATRIX.md](docs/COMPLETION_MATRIX.md), [docs/AI_ORCHESTRATION.md](docs/AI_ORCHESTRATION.md), and [docs/ANDROID_BUILD.md](docs/ANDROID_BUILD.md).

See [LICENSE](LICENSE).
