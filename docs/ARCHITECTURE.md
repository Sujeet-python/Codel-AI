# Architecture

Expo Router screens live in app/. AI provider adapters and task orchestration live in src/features/ai. SQLite persistence lives in src/database. Project export and preview helpers live in src/features. Theme tokens and context live in src/theme.

Screens call feature services, not provider-specific endpoints. Keys are read from SecureStore only when needed. Generated code is treated as data and is never executed as native code.