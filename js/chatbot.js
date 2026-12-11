/**
 * NovaBot UI & API Transport Controller
 * Synchronizes the embedded page chat and the floating website widget,
 * persists history in sessionStorage, and routes requests either to
 * the local context-aware demo engine or a user-configured secure backend proxy.
 */
(function () {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile Menu
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
  }

  const HISTORY_KEY = 'novabot_history_v1';
  let proxyEndpoint = '';

  const chatMessages = document.getElementById('chat-messages');
  const widgetMessages = document.getElementById('widget-messages');
  const floatingWidget = document.getElementById('floating-widget');
  const fabLauncher = document.getElementById('fab-launcher');
  const fabBadge = document.getElementById('fab-badge');
  const modeIndicator = document.getElementById('mode-indicator');
  const proxyStatus = document.getElementById('proxy-status');

  const defaultGreeting = {
    role: 'bot',
    text: 'Hi! I’m NovaBot, integrated directly into NovaStudio. Ask me about our WordPress & 3D services, pricing packages, or secure OpenAI API setup.',
    time: formatTime()
  };

  let history = loadHistory();

  function formatTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (_) {
      // Ignore storage failures
    }
    return [defaultGreeting];
  }

  function saveHistory() {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (_) {
      // Ignore storage failures
    }
  }

  function renderAll() {
    const html = history
      .map(
        (m) => `
      <div class="msg-row ${m.role}">
        <div class="msg-bubble">${escapeHtml(m.text)}</div>
        <span class="msg-time">${m.time}</span>
      </div>
    `
      )
      .join('');

    chatMessages.innerHTML = html;
    widgetMessages.innerHTML = html;
    chatMessages.scrollTop = chatMessages.scrollHeight;
    widgetMessages.scrollTop = widgetMessages.scrollHeight;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  async function requestReply(userText) {
    if (proxyEndpoint) {
      const response = await fetch(proxyEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: history.slice(-8),
          siteContext: 'NovaStudio services, pricing ($650-$2800+), and timelines.'
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return data.reply || data.answer || 'No reply field returned by backend proxy.';
    }

    // Simulated realistic thinking delay for local Demo Mode
    await new Promise((r) => setTimeout(r, 420));
    return window.NovaBotKnowledge.generateDemoResponse(userText, history);
  }

  async function handleUserMessage(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    history.push({ role: 'user', text: trimmed, time: formatTime() });
    saveHistory();
    renderAll();

    // Typing placeholder
    history.push({ role: 'bot', text: 'Thinking...', time: formatTime(), temp: true });
    renderAll();

    try {
      const reply = await requestReply(trimmed);
      history = history.filter((m) => !m.temp);
      history.push({ role: 'bot', text: reply, time: formatTime() });
    } catch (err) {
      history = history.filter((m) => !m.temp);
      history.push({
        role: 'bot',
        text: `Proxy endpoint unreachable (${err.message}). Falling back to Demo Mode:\n` +
          window.NovaBotKnowledge.generateDemoResponse(trimmed, history),
        time: formatTime()
      });
    }

    saveHistory();
    renderAll();
  }

  // Embedded form
  document.getElementById('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const val = input.value;
    input.value = '';
    handleUserMessage(val);
  });

  // Floating widget form
  document.getElementById('widget-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('widget-input');
    const val = input.value;
    input.value = '';
    handleUserMessage(val);
  });

  // Quick prompt chips
  document.querySelectorAll('.prompt-chip').forEach((chip) => {
    chip.addEventListener('click', () => handleUserMessage(chip.dataset.prompt || ''));
  });

  // Reset history
  document.getElementById('clear-chat-btn').addEventListener('click', () => {
    history = [{ ...defaultGreeting, time: formatTime() }];
    saveHistory();
    renderAll();
  });

  // Open/Close floating widget
  function openWidget() {
    floatingWidget.hidden = false;
    fabBadge.style.display = 'none';
    widgetMessages.scrollTop = widgetMessages.scrollHeight;
  }

  fabLauncher.addEventListener('click', () => {
    if (floatingWidget.hidden) openWidget();
    else floatingWidget.hidden = true;
  });

  document.getElementById('hero-open-chat').addEventListener('click', openWidget);
  document.getElementById('launch-widget-btn').addEventListener('click', openWidget);
  document.getElementById('widget-close').addEventListener('click', () => {
    floatingWidget.hidden = true;
  });

  // Backend proxy configuration
  const proxyInput = document.getElementById('proxy-url-input');
  document.getElementById('save-proxy-btn').addEventListener('click', () => {
    const url = proxyInput.value.trim();
    if (!url) return;
    proxyEndpoint = url;
    modeIndicator.textContent = 'Live Proxy Mode • Custom Endpoint';
    proxyStatus.textContent = `Connected to backend endpoint: ${url}`;
  });

  document.getElementById('reset-demo-btn').addEventListener('click', () => {
    proxyEndpoint = '';
    proxyInput.value = '';
    modeIndicator.textContent = 'Demo Mode • Context-Aware';
    proxyStatus.textContent = 'Current Mode: Local Context-Aware Demo Engine (Safe Offline Mode)';
  });

  renderAll();
})();
