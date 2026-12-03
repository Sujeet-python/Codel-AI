# Local database

SQLite persists conversations, messages, projects and files across app restarts. Provider credentials are stored separately in SecureStore.

The schema should be versioned. Migrations should add message status, model/provider metadata, usage records, task runs, project summaries and file snapshots. Multi-file project changes should use transactions. Foreign-key enforcement should be enabled for each connection.
