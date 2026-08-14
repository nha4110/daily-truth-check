# Media Literacy Quest

Here is the complete, refined, and detailed blueprint for a Web-based Daily MIL Trivia & Fact-Checking Platform built using modern web standards.📁 📁 1. Project Directory & File ArchitecturePlaintextmil-news-quest/
├── automation-backend/                 # Node.js Script (Runs on local PC or free GitHub Action)
│   ├── node_modules/
│   ├── src/
│   │   ├── services/
│   │   │   ├── newsFetcher.js         # Fetches public RSS news feeds
│   │   │   ├── geminiService.js       # Calls Google Gemini API for fact-checking & quiz creation
│   │   │   └── firebaseAdmin.js       # Connects to Firebase Firestore
│   │   ├── prompts/
│   │   │   └── quizPrompt.js          # Strict JSON system prompt instructions for Gemini
│   │   └── index.js                   # Main execution script
│   ├── .env                           # GEMINI_API_KEY, FIREBASE_CONFIG credentials
│   ├── serviceAccountKey.json         # Firebase Admin SDK private key
│   └── package.json
│
└── web-frontend/                       # Single-Page Web Application (HTML5, Tailwind CSS, JS)
    ├── public/
    │   ├── favicon.ico
    │   └── assets/
    │       ├── logo.svg
    │       └── streak-fire.png
    ├── src/
    │   ├── js/
    │   │   ├── firebaseConfig.js      # Initializes Firebase Client SDK
    │   │   ├── app.js                 # App State Management & DOM Router (Home vs. Quiz vs. Results)
    │   │   ├── quizEngine.js          # Question rendering, timer, option selection, score calculation
    │   │   └── streakManager.js       # Handles localStorage tracking for daily streak loops
    │   └── css/
    │       └── styles.css             # Tailwind CSS output / custom animations
    └── index.html                     # Single-Page Application (SPA) container
🛠️ 2. Detailed Technical Stack & API IntegrationsA. Core TechnologiesFrontend: Standard HTML5, JavaScript (ES6+ Vanilla/Modules), and Tailwind CSS (via CDN or Build CLI). No heavy frameworks like React are required, keeping load times instantaneous and avoiding deployment complexity.Backend Pipeline: Node.js (v18+) for scraping and AI orchestration.B. API & Database ProtocolsGoogle Gemini API (@google/genai): Evaluates news context for clickbait, emotional bias, or unverified claims, then structures it into structured JSON questions.Open RSS Feeds / News API: Google News RSS or public RSS streams from major news organizations (100% free, no API keys required for RSS parsing).Firebase Firestore (Cloud Database): Stores daily generated quizzes.Local Web Storage (localStorage API): Tracks the user's progress, streak count, and completed quiz history directly in their browser without requiring a login account.🖥️ 3. Full Web UI & Screen SpecificationsSince this is a Single Page Application (SPA) contained in index.html, screens transition smoothly using JavaScript DOM rendering (hiding/showing container sections #home-view, #quiz-view, #result-view). +---------------------------------------------------------+
 |  [Logo] MIL Quest             [🔥 5 Day Streak] [Share] |
 +---------------------------------------------------------+
 |                                                         |
 |  📰 TODAY'S MEDIA LITERACY CHALLENGE                     |
 |  "Spotting AI Deepfakes in Viral Election News"         |
 |                                                         |
 |  [  🚀 START TODAY'S QUEST (3 Taps)  ]                  |
 |                                                         |
 +---------------------------------------------------------+
 |  📜 Past Quests Archive                                  |
 |  • Aug 12: Clickbait Headline Fixes           [Review]  |
 |  • Aug 11: Identifying Unverified Sources     [Review]  |
 +---------------------------------------------------------+
1. Navigation Bar (Global Header)Brand Identity: Logo and title "MIL Quest".Gamification Badge: Real-time display of the current Streak Counter (e.g., 🔥 7 Days). Reads directly from the browser's localStorage.Theme Toggle: Light/Dark mode switcher.2. Home Screen View (#home-view)Hero Section: Dynamic card displaying today's featured media topic (e.g., "Today's Challenge: Deconstructing AI-Generated Headlines").Call to Action (Tap 1): Large, prominent "Start Daily Challenge" button.Streak Counter Info: Brief indicator showing if today's quest has been completed.Archive Section: List of previous days' quizzes so users can revisit past lessons and source links.3. Quiz Screen View (#quiz-view)Progress Header: Visual step bar (e.g., "Question 2 of 3").Context Card: Presents the news headline, short excerpt, or viral social post snippet.4 Answer Choice Buttons (Tap 2):Options designed to test critical thinking (e.g., identifying sensationalism, checking source credibility, or finding missing context).Submit Action: Selection instantly Locks in the choice.4. Interactive Results & Verification View (#result-view)Visual Feedback (Tap 3):Correct Answer: Highlighted green with a victory animation.Incorrect Answer: Highlighted red, while pointing out the correct answer.AI Analysis Box: Displays the detailed breakdown generated by Gemini explaining why the headline was misleading or what media literacy rule was applied.Transparent Source Verification Box:Features direct hyperlinks (<a target="_blank">) to the original news articles used to generate the quiz.Teaches users the foundational MIL principle: Always verify information at its original source.Action Buttons: "Next Question" or "Complete Today's Quest" (which updates the user's streak in localStorage).📑 4. Detailed File-by-File Functional SpecificationsBackend Scriptsautomation-backend/src/services/newsFetcher.jsUses rss-parser to extract top news items from Google News RSS or public RSS feeds.Filters out articles that are too short, stripping away raw HTML tags to isolate plain headline and snippet text.Outputs an array of objects containing title, snippet, source, and link.automation-backend/src/services/geminiService.jsTakes the news array from newsFetcher.js and formats a structured prompt.Enforces strict JSON Mode output using Gemini's configuration.Sends the prompt to the Gemini API to analyze news items for sensationalism, logical fallacies, or unverified claims.Parses and validates the returned JSON before forwarding it to Firestore.automation-backend/src/prompts/quizPrompt.jsContains the strict system instruction provided to Gemini:"You are an expert Media and Information Literacy educator. Analyze the provided news articles. Create a 3-question quiz evaluating media bias, clickbait, or unverified sources. You must respond ONLY with a valid JSON array containing objects with keys: question, options (array of 4 strings), correctIndex (0 to 3), explanation (string), and sourceUrls (array of original source URLs)."automation-backend/src/services/firebaseAdmin.jsInitializes the firebase-admin SDK using credentials from serviceAccountKey.json.Contains a function uploadDailyQuiz(quizData) that writes today's quiz payload into Firestore under the document ID matching the current date (YYYY-MM-DD).automation-backend/src/index.jsThe master execution entry point.Executes the sequence: Fetch News $\rightarrow$ Analyze with Gemini $\rightarrow$ Upload to Firestore.Can be run locally via node src/index.js or scheduled to run automatically using a free GitHub Action cron job.Frontend Scriptsweb-frontend/src/js/firebaseConfig.jsInitializes the Firebase Client SDK using free-tier Firestore web credentials.Exposes a function fetchQuizByDate(dateString) to pull today's document from Firestore.web-frontend/src/js/quizEngine.jsManages the active state of the current quiz session (currentQuestionIndex, userAnswers, score).Renders the question, options, feedback styles, and citation links into the DOM dynamically.web-frontend/src/js/streakManager.jsChecks localStorage on page load to retrieve lastCompletedDate and currentStreak.Calculates if the user maintained their streak (e.g., completed yesterday and completing today) or if the streak reset.Updates and saves the new streak value when today's quiz is finished.web-frontend/src/js/app.jsHandles SPA view switching by toggling CSS classes (hidden vs active) on #home-view, #quiz-view, and #result-view.Attaches event listeners to buttons (#start-btn, #option-btns, #next-btn).Loads today's quiz on initial page load and coordinates data flow between quizEngine and streakManager.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://daily-truth-check.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3bc65150-d3b4-4694-9215-f1af5c76d510).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
