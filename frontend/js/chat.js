// ─── Helpers ──────────────────────────────────────────────
function nowTime() {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function stripHtml(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatBotReply(text) {
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="background:var(--sky);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:0.85em">$1</code>')
    .replace(/\n/g, '<br>');
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function sendQuick(q) {
  document.getElementById('user-input').value = q;
  sendMessage();
}

// ─── Affichage des messages ───────────────────────────────
function addMsg(role, html) {
  const container = document.getElementById('messages');
  const row = document.createElement('div');
  row.className = `msg-row ${role}`;
  const ts = nowTime();
  msgTimestamps.push({ role, time: ts, html });

  const avatarBot = `<div class="avatar bot">
    <svg width="18" height="16" viewBox="0 0 26 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M2 11 C2 11 6 4 13 4 C20 4 24 11 24 11 C24 11 20 18 13 18 C6 18 2 11 2 11Z" fill="white" fill-opacity="0.9"/>
      <circle cx="16" cy="10" r="2" fill="#4A90C4"/>
      <path d="M24 11 L26 7 L26 15 Z" fill="white" fill-opacity="0.7"/>
      <circle cx="16.5" cy="10" r="0.8" fill="white"/>
    </svg>
  </div>`;

  const avatarUser = `<div class="avatar user">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2E6E9E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  </div>`;

  row.innerHTML = `
    ${role === 'bot' ? avatarBot : ''}
    <div class="bubble">${html}</div>
    ${role === 'user' ? avatarUser : ''}
  `;
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
  return row;
}

function addTyping() {
  const container = document.getElementById('messages');
  const row = document.createElement('div');
  row.className = 'msg-row bot';
  row.id = 'typing-row';
  row.innerHTML = `<div class="avatar bot">
    <svg width="18" height="16" viewBox="0 0 26 22" fill="none" aria-hidden="true">
      <path d="M2 11 C2 11 6 4 13 4 C20 4 24 11 24 11 C24 11 20 18 13 18 C6 18 2 11 2 11Z" fill="white" fill-opacity="0.9"/>
      <circle cx="16" cy="10" r="2" fill="#4A90C4"/>
      <path d="M24 11 L26 7 L26 15 Z" fill="white" fill-opacity="0.7"/>
    </svg>
  </div><div class="bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>`;
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById('typing-row');
  if (t) t.remove();
}

// ─── Envoi d'un message ───────────────────────────────────
async function sendMessage() {
  const input    = document.getElementById('user-input');
  const question = input.value.trim();
  if (!question) return;

  if (!isConnected) {
    showToast('Connectez d\'abord le backend', 'error');
    return;
  }

  addMsg('user', escapeHtml(question));
  chatHistory.push({ role: 'user', content: question });
  input.value = '';
  input.style.height = 'auto';

  const btn = document.getElementById('send-btn');
  btn.disabled = true;
  addTyping();

  try {
    const res = await fetch(`${backendUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history: chatHistory }),
      signal: AbortSignal.timeout(30000)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || err.error || `HTTP ${res.status}`);
    }

    const data = await res.json();
    removeTyping();

    const formattedAnswer = formatBotReply(data.answer);
    addMsg('bot', formattedAnswer);
    chatHistory.push({ role: 'assistant', content: data.answer });

  } catch (err) {
    removeTyping();
    addMsg('bot', `<strong>Erreur :</strong> ${escapeHtml(err.message)}`);
  }

  btn.disabled = false;
}