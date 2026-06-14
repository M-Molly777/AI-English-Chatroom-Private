# AI English Chatroom

A mock real-time voice chatroom MVP for testing a two-user Chinese-to-English learning flow.

This version does not use OpenAI API. Translation is handled by a fake server-side function so the room flow can be tested first.

## Files

- `index.html` - Two-user room UI.
- `src/styles.css` - Cute, colorful, responsive page styling.
- `src/app.js` - Browser room, speech recognition, and English speech playback behavior.
- `server.js` - Local Node.js server with an in-memory room system and mock translation.
- `.env.example` - Optional port configuration.
- `assets/` - Placeholder folder for images, icons, or other media.

## MVP Flow

1. User A creates a room.
2. User B opens the same URL and joins with the room code.
3. Either user clicks `Start Speaking` and speaks Chinese, or types Chinese and clicks `Send Message`.
4. The browser converts speech to Chinese text with the Web Speech API.
5. The server applies a fake Chinese-to-English translation.
6. The other user receives the English text and hears it with browser speech synthesis.

## Run

1. Install Node.js 18 or newer.
2. Open PowerShell in this folder.
3. Start the app:

   ```powershell
   npm.cmd start
   ```

4. Open `http://localhost:3000` in two browser tabs or on two devices on the same network.

No login or API key is required.

## Notes

- Speech recognition support depends on the browser. Chrome or Edge is recommended.
- This MVP uses in-memory rooms only. Rooms disappear when the server restarts.
- The handwritten WebSocket server is intentionally small for MVP testing and supports short JSON messages only.
