# Capacitor plugins demo

One Angular app that tries every Web Art Work Capacitor plugin on Android, iOS, the web and Electron.
The plugins live in [WebArtWork/capacitor-plugins](https://github.com/WebArtWork/capacitor-plugins)
and [WebArtWork/capacitor-msauth](https://github.com/WebArtWork/capacitor-msauth).

Live on the web: https://capacitor-app.webart.work (deployed from `master`). Each plugin's npm page links to
its page there.

| Page      | Plugin                         | What it shows                                                                                                                                               |
| --------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SQLite    | `@wawjs/capacitor-sqlite`      | Notes that survive a restart, and a self-check (migrations, BLOBs, big integers, batches, transactions, encryption) with the same results on every platform |
| Maps      | `@wawjs/capacitor-google-maps` | Old-town places with SVG and pin markers, clusters and two places on one spot, with an API key you type in                                                  |
| Chat      | `@wawjs/capacitor-llm`         | Where chats run on this platform, model download, Ollama in Electron, and a streamed chat with a server you set                                             |
| Microsoft | `@wawjs/capacitor-msauth`      | Sign-in and sign-out with an app registration you type in                                                                                                   |

## Requirements

Node 24, npm. Android: Android Studio with JDK 21 or newer. iOS: a Mac with Xcode 26 or later. Electron runs on
Windows, macOS and Linux.

```bash
npm install
```

`npm install` also installs the Electron project in `electron/` (the `postinstall` script).

## Running

| Platform | Command                                                                       |
| -------- | ----------------------------------------------------------------------------- |
| Web      | `npm start`, then open http://localhost:4200                                  |
| Android  | `npm run sync`, then `npm run android` (or open `android/` in Android Studio) |
| iOS      | `npm run sync`, then `npm run ios` (or open `ios/App/App.xcodeproj` in Xcode) |
| Electron | `npm run sync`, then `npm run electron`                                       |

`npm run sync` syncs iOS too, so run it on a Mac: the Capacitor CLI links the plugins into
`ios/App/CapApp-SPM` with symlinks, which Windows does not create without extra rights. On Windows, run
`ng build`, `npx cap sync android` and `npx cap sync @capawesome/capacitor-electron` instead.

To run on an iPhone, pick your team under Signing & Capabilities in Xcode (the project has none set).

## Setup notes for apps that use these plugins

These are the steps this app needed; a real app needs the same.

- **SQLite on the web with the Angular CLI.** Angular bundles web workers only from app code, not
  from packages, and does not copy the `sqlite3.wasm` file. The app creates the worker
  (`src/app/feature/sqlite/sqlite.worker.ts` and `sqlite.setup.ts`, called from `main.ts`), and
  `angular.json` copies `sqlite3.wasm` from `@sqlite.org/sqlite-wasm` next to it.
- **SQLite encryption on Android.** `android/app/build.gradle` adds
  `net.zetetic:sqlcipher-android`. Without it, `encryptionKey` is rejected with
  `ENCRYPTION_UNAVAILABLE`.
- **Microsoft sign-in on Android.** `android/build.gradle` adds Microsoft's Maven feed, which MSAL
  needs for one of its dependencies.
- **SQLite encryption on iOS.** Nothing to add: the plugin always brings SQLCipher through Swift
  Package Manager.
- **Microsoft sign-in on iOS.** `ios/App/App/App.entitlements` adds the keychain group
  `com.microsoft.adalcache` (the Keychain Sharing capability), and `ios/App/App/Info.plist` adds the
  URL scheme `msauth.$(PRODUCT_BUNDLE_IDENTIFIER)` and the query schemes `msauthv2` and `msauthv3`.
  Register `msauth.work.webart.capacitorapp://auth` as an iOS redirect URI in the app registration.
- **Building iOS from the command line on a Mac whose keychain holds a GitHub password.** Pass
  `-packageAuthorizationProvider netrc` to `xcodebuild`, or Swift Package Manager waits for a keychain
  approval before it downloads SQLCipher and MSAL.
- **Google Maps on Android.** The key goes in the manifest: `android/app/build.gradle` reads
  `googleMapsApiKey` from `android/local.properties` (or the `GOOGLE_MAPS_API_KEY` environment variable)
  and `AndroidManifest.xml` uses it, so no key is committed. iOS, the web and Electron take the key typed
  in on the Maps page.
- **Google Maps in Electron.** `electron/capacitor.electron.config.ts` replaces Capawesome's default
  Content Security Policy with one that also allows the Maps JavaScript API hosts.
- **Google Maps keys.** Restrict each key: Android by package name and signing certificate, iOS by
  bundle id, the web by HTTP referrer (`https://capacitor-app.webart.work/*`). Electron serves the app
  from its own scheme, not a web address, so a referrer-restricted web key may be refused there: use a
  separate key for desktop.
- **Language models.** Nothing to set up in the app. Gemini Nano needs a supported Android phone,
  Apple Foundation Models iOS 26, and Electron uses Ollama, which the Chat page can install after you
  agree.
- **Microsoft sign-in on the web and in Electron.** Register `<origin>/redirect.html` as a
  single-page application redirect URI. `public/redirect.html` is the blank page the popup lands on.

## Checks

```bash
npm test        # Vitest unit tests
npm run build   # production web build
```

## License

MIT, see [LICENSE](LICENSE).
