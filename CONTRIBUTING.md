# Contributing to WT Drive

Thank you for your interest in contributing to **WT Drive** — an interactive Web Technologies learning platform built for students. Every bug fix, curriculum improvement, resource link, or feature enhancement helps fellow learners.

---

## 1. Prerequisites

Based on the project configuration (`package.json` and `render.yaml`):

- **Node.js** `20` (configured via `NODE_VERSION` in `render.yaml`)
- **npm** (used to install dependencies: `express`, `cors`, `better-sqlite3`)
- **Git**

---

## 2. Local Setup

1. **Fork and clone** the repository:
   ```bash
   git clone https://github.com/royallearner/WT_Drive.git
   cd WT_Drive
   ```
   *(Replace the URL with your fork's URL if submitting from a fork.)*

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   Both `npm start` and `npm run dev` run `node src/server.js`. By default, the app listens on `process.env.PORT || 3000`:
   - Home: `http://localhost:3000/`
   - Learning Track: `http://localhost:3000/learn`
   - Cloud Resources: `http://localhost:3000/resources`

---

## 3. Project Structure

```text
WT_Drive/
├── data/
│   └── learning.db                 # SQLite database (units, topics, questions)
├── public/
│   ├── css/style.css               # Shared custom styles
│   ├── js/app.js                   # Vanilla JS SPA logic & code playground client
│   ├── index.html                  # Landing page
│   ├── learn.html                  # Interactive Learning Track shell
│   └── resources.html              # Cloud Resources page & client-side search filter
├── readme_files/                   # Screenshots used in README.md
├── src/
│   ├── config/database.js          # SQLite connection, schema init & seeding logic
│   ├── controllers/apiController.js# API handlers & /api/run-code execution logic
│   ├── routes/api.js               # REST API routes (/api/*)
│   ├── routes/pages.js             # Page routes (/learn, /resources, fallback *)
│   └── server.js                   # Express app setup & startup
├── .gitignore
├── package.json
├── render.yaml                     # Render deployment configuration
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## 4. What You Can Contribute

### Frontend (`public/`)
- UI and styling updates in `public/css/style.css` and page templates (`index.html`, `learn.html`, `resources.html`).
- Interactive learning UX and sandbox rendering improvements in `public/js/app.js`.
- New or updated study material links in `public/resources.html` (ensure links follow the educational-use policy below).

### Backend (`src/`)
- API routes in `src/routes/api.js` and handlers in `src/controllers/apiController.js`.
  - Existing endpoints:
    - `GET /api/units`
    - `GET /api/units/:id/topics`
    - `GET /api/topics/:id/questions`
    - `GET /api/all`
    - `POST /api/run-code` (body: `{ code, lang }`)
- Page routing in `src/routes/pages.js`.
- Database schema and initialization in `src/config/database.js`.

### Database Content (`data/learning.db`)
The SQLite database uses three tables with foreign keys enabled:
- `units` (`id`, `name`, `sort_order`)
- `topics` (`id`, `unit_id`, `name`, `sort_order`)
- `questions` (`id`, `topic_id`, `question`, `answer`, `code_example`, `code_lang`)

> **Note:** On startup, `src/config/database.js` checks if `units` already has rows. If the database is empty, it looks for `data/seed_data.json` (which is not currently included in the repository) to seed it. Keep `data/learning.db` consistent if you modify curriculum records.

---

## 5. Contribution Workflow

1. **Create a branch** for your change:
   ```bash
   git checkout -b feature/your-feature-name
   ```
   *(Or `fix/your-bug-fix` for fixes.)*

2. **Make your changes** cleanly, keeping the existing separation of concerns:
   - Keep frontend assets in `public/`.
   - Keep Express routes in `src/routes/`, handlers in `src/controllers/`, and database logic in `src/config/`.
   - Use parameterized SQL queries (`db.prepare(...).all(...)` / `.run(...)`) as in `src/controllers/apiController.js` and `src/config/database.js`.
   - Keep dynamic HTML safely escaped where appropriate (e.g., `escapeHtml()` in `public/js/app.js`).

3. **Verify locally:**
   > This repository does not currently include an automated test script in `package.json`. Please verify your changes manually after running `npm start`:
   - Check `/`, `/learn`, and `/resources` load without console or server errors.
   - If you changed API routes or `app.js`, test unit switching, topic selection, question accordions, and the HTML/CSS, JavaScript, and PHP playgrounds.
   - If you changed `public/resources.html`, test the `#searchInput` filter and confirm the footer disclaimer remains intact.

4. **Commit your changes** with a clear message:
   ```bash
   git add <files>
   git commit -m "Brief description of your change"
   ```

5. **Push and open a Pull Request:**
   - Push your branch to your fork/remote.
   - Open a Pull Request on GitHub describing:
     - **Your details** (as requested in `README.md`).
     - **What changed** and **why**.
     - **How you tested it** (and screenshots for UI changes).

---

## 6. Legal & Educational Content Guidelines

- All code contributions to WT Drive are licensed under the [MIT License](LICENSE).
- Do **not** commit `node_modules/` (already ignored in `.gitignore`).
- For study materials or external links added to `public/resources.html`:
  - Only share content in good faith for **educational and non-commercial learning purposes**.
  - Respect all intellectual property rights. Do not submit paid, pirated, or unauthorized commercial material.
  - Retain the educational disclaimer footer across `public/index.html`, `public/learn.html`, and `public/resources.html`.
- For IP concerns or takedown requests, contact **royalalearner@gmail.com**.
