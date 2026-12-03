const state = {
  chatHistory: [],
  learningHistory: JSON.parse(localStorage.getItem('zeno_standalone_history') || '[]'),
};

const titles = {
  overview: 'Overview',
  subject: 'Subject Knowledge',
  coding: 'Coding Knowledge',
  chat: 'Personal Chat',
  guidance: 'Academic Guidance',
  history: 'Learning History',
};

function switchSection(sectionId) {
  document.querySelectorAll('.section').forEach((el) => el.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.section === sectionId);
  });
  const target = document.getElementById(`section-${sectionId}`);
  if (target) target.classList.add('active');
  document.getElementById('page-title').textContent = titles[sectionId] || 'Overview';
  document.getElementById('sidebar').classList.remove('open');
}

function saveHistory(category, title, prompt, response) {
  state.learningHistory.unshift({
    category,
    title,
    prompt,
    response,
    createdAt: new Date().toLocaleString(),
  });
  state.learningHistory = state.learningHistory.slice(0, 50);
  localStorage.setItem('zeno_standalone_history', JSON.stringify(state.learningHistory));
  renderStats();
  renderHistory();
}

function renderStats() {
  const counts = { subject: 0, coding: 0, chat: 0, guidance: 0 };
  state.learningHistory.forEach((item) => {
    if (counts[item.category] !== undefined) counts[item.category] += 1;
  });
  document.getElementById('stat-subject').textContent = String(counts.subject);
  document.getElementById('stat-coding').textContent = String(counts.coding);
  document.getElementById('stat-chat').textContent = String(counts.chat);
  document.getElementById('stat-guidance').textContent = String(counts.guidance);
}

function renderHistory() {
  const container = document.getElementById('history-list');
  container.replaceChildren();
  if (state.learningHistory.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'No learning activity recorded yet.';
    container.appendChild(empty);
    return;
  }
  state.learningHistory.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'history-item';

    const meta = document.createElement('small');
    meta.className = 'muted';
    meta.textContent = `${item.category.toUpperCase()} · ${item.createdAt}`;

    const heading = document.createElement('h3');
    heading.textContent = item.title;

    const body = document.createElement('p');
    body.textContent = item.response;

    card.append(meta, heading, body);
    container.appendChild(card);
  });
}

async function postApi(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.error || `Request failed (${res.status})`);
  }
  return data;
}

function setOutputText(elementId, text) {
  const el = document.getElementById(elementId);
  el.textContent = text;
}

function appendChatBubble(role, text) {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

document.addEventListener('DOMContentLoaded', async () => {
  renderStats();
  renderHistory();

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.section));
  });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.jump));
  });

  document.getElementById('quick-chat-btn').addEventListener('click', () => switchSection('chat'));
  document.getElementById('menu-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
  });

  try {
    const healthRes = await fetch('/api/health');
    if (healthRes.ok) {
      const health = await healthRes.json();
      if (!health.configured) {
        const warn = document.getElementById('config-warning');
        warn.textContent = `OpenRouter API key is not configured in .env yet (Model: ${health.model}).`;
        warn.classList.remove('hidden');
      }
    }
  } catch {
    // Ignore initial check failure
  }

  document.getElementById('subject-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const subject = document.getElementById('subject-input').value.trim();
    const topic = document.getElementById('subject-topic').value.trim();
    const level = document.getElementById('subject-level').value;
    const mode = document.getElementById('subject-mode').value;
    const question = document.getElementById('subject-question').value.trim();

    setOutputText('subject-output', 'Generating explanation...');
    try {
      const data = await postApi('/api/subject', { subject, topic, level, mode, question });
      setOutputText('subject-output', data.explanation);
      saveHistory('subject', `${subject}: ${topic}`, question || topic, data.explanation);
    } catch (err) {
      setOutputText('subject-output', err.message);
    }
  });

  document.getElementById('coding-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const language = document.getElementById('coding-language').value;
    const mode = document.getElementById('coding-mode').value;
    const question = document.getElementById('coding-question').value.trim();
    const code = document.getElementById('coding-code').value.trim();

    setOutputText('coding-output', 'Analyzing coding request...');
    try {
      const data = await postApi('/api/coding', { language, mode, question, code });
      setOutputText('coding-output', data.response);
      saveHistory('coding', `${language}: ${question || 'Code analysis'}`, question || code, data.response);
    } catch (err) {
      setOutputText('coding-output', err.message);
    }
  });

  document.getElementById('guidance-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const level = document.getElementById('guidance-level').value.trim();
    const mode = document.getElementById('guidance-mode').value;
    const goal = document.getElementById('guidance-goal').value.trim();
    const subjects = document.getElementById('guidance-subjects').value.trim();
    const hoursPerDay = Number(document.getElementById('guidance-hours').value) || 3;
    const challenge = document.getElementById('guidance-challenge').value.trim();

    setOutputText('guidance-output', 'Building study plan...');
    try {
      const data = await postApi('/api/guidance', {
        level,
        mode,
        goal,
        subjects,
        hoursPerDay,
        challenge,
      });
      setOutputText('guidance-output', data.guidance);
      saveHistory('guidance', goal, subjects, data.guidance);
    } catch (err) {
      setOutputText('guidance-output', err.message);
    }
  });

  const chatInput = document.getElementById('chat-input');
  const submitChat = async () => {
    const message = chatInput.value.trim();
    if (!message) return;
    chatInput.value = '';
    appendChatBubble('user', message);
    const thinking = appendChatBubble('assistant', 'AURA AI is thinking...');

    try {
      const data = await postApi('/api/chat', {
        message,
        history: state.chatHistory.slice(-14),
      });
      thinking.textContent = data.reply;
      state.chatHistory.push(
        { role: 'user', content: message },
        { role: 'assistant', content: data.reply }
      );
      saveHistory('chat', message.slice(0, 60), message, data.reply);
    } catch (err) {
      thinking.textContent = err.message;
    }
  };

  document.getElementById('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    void submitChat();
  });

  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitChat();
    }
  });

  document.getElementById('clear-chat-btn').addEventListener('click', () => {
    state.chatHistory = [];
    document.getElementById('chat-messages').replaceChildren();
  });

  document.getElementById('clear-history-btn').addEventListener('click', () => {
    state.learningHistory = [];
    localStorage.removeItem('zeno_standalone_history');
    renderStats();
    renderHistory();
  });
});
