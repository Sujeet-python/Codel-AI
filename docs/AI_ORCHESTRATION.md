# AI orchestration

## Request pipeline
1. Classify the user request deterministically.
2. Resolve explicit provider/model selection and required capabilities.
3. Build bounded context from recent messages and active project metadata.
4. Select a built-in playbook.
5. Request a narrow response or structured file action.
6. Parse and validate model output with app-defined schemas.
7. Apply safe file changes only inside the active project.
8. Run available validators; do not claim execution if no runtime exists.
9. Allow a bounded correction pass for detected validation failures.
10. Persist results, usage and task status.

## Safety boundary
The model never chooses arbitrary filesystem paths, native commands or unrestricted device operations. Model content is untrusted. Project paths are normalized through a shared validator. Destructive edits require user review. No arbitrary shell execution is provided in the mobile application.

## Built-in playbooks
Local prompt guidance covers static-site generation, code explanation, debugging, responsive design, accessibility, security and code review. Task classification selects the playbook without exposing skill names to users.

## Current limitation
The existing generator performs a single structured static-site request. It is not yet a general multi-tool agent loop and has no execution sandbox. These capabilities are not marked complete.
