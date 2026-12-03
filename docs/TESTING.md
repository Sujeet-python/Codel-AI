# Testing

Unit tests use Jest with the Expo preset. Provider HTTP tests use isolated mocked fetch responses and do not require personal API keys. Core tests cover SSE parsing, abort handling, path safety, task classification, generated file validation, database repositories and ZIP export.

The Android Actions workflow runs package compatibility checks, TypeScript, lint, tests, Expo diagnostics, native prebuild and Gradle debug APK packaging. A CI artifact is not equivalent to a physical-device launch test.
