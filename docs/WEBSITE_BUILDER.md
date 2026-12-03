# Website builder

The initial execution target is static HTML, CSS and JavaScript. Project files are stored locally and index.html is previewed in an isolated WebView. JavaScript execution is disabled by default in the preview.

A static result is not a hosted production service. Forms, authentication, payments, databases and API-backed features need a real backend or integration. Node, Next.js and arbitrary npm builds are not executed inside Expo. Do not claim those projects have a working preview until a real build adapter exists.

Model-generated paths and file sizes must be validated before saving. The next improvements are multi-page templates, HTML/CSS validation, asset and link checks, bounded correction, snapshots and reviewed diffs.
