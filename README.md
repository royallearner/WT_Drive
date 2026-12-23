<div align="center">
  <h1>📚 WT Drive</h1>
  <h3>Interactive Web Technologies Learning Platform</h3>
  
  <p>
    <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
    <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
    <br/>
    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white" alt="Bootstrap" />
    <br/>
    <img src="https://img.shields.io/badge/Deployed_on-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white" alt="Render" />
  </p>
</div>

<br/>

> **Welcome to WT Drive**, an interactive learning portal specifically developed to help students learn the **Web Technologies** subject. 

This platform centralizes educational resources, providing both a dynamic code execution sandbox for hands-on learning and a repository of cloud materials.

---

## 🎥 Quick Demo
> *A quick visual walkthrough of the platform's core features: Learning Track and Cloud Resources.*

### Home Page
![Home Page](readme_files/home.png)

### Learning Page
![Learn Page](readme_files/learn.png)

### Learning Page With Interactive SandBoxes
![Learn Page](readme_files/interactivelearn.png)

### Cloud Resources
![Resources Page](readme_files/resources.png)

---

## 🛠️ Tech Stack & Key Technologies

### Frontend
*   **HTML5 & Vanilla CSS3**: For semantic structure and custom glassmorphic aesthetics.
*   **Vanilla JavaScript (ES6+)**: Handles dynamic DOM manipulation and asynchronous API fetching (`app.js`) without heavy frameworks.
*   **Bootstrap 5**: Used for rapid, responsive grid layouts.

### Backend
*   **Node.js & Express.js**: Powers the backend API routing (`/api/units`, `/api/run-code`) and serves the static frontend assets.
*   **SQLite (`better-sqlite3`)**: A serverless SQL database used to store the hierarchical curriculum structure (Units > Topics > Questions).

### Deployment
*   **Render Blueprint (`render.yaml`)**: Automated Configuration as Code (IaC) for seamless cloud deployment.

---

## 🏗️ Architecture & Flowcharts

### 1. Curriculum Data Delivery
```mermaid
graph TD;
    A[Client Browser] -->|Requests /api/all| B(Express Server);
    B -->|Queries| C[(SQLite learning.db)];
    C -->|Returns Rows| B;
    B -->|Parses to JSON| A;
    A -->|Vanilla JS Renders UI| D[Interactive Accordions];
```

### 2. Code Sandbox Execution Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    User->>Frontend: Types Code & Clicks 'Run'
    Frontend->>Backend: POST /api/run-code { code, lang }
    alt is HTML/CSS
        Backend-->>Frontend: Returns Raw Code
        Frontend->>Frontend: Injects into Sandboxed Iframe
    else is JavaScript
        Backend->>Backend: Executes in Isolated 'new Function()'
        Backend-->>Frontend: { output, error }
    else is PHP
        Backend->>Backend: Regex Translation to JS -> Executes
        Backend-->>Frontend: { output, error }
    end
    Frontend-->>User: Displays Output in UI
```

---

## ⚙️ How It Works (Key Concepts)

1. **Modular Architecture**: The codebase separates concerns across `src/routes`, `src/controllers`, and `src/config` to keep the logic scalable and production-ready.
2. **In-Browser Execution Engine**: The platform features a custom lightweight sandbox. It evaluates user-submitted JavaScript by securely intercepting `console.log` streams, and elegantly handles HTML/CSS by injecting it into an auto-resizing `iframe`.
3. **Database Initialization**: The SQLite database is dynamically populated on the first boot using a raw `seed_data.json` file.
4. **Static & Dynamic Hybrid**: While the HTML shells (`index.html`, `resources.html`) are served statically, the Learn page relies on asynchronous `fetch()` calls to populate a dynamic curriculum tree.

---

## 🤝 Contributing

If you want to contribute to this project or develop new features, please read our [Contributing Guide](CONTRIBUTING.md), **clone the repository**, and raise a **Pull Request**!

When submitting a Pull Request, please make sure to include your details and a clear description of the changes you've made directly in the request. All contributions are highly appreciated!

---

## 📄 License

The source code of this project is licensed under the [MIT License](LICENSE).

> **Note:** Third-party study materials, handwritten notes, and external Google Drive resources linked on the Cloud Resources page are **not** covered by the MIT License and are shared solely for **educational and non-commercial purposes**. For removal or IP requests, please contact `royalalearner@gmail.com`.

<br/>
<div align="center">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg?style=for-the-badge" alt="PRs Welcome" />
  <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="MIT License" />
  <img src="https://img.shields.io/badge/Open%20Source-%E2%9D%A4-red.svg?style=for-the-badge" alt="Open Source Love" />
  <br>
  <img src="https://img.shields.io/badge/Made%20by-RGUKTians-8A2BE2?style=for-the-badge" alt="Made by RGUKTians" /> 
  <br>
</div>
