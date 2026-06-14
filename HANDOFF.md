# AI English Chatroom Handoff

## Architecture

This project is currently a local browser-based MVP for an AI English Chatroom for Chinese primary school students.

Current implementation:

- Frontend: plain HTML, CSS, and JavaScript.
- Backend: local Node.js server using the built-in `http` module.
- Real-time layer: small handwritten WebSocket server in `server.js`.
- Room storage: in-memory `Map`.
- Users: no login required.
- Room size: two users only.
- Roles:
  - First user in a room is User A.
  - Second user in a room is User B.
- Translation: mock server-side Chinese-to-English function.
- Speech input: browser Web Speech API when supported.
- Speech output: browser `speechSynthesis`.
- OpenAI API: not used in the current MVP.

Current flow:

1. User A creates a room.
2. User B joins with the room code.
3. Either user speaks Chinese or types Chinese.
4. Browser speech recognition converts voice to Chinese text when available.
5. Frontend sends Chinese text through WebSocket.
6. Server applies fake translation.
7. Server broadcasts Chinese text and English mock translation to both users.
8. The receiving user hears English speech through browser speech synthesis.

## Files

```text
AI-English-Chatroom/
  assets/
  src/
    app.js
    styles.css
  .env.example
  .gitignore
  HANDOFF.md
  index.html
  package.json
  PROJECT_ROADMAP.md
  README.md
  server.js
```

Important files:

- `index.html` - Main mock voice chatroom UI.
- `src/styles.css` - Cute, colorful, responsive styling.
- `src/app.js` - Browser logic for room create/join, speech recognition, message sending, transcript updates, and English voice playback.
- `server.js` - Local server, static file serving, WebSocket handling, in-memory rooms, role assignment, and mock translation.
- `README.md` - Run instructions and MVP notes.
- `PROJECT_ROADMAP.md` - Longer roadmap for future development.
- `.env.example` - Optional `PORT=3000` configuration only.
- `.gitignore` - Ignores `.env`, `node_modules/`, and npm logs.

## Current Status

The current version is a working mock MVP.

Completed:

- Responsive room homepage.
- Create room.
- Join room by code.
- Assign User A and User B.
- Reject a third user.
- Chinese manual input.
- Browser speech recognition setup for Chinese.
- Mock Chinese-to-English translation.
- English translation output.
- English speech playback.
- Room transcript.
- Local WebSocket relay.
- No OpenAI API dependency.
- No login.
- No database.

Verified:

- `node --check server.js` passed.
- `node --check src/app.js` passed.
- Local HTTP server returned `200`.
- Two WebSocket clients were tested:
  - User A created a room.
  - User B joined.
  - User A sent `你好`.
  - User B received mock translation `Hello!`.

The local server was started at:

```text
http://localhost:3000
```

It may still be running from the previous session.

## Next Task

Recommended next task:

Improve the mock MVP usability before adding real AI.

Suggested scope:

- Add `Leave Room` button.
- Add room reset behavior.
- Improve reconnect handling.
- Show both user slots clearly.
- Show whether the other user is connected.
- Add better microphone support messages.
- Add browser compatibility note in the UI.
- Add a cleaner transcript layout with sent/received states.

After that, the next major task is replacing mock translation with real AI translation on the backend.

## Known Issues

- The WebSocket implementation is handwritten and minimal.
- WebSocket frame parsing assumes complete small JSON frames arrive in one `data` event.
- Server-to-client WebSocket messages support payloads up to 65,535 bytes only.
- Rooms are memory-only and disappear when the server restarts.
- There is no explicit leave-room UI.
- There is no reconnect flow.
- There is no database.
- There is no authentication.
- There is no production deployment setup.
- Speech recognition depends on browser support.
- Browser speech recognition may require Chrome or Edge.
- Browser speech recognition may not work reliably on all devices.
- The app does not stream raw microphone audio to the server.
- Current "voice" pipeline is browser speech recognition plus text relay plus browser speech synthesis.
- Translation is fake and dictionary-based with a generic fallback.
- No OpenAI API is used in the current version.
- No child-safety moderation exists yet.
- No teacher or parent features exist yet.

## Future Goals

Near term:

- Stabilize the mock two-user room.
- Improve UI states and room lifecycle.
- Add more realistic mock translations.
- Add automated browser-level tests if needed.

AI integration:

- Add server-side OpenAI translation.
- Keep API keys on the backend only.
- Add robust error handling for failed AI calls.
- Consider streaming speech-to-speech when ready.
- Add moderation and child-safe prompt constraints.

Education product:

- Add primary-school lesson prompts.
- Add vocabulary and sentence pattern practice.
- Add student-friendly correction feedback.
- Add pronunciation feedback.
- Add teacher-controlled practice topics.

WeChat Mini Program:

- Build a Mini Program frontend.
- Support WeChat-friendly room creation and joining.
- Add push-to-talk Chinese input.
- Keep AI calls on the backend.
- Add parent or teacher invitation flow.

Commercial version:

- Student, parent, and teacher accounts.
- Classroom management.
- Practice history.
- Progress reports.
- Subscription or school-license support.
- Admin dashboard.
- Scalable real-time infrastructure.
- Database-backed users, rooms, transcripts, and learning records.
- Monitoring, logging, privacy controls, and data retention policies.
