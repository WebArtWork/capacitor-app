# Capacitor plugins demo

One Angular app that tries every Web Art Work Capacitor plugin on Android, iOS, the web and Electron.
The plugins live in [WebArtWork/capacitor-plugins](https://github.com/WebArtWork/capacitor-plugins)
and [WebArtWork/capacitor-msauth](https://github.com/WebArtWork/capacitor-msauth).

| Page      | Plugin                    | What it shows                                                                                                                                               |
| --------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SQLite    | `@wawjs/capacitor-sqlite` | Notes that survive a restart, and a self-check (migrations, BLOBs, big integers, batches, transactions, encryption) with the same results on every platform |
| Microsoft | `@wawjs/capacitor-msauth` | Sign-in and sign-out with an app registration you type in                                                                                                   |

## Requirements

Node 24, npm. Android: Android Studio with JDK 21 or newer. iOS (once added): a Mac with Xcode. Electron runs on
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
| Electron | `npm run sync`, then `npm run electron`                                       |

The iOS platform is not added yet; it will be added on the Mac mini (`npm install @capacitor/ios`,
`npx cap add ios`). Run `npx cap add ios` and `npx cap sync ios` on a Mac: the Capacitor CLI links the
plugins into `ios/App/CapApp-SPM` with symlinks, which Windows does not create without extra rights.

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
- **Microsoft sign-in on the web and in Electron.** Register `<origin>/redirect.html` as a
  single-page application redirect URI. `public/redirect.html` is the blank page the popup lands on.

## Checks

```bash
npm test        # Vitest unit tests
npm run build   # production web build
```

## License

MIT, see [LICENSE](LICENSE).
