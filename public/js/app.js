/**
 * LearnHub - Main Application JavaScript
 * Vanilla JS SPA driving the learning platform UI.
 */
(function () {
    'use strict';

    // State
    let allData = [];
    let activeUnitId = null;
    let activeTopicId = null;

    // DOM refs
    const unitTabs = document.getElementById('unitTabs');
    const topicList = document.getElementById('topicList');
    const sidebarTitle = document.getElementById('sidebarTitle');
    const questionsContainer = document.getElementById('questionsContainer');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');

    // ─── Init ─────────────────────────────────────────────
    async function init() {
        try {
            const res = await fetch('/api/all');
            allData = await res.json();
            renderUnitTabs();
            // Auto-select first unit
            if (allData.length > 0) {
                selectUnit(allData[0].id);
            }
        } catch (err) {
            questionsContainer.innerHTML = '<div class="empty-state"><div class="icon">⚠️</div><p>Failed to load data. Make sure the server is running.</p></div>';
        }
    }

    // ─── Render Unit Tabs ─────────────────────────────────
    function renderUnitTabs() {
        unitTabs.innerHTML = allData.map(u =>
            `<button class="unit-tab" data-id="${u.id}" title="${u.name}">${u.name}</button>`
        ).join('');

        unitTabs.querySelectorAll('.unit-tab').forEach(tab => {
            tab.addEventListener('click', () => selectUnit(Number(tab.dataset.id)));
        });
    }

    // ─── Select Unit ──────────────────────────────────────
    function selectUnit(unitId) {
        activeUnitId = unitId;
        const unit = allData.find(u => u.id === unitId);
        if (!unit) return;

        // Update tab active state
        unitTabs.querySelectorAll('.unit-tab').forEach(t => {
            t.classList.toggle('active', Number(t.dataset.id) === unitId);
        });

        // Render topics in sidebar
        sidebarTitle.textContent = unit.name;
        topicList.innerHTML = unit.topics.map(t =>
            `<a class="topic-item" data-id="${t.id}" data-unit="${unitId}">
        ${t.name}
        <span class="topic-count">${t.questions.length}</span>
      </a>`
        ).join('');

        topicList.querySelectorAll('.topic-item').forEach(item => {
            item.addEventListener('click', () => {
                selectTopic(Number(item.dataset.unit), Number(item.dataset.id));
                sidebar.classList.remove('open');
            });
        });

        // Auto-select first topic
        if (unit.topics.length > 0) {
            selectTopic(unitId, unit.topics[0].id);
        }
    }

    // ─── Select Topic ────────────────────────────────────
    function selectTopic(unitId, topicId) {
        activeTopicId = topicId;
        const unit = allData.find(u => u.id === unitId);
        const topic = unit.topics.find(t => t.id === topicId);
        if (!topic) return;

        // Update sidebar active
        topicList.querySelectorAll('.topic-item').forEach(t => {
            t.classList.toggle('active', Number(t.dataset.id) === topicId);
        });

        // Clear welcome banner
        const banner = document.querySelector('.welcome-banner');
        if (banner) banner.style.display = 'none';

        // Render questions
        renderQuestions(topic.questions, topic.name);
    }

    // ─── Render Questions ────────────────────────────────
    function renderQuestions(questions, topicName) {
        if (!questions || questions.length === 0) {
            questionsContainer.innerHTML = '<div class="empty-state"><div class="icon">📭</div><p>No questions found for this topic.</p></div>';
            return;
        }

        questionsContainer.innerHTML = questions.map((q, i) => `
      <div class="question-card fade-in" style="animation-delay: ${i * 0.05}s">
        <div class="question-header collapsed" onclick="toggleQuestion(this)">
          <span class="q-number">Q${i + 1}</span>
          <h3>${escapeHtml(q.question)}</h3>
          <span class="toggle-icon">▼</span>
        </div>
        <div class="question-body" style="display: none;">
          ${q.answer}
          ${q.code_example ? renderPlayground(q, i) : ''}
        </div>
      </div>
    `).join('');
    }

    // ─── Render Playground ───────────────────────────────
    function renderPlayground(q, index) {
        const id = `pg-${index}`;
        const lang = q.code_lang || 'html';
        const langLabel = lang === 'html' ? 'HTML/CSS' : lang === 'javascript' ? 'JavaScript' : lang.toUpperCase();
        const code = q.code_example.replace(/</g, '&lt;').replace(/>/g, '&gt;');

        return `
      <div class="playground">
        <div class="playground-header">
          <span class="lang-badge">${langLabel}</span>
          <span>Interactive Playground</span>
          <div class="playground-actions">
            <button class="btn-reset" onclick="resetCode('${id}', ${index})">↺ Reset</button>
            <button class="btn-run" onclick="runCode('${id}', '${lang}')">▶ Run</button>
          </div>
        </div>
        <textarea class="code-editor" id="${id}-editor" spellcheck="false">${code}</textarea>
        <div class="output-panel">
          <div class="output-label">Output</div>
          <div id="${id}-output" class="output-content">Click "Run" to see the output...</div>
        </div>
      </div>
    `;
    }

    // ─── Run Code ────────────────────────────────────────
    window.runCode = async function (id, lang) {
        const editor = document.getElementById(`${id}-editor`);
        const outputEl = document.getElementById(`${id}-output`);
        const code = editor.value;

        if (!code.trim()) {
            outputEl.textContent = 'Please enter some code to run.';
            return;
        }

        if (lang === 'html') {
            // Render HTML/CSS in an iframe
            outputEl.innerHTML = '';
            const iframe = document.createElement('iframe');
            iframe.className = 'output-iframe';
            iframe.sandbox = 'allow-scripts allow-same-origin';
            outputEl.appendChild(iframe);
            const doc = iframe.contentDocument || iframe.contentWindow.document;
            doc.open();
            doc.write(code);
            doc.close();
            // Auto-resize iframe
            setTimeout(() => {
                try {
                    const h = doc.body.scrollHeight + 20;
                    iframe.style.height = Math.max(100, Math.min(h, 400)) + 'px';
                } catch (e) { }
            }, 100);
        } else if (lang === 'javascript' || lang === 'php') {
            // Execute code via backend API
            try {
                outputEl.className = 'output-content';
                outputEl.textContent = 'Executing...';
                
                const res = await fetch('/api/run-code', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code, lang })
                });
                const result = await res.json();
                outputEl.className = 'output-content' + (result.error ? ' error' : '');
                outputEl.textContent = result.error ? `Error: ${result.error}` : (result.output || '(no output)');
            } catch (err) {
                outputEl.className = 'output-content error';
                outputEl.textContent = 'Failed to execute code: ' + err.message;
            }
        }
    };

    // ─── Reset Code ──────────────────────────────────────
    window.resetCode = function (id, index) {
        const unit = allData.find(u => u.id === activeUnitId);
        const topic = unit.topics.find(t => t.id === activeTopicId);
        const q = topic.questions[index];
        if (q && q.code_example) {
            document.getElementById(`${id}-editor`).value = q.code_example;
            document.getElementById(`${id}-output`).textContent = 'Click "Run" to see the output...';
            document.getElementById(`${id}-output`).className = 'output-content';
        }
    };

    // ─── Toggle Question ─────────────────────────────────
    window.toggleQuestion = function (header) {
        const body = header.nextElementSibling;
        const isCollapsed = header.classList.toggle('collapsed');
        body.style.display = isCollapsed ? 'none' : 'block';
    };

    // ─── Mobile Menu ─────────────────────────────────────
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar on outside click (mobile)
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && !sidebar.contains(e.target) && e.target !== menuToggle) {
            sidebar.classList.remove('open');
        }
    });

    // ─── Helpers ─────────────────────────────────────────
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ─── Boot ────────────────────────────────────────────
    init();
})();
