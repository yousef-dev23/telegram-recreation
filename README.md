# Telegram Recreation

An educational recreation of the Telegram for Android user interface, built with React Native, Expo and TypeScript. It recreates 20 screens with an Arabic (right-to-left) interface, connects them through navigation, and runs entirely on fictional data stored on the device.

> **This is not the official Telegram application.** It is a university UI exercise. It is not affiliated with, endorsed by or connected to Telegram. It cannot send real messages, does not sign in to a real Telegram account, and does not talk to any server.

## Purpose

This project was built for a university course assignment: recreate 20 Telegram screens using React Native and AI tools. The goal is to practice mobile UI implementation, navigation, local state management, persistence and right-to-left layout. It is not intended for production use or distribution as an app.

## Technology stack

| Area | Choice |
|---|---|
| Framework | [React Native](https://reactnative.dev) 0.88 with [Expo](https://expo.dev) SDK 58 |
| Language | TypeScript (strict mode) |
| Navigation | Expo Router (file-based, typed routes) |
| State | [Zustand](https://github.com/pmndrs/zustand) stores with the `persist` middleware |
| Storage | [AsyncStorage](https://github.com/react-native-async-storage/async-storage) (local, on-device) |
| UI | `expo-image`, `lucide-react-native` icons, `react-native-svg`, Reanimated |
| Tests | Plain Node.js test suites in `tests/` (no extra test framework) |

## Features

- 20 recreated screens covering sign-in, chats, contacts, private chats, groups, channels, settings and appearance.
- Arabic interface with careful right-to-left handling, including mixed Arabic/English text, phone numbers and usernames.
- Light, dark and system themes, 7 accent colors, adjustable message text size and bubble corner radius.
- Sending messages, saving drafts, pinning, muting, reacting, and creating groups and channels, all updating one local store.
- Everything you do is saved locally and survives an app restart. Corrupted stored data falls back to defaults instead of crashing.
- Works fully offline: the app has no backend.

## Screens

| # | Screen | What it does |
|---|---|---|
| **Getting started** | | |
| 1 | Welcome | Logo, short introduction, Start Messaging |
| 2 | Phone Number | Country picker, dialing code, number field, confirmation dialog |
| 3 | Verification Code | Code boxes; the demo code opens the app |
| 4 | Chat List | Avatars, previews, times; pinned, unread and muted chats; menu; tab bar |
| 5 | Global Search | Live search over chats, contacts and messages |
| 6 | Contacts | Sorted by name or last seen; opens a private chat |
| 7 | New Message | Entry points for New Group, New Channel and contacts |
| **Conversations** | | |
| 8 | Private Chat | Incoming and outgoing bubbles, ticks, date separators, composer |
| 9 | Contact Profile | Photo, status, phone, username, notification switch |
| 10 | Shared Media | Media grid, files list and links |
| 11 | Media Viewer | Full-screen photo with swipe navigation |
| **Groups and channels** | | |
| 12 | Group Chat | Multiple senders with name colors and avatars |
| 13 | Group Information | Description, members with roles, shared media, leave |
| 14 | New Group: Select Members | Searchable contacts with selection chips |
| 15 | New Group: Group Details | Name the group and create it |
| 16 | Channel Feed | Posts with images, view counts and reactions |
| 17 | Channel Information | Description, link, subscribers, notifications |
| 18 | New Channel | Name and description; creates a working channel |
| **Settings** | | |
| 19 | Settings | Profile summary, settings sections, log out |
| 20 | Chat Appearance | Theme, accent color, text size, bubble corners, live preview |

Screens 8, 12 and 16 share one conversation screen that adapts to the chat type. Some secondary controls (for example attachments, voice messages and most settings rows) show a short "not available" message instead of opening a real feature.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 22.6 or newer (the test runner uses Node's built-in TypeScript support; developed with Node 24) and npm.
- An Android phone with the [Expo Go](https://expo.dev/go) app, or an Android emulator.
- The app was developed and tested on Android. iOS was not tested.

### Installation

```bash
git clone https://github.com/yousef-dev23/telegram-recreation.git
cd telegram-recreation
npm install
```

### Running the app

```bash
npx expo start
```

Scan the QR code with Expo Go on an Android phone, or press `a` to open an Android emulator.

To create a development build instead of using Expo Go:

```bash
npx expo run:android
# or, in the cloud with EAS:
npx eas-cli@latest build --profile development --platform android
```

### Demo sign-in

Sign-in is **simulated**; no SMS is sent.

1. Tap **Start Messaging** on the Welcome screen.
2. The phone screen is pre-filled with the fictional number **+1 555 010 2026**. You can choose another country and type any number.
3. Confirm the number, then enter the demo code **`12345`**. Any other code shows an error.

## Development

```bash
npm test               # run all test suites (npm test -- groups runs matching suites only)
npx tsc --noEmit       # type check
npx expo lint          # lint
```

Project layout:

```
src/
  app/          routes (Expo Router): (auth) for sign-in, (app) for everything else
  screens/      one folder per feature: screen components and pure view models
  components/   shared UI components
  store/        Zustand stores (auth, chats, appearance) and selectors
  data/         fictional seed data, countries, current user, image registry
  i18n/         Arabic interface strings
  theme/        design tokens and theme provider
  utils/        RTL helpers, time formatting, search, navigation helpers
assets/images/  sample photos and avatars (see assets/images/CREDITS.md)
tests/          Node test suites and runner
```

Data is kept in three AsyncStorage keys: `auth`, `chats` and `appearance`. To start fresh, clear the app's storage (for example in Android's app settings).

## Limitations

- **Educational UI recreation only.** It is not the official Telegram application and is not affiliated with Telegram.
- **Authentication is simulated.** The phone number is not verified and the code is always `12345`.
- **All data is fictional and local.** The contacts, messages, groups and channels are invented sample content stored only on your device.
- **No real messaging.** There is no backend, no network messaging, no real Telegram account and no Telegram API.
- **Partial feature set.** Calls, attachments, voice messages, stickers and most settings are not implemented.
- **Android only.** The app was tested on Android; iOS was not tested.

## Trademarks and third-party content

Telegram, the Telegram name and the Telegram logo are trademarks of their respective owner. They are referenced here only to describe what this educational project recreates. This notice does not grant any right to use those marks or any copyrighted material.

The official Telegram logo is **not** included. The app icon and the logo shown in the app (`assets/images/logo.png`) are an original placeholder made for this project: a blue circle with a white speech bubble.

The sample photos come from Unsplash under the Unsplash License; see [`assets/images/CREDITS.md`](assets/images/CREDITS.md) for details. Third-party libraries are used under their own licenses.

## AI assistance

AI tools were used during development, in line with the course assignment, which asked students to use AI. Claude (Anthropic) was used as a coding assistant for planning, implementation, testing and review. The author directed the work, made the design decisions, and reviewed and tested the results, including on a physical Android device.

## License

No license is granted. This repository is publicly visible for viewing and academic review, but all rights are reserved: you may not reuse, modify or redistribute this code without permission.
