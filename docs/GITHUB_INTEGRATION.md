# GitHub integration

The planned mobile authentication route is GitHub OAuth Device Flow. It avoids embedding a private OAuth client secret in the APK. Device Flow must be enabled in the OAuth App settings. The app needs only the public client ID, configured as public app configuration; this value is not a secret.

Request the least privilege needed. Read-only public repository browsing can work without authentication. Remote commits and file writes must be reviewed and confirmed by the user. Never delete repositories or branches automatically.

Current state: not implemented. A GitHub OAuth App registration, Device Flow enablement and client ID are external requirements before login can be tested.
