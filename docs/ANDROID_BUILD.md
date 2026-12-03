# Android build pipeline

The GitHub Actions Android workflow is intended to produce an installable debug APK through Expo prebuild and Gradle assembleDebug. Expo SDK 58 targets Android compile SDK 37; the workflow installs platform 37 and build tools 37.0.0 and uses JDK 17.

Expected output: android/app/build/outputs/apk/debug/app-debug.apk. The workflow verifies that the file exists and is non-empty before uploading it as an artifact. No production signing key is stored in this repository.

The local runtime used for this work has no Android SDK/adb and cannot reach GitHub using shell DNS. CI and physical-device status therefore remain unverified until a workflow run is observed.
