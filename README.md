# ClassSync

A mobile-first college assignment, lab manual, and deadline tracker built for Indian B.Tech CSE (Data Science) classes—designed to eliminate WhatsApp group clutter for students and keep teacher/CR updates under 15 seconds.

## Run Locally

Because ClassSync uses native ES Modules (`React 18` + `htm` + Tailwind CSS), no Node.js build step is required:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173`.

## Architecture & Firestore Swap Guide

- `src/services/storageAdapter.js`: Implements `localStorageAdapter` (tasks, per-student local completion progress, and teacher smart defaults) along with a `createFirestoreAdapter` blueprint.
- `src/services/taskService.js`: Async Promise-based service facade consumed by React components. To migrate from LocalStorage to Firebase Firestore, implement `createFirestoreAdapter` and swap `activeAdapter` in `src/services/taskService.js` with zero UI changes.
- `src/utils/smartParser.js`: Deterministic English + Hinglish NLP parser powering both **Voice-to-Notice** (Web Speech API) and **WhatsApp Message Smart Parser**.
- `src/utils/dateUtils.js`: 1-tap quick date presets (`Tomorrow 10 AM`, `Next Lab`, `This Friday 5 PM`, `Next Monday`) and live 48-hour urgency countdown formatter.
