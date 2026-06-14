# AI English Chatroom Project Roadmap

## 1. Current Completed Features

- Cute, colorful, responsive web homepage for Chinese primary school students.
- No-login two-user room system.
- Room creation with short room code.
- Room joining by room code.
- User role assignment:
  - First user becomes User A.
  - Second user becomes User B.
  - Extra users are rejected in the MVP.
- Chinese input area for manual testing.
- Browser speech recognition for Chinese speech input when supported by the browser.
- Mock Chinese-to-English translation function on the local server.
- English translation output area.
- English voice playback with browser speech synthesis.
- Room transcript showing Chinese input and English mock translation.
- Local Node.js server serving the frontend and handling WebSocket room messages.
- No OpenAI API dependency in the current mock MVP.
- No API key required.

## 2. Current Project Structure

```text
AI-English-Chatroom/
  assets/
  src/
    app.js
    styles.css
  .env.example
  .gitignore
  index.html
  package.json
  PROJECT_ROADMAP.md
  README.md
  server.js
```

- `index.html` - Main browser UI for the mock voice chatroom.
- `src/styles.css` - Responsive visual styling.
- `src/app.js` - Frontend room, speech recognition, send-message, and speech playback logic.
- `server.js` - Local Node.js HTTP and WebSocket server with in-memory rooms and mock translation.
- `package.json` - Project metadata and start/check scripts.
- `.env.example` - Optional local port configuration.
- `.gitignore` - Ignores local environment and dependency files.
- `README.md` - Current run instructions and MVP notes.
- `PROJECT_ROADMAP.md` - Future continuation roadmap.

## 3. What Has Been Verified

- JavaScript syntax check passed for `server.js`.
- JavaScript syntax check passed for `src/app.js`.
- Local HTTP server returned status `200`.
- Two WebSocket clients successfully connected to the local server.
- User A created a room.
- User B joined the room.
- User A sent Chinese text: `你好`.
- Server returned mock English translation: `Hello!`.
- The server was started successfully at `http://localhost:3000`.

## 4. What Is Not Implemented Yet

- Real OpenAI translation.
- Real streaming speech-to-speech translation.
- Server-side speech-to-text.
- Server-side text-to-speech.
- Real audio streaming between browser and server.
- Persistent rooms.
- User accounts.
- Classroom or teacher management.
- Student progress tracking.
- Lesson content system.
- Safety moderation.
- Parent or teacher dashboard.
- WeChat Mini Program version.
- Production deployment.
- Payment system.
- Analytics.
- Database.
- Load testing.
- Mobile app packaging.

## 5. Next Development Milestones

1. Stabilize the mock MVP.
   - Improve room state display.
   - Add leave-room behavior.
   - Add reconnect handling.
   - Add better browser compatibility messages.

2. Replace mock translation with real AI translation.
   - Add server-side OpenAI API integration.
   - Keep API keys private on the backend.
   - Add clear error handling for API failures.

3. Add real voice pipeline.
   - Decide between browser speech recognition or server-side speech-to-text.
   - Add streaming or near-real-time speech input.
   - Add reliable English voice output.

4. Add classroom MVP features.
   - Teacher-created rooms.
   - Student display names.
   - Simple conversation history.
   - Practice prompts for primary school levels.

5. Add safety and learning controls.
   - Age-appropriate response constraints.
   - Bad-word filtering.
   - Teacher-controlled topics.
   - Simple correction feedback.

6. Prepare for deployment.
   - Add production server setup.
   - Add database.
   - Add environment management.
   - Add monitoring and logs.

## 6. MVP Definition

The MVP is a no-login, two-user browser room where Chinese primary school students can test the core learning loop:

1. User A joins a room.
2. User B joins the same room.
3. One user speaks or types Chinese.
4. The app converts speech to Chinese text when browser support is available.
5. The server creates a mock English translation.
6. The other user sees and hears the English sentence.
7. The second user replies in Chinese.
8. The first user sees and hears the English translation.

The current MVP proves the room flow, role assignment, message relay, mock translation, transcript, and browser speech playback before adding real AI services.

## 7. Future WeChat Mini Program Version

The WeChat Mini Program version should target Chinese students, parents, and teachers who prefer learning inside WeChat.

Planned features:

- WeChat Mini Program frontend.
- WeChat login or anonymous trial mode.
- Room creation and joining inside WeChat.
- Push-to-talk Chinese speech input.
- English translation output.
- English voice playback.
- Teacher or parent invitation links.
- Practice cards for primary school vocabulary and sentence patterns.
- Simple progress records.
- Parent-friendly reports.

Technical considerations:

- Backend API must be production-ready.
- Voice upload and streaming behavior must follow WeChat Mini Program platform limits.
- OpenAI or other AI calls must stay on the backend.
- Data storage should support students, rooms, transcripts, and learning records.
- Content and moderation must be suitable for children.

## 8. Future Commercial Version

The commercial version should become a structured English practice platform for Chinese primary school learners.

Possible product features:

- Student accounts.
- Parent accounts.
- Teacher accounts.
- Classroom management.
- Scheduled speaking practice rooms.
- AI conversation partners.
- Two-student peer practice rooms.
- Curriculum-aligned lesson packs.
- Vocabulary and sentence-pattern drills.
- Pronunciation scoring.
- Translation quality feedback.
- Mistake correction.
- Learning progress reports.
- Teacher dashboards.
- Parent dashboards.
- Homework assignment flow.
- Badges and child-friendly rewards.
- Safe-topic controls.
- Content moderation.

Possible business features:

- Free trial.
- Monthly subscription.
- School or class licenses.
- Teacher seat management.
- Usage limits by plan.
- Payment integration.
- Admin dashboard.
- Customer support workflow.
- Analytics for engagement and learning outcomes.

Production requirements:

- Secure authentication.
- Database-backed rooms and users.
- Reliable AI service integration.
- Scalable real-time infrastructure.
- Logging and monitoring.
- Privacy controls for children.
- Data retention policy.
- Abuse prevention.
- Backup and recovery.
- Deployment pipeline.
