# Codel AI

Mobile-first, local-first BYOK AI coding and design assistant.

## Early development

This repository was empty at initialization. Source implementation is underway but has not yet been built or tested on an Android device. See docs/IMPLEMENTATION_STATUS.md.

## Setup

Install a compatible Node.js version and Android Studio. Run npm install, npx expo install --fix, then npx expo start. For a native Android development build, run npx expo prebuild and npx expo run:android.

An APK build requires your own EAS account and signing configuration. Provider charges and limits are controlled by each provider. Keys are stored locally using SecureStore and requests go directly to the selected provider.

## Limitations

The initial website builder targets static HTML/CSS. Node/Next.js builds are not run on-device. GitHub OAuth and repository synchronization are not implemented. No APK has been generated or verified.

MIT License. See LICENSE.
