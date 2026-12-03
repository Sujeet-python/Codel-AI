# Codel AI automatic skills library

## How selection works

Codel AI uses a local, typed skill registry and deterministic task routing. The selected model does not have to know that a repository skill exists: the app detects the task and injects the relevant locally bundled playbooks into the system context.

For a website request, the app loads the website brief, UI/UX design, design system, frontend engineering, responsive layout, accessibility, web quality, performance, SEO, visual critique and verification playbooks. Debugging selects root-cause debugging, regression testing, code review and verification. GitHub tasks select safe synchronization and security review. Domain-specific prompts add Supabase/Postgres, Cloudflare Workers, Azure SDK or provider API guidance.

The library is selective by design. Loading thousands of skill files for every prompt increases context noise and can combine conflicting instructions. Codel AI loads only a task-specific pack. Users can globally disable automatic skills in Settings.

## Source and attribution policy

The repositories below were supplied by the product owner. The app keeps their repository links and licence notes in `src/features/skills/catalog.ts`. Locally bundled prompts are concise, independently written summaries; the upstream skill files, data sets, binaries and command-line tools are not automatically copied or executed.

- MIT/Apache source repositories are credited beside the corresponding playbooks.
- The sickn33 catalogue explicitly contains imported skills with their own licences; its top-level MIT licence does not grant rights to every imported skill. It is used as a discovery reference only.
- Repositories without a detected licence (Vercel, Anthropic and OpenAI) remain reference-only.
- Trail of Bits is CC-BY-SA-4.0 and remains reference-only in this bundle.
- Stitch and npx-skill-install need external server/desktop tooling. Codel AI does not pretend those tools are connected or execute npx scripts inside the mobile app.
- The Gemini skill source is a reference; model IDs and API details must be checked against official current documentation, not copied from a catalogue.

## Registered source repositories

| Source | Repository | Licence/status | Usage |
|---|---|---|---|
| VoltAgent Awesome Agent Skills | https://github.com/VoltAgent/awesome-agent-skills | MIT | Discovery catalogue |
| Agentic Awesome Skills | https://github.com/sickn33/agentic-awesome-skills | Mixed per imported skill | Discovery catalogue |
| Agent Skill Index | https://github.com/heilcheng/awesome-agent-skills | MIT | Discovery catalogue |
| UI/UX Pro Max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT | Bundled summary |
| Impeccable | https://github.com/pbakaus/impeccable | Apache-2.0 | Bundled summary |
| Jakub Krehel Skills | https://github.com/jakubkrehel/skills | MIT | Bundled summary |
| Stitch Skills | https://github.com/google-labs-code/stitch-skills | Apache-2.0 | Reference only; Stitch MCP is not connected |
| Vercel Agent Skills | https://github.com/vercel-labs/agent-skills | No licence detected | Reference only |
| Web Quality Skills | https://github.com/addyosmani/web-quality-skills | MIT | Bundled summary |
| Addy Osmani Agent Skills | https://github.com/addyosmani/agent-skills | MIT | Bundled summary |
| Superpowers | https://github.com/obra/superpowers | MIT | Bundled summary |
| Anthropic Skills | https://github.com/anthropics/skills | No licence detected | Reference only |
| Gemini Skills | https://github.com/google-gemini/gemini-skills | Apache-2.0 | Reference only |
| Supabase Agent Skills | https://github.com/supabase/agent-skills | MIT | Bundled summary |
| Cloudflare Skills | https://github.com/cloudflare/skills | Apache-2.0 | Bundled summary |
| Microsoft Skills | https://github.com/microsoft/skills | MIT | Reference only; per-skill selection still required |
| Trail of Bits Skills | https://github.com/trailofbits/skills | CC-BY-SA-4.0 | Reference only |
| OpenAI Skills | https://github.com/openai/skills | No licence detected | Reference only |
| npx-skill-install | https://github.com/OpenGHz/npx-skill-install | MIT | Tool reference only; never executed by Codel AI |

## Trust boundaries

Skill instructions are ordinary prompt guidance. They are not permissions. The application continues to enforce safe project-relative file paths, file size caps, restricted file operations, model output validation, explicit confirmation for destructive changes and truthful reporting of unavailable tools. Skill content cannot enable arbitrary shell execution, remote deployment, credential access or hidden data upload.
