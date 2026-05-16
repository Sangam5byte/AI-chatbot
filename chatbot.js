// ============================
//  SANGAM AI CHATBOT — BRAIN
// ============================

// ----- State -----
let chatHistory = [];
let chatSessions = [{ id: 0, title: 'New Conversation', messages: [] }];
let currentSession = 0;
let isTyping = false;
let msgIdCounter = 0;

// ----- Knowledge Base (Pattern → Response) -----
const KB = [
    // Greetings
    {
        patterns: [/^(hi|hello|hey|hiya|howdy|sup|what'?s up|yo)\b/i],
        responses: [
            "Hello! 👋 I'm Sangam, your AI assistant. How can I help you today?",
            "Hey there! Great to see you. What's on your mind?",
            "Hi! 😊 I'm Sangam. I'm ready to help — what would you like to explore?",
        ]
    },
    // Name questions
    {
        patterns: [/what(('?s| is) your name|do (i|we) call you)|who are you|introduce yourself/i],
        responses: [
            "I'm **Sangam** 🌟 — your intelligent AI assistant! I'm here to answer questions, help with writing, explain concepts, solve math, tell jokes, and much more. What can I do for you?",
        ]
    },
    // How are you
    {
        patterns: [/how are you|how('?re| are) (you|things)|you okay|you good/i],
        responses: [
            "I'm doing great, thank you for asking! 😄 As an AI I'm always in top shape and ready to help. How about you?",
            "Fantastic, as always! Ready and energized to assist you. What's on your mind?",
        ]
    },
    // Capabilities
    {
        patterns: [/what can you do|your (abilities|capabilities|features|skills)|help me with|how can you help/i],
        responses: [
            `Great question! Here's what I can do:\n\n• 💬 **Answer questions** on almost any topic\n• ✍️ **Help with writing** — emails, essays, stories, summaries\n• 🔢 **Math** — arithmetic, algebra, basic calculations\n• 🌍 **Explain concepts** — science, history, technology\n• 😄 **Tell jokes** and have fun conversations\n• 📋 **Lists & ideas** — brainstorming, planning\n• 💻 **Basic coding help** — explain code, write snippets\n\nJust type your question and I'll do my best!`
        ]
    },
    // AI / About AI
    {
        patterns: [/what is (an? )?ai|tell me about ai|artificial intelligence|how does ai work/i],
        responses: [
            "**Artificial Intelligence (AI)** is the simulation of human intelligence by machines 🤖\n\nHere are the key ideas:\n\n• **Machine Learning** — AI learns from data patterns\n• **Neural Networks** — inspired by the human brain\n• **Natural Language Processing (NLP)** — how I understand your text\n• **Deep Learning** — layers of networks for complex tasks\n\nAI is used in voice assistants, recommendation systems, medical diagnosis, self-driving cars, and much more! Would you like to explore any specific area?"
        ]
    },
    // Math
    {
        patterns: [/(\d+)\s*([\+\-\*\/\%x×÷])\s*(\d+)/],
        responses: ['__MATH__']
    },
    // Writing help
    {
        patterns: [/help (me )?(write|draft|compose)|write (a|an|me|something)/i],
        responses: [
            "I'd love to help you write! 📝\n\nI can assist with:\n• **Emails** — professional, friendly, formal\n• **Essays** — introductions, body paragraphs, conclusions\n• **Stories** — creative fiction, short stories\n• **Cover letters** — job applications\n• **Messages** — texts, social media posts\n\nJust tell me what you'd like to write and give me some details — I'll craft it for you!",
        ]
    },
    // Jokes
    {
        patterns: [/tell (me )?(a )?joke|joke|make me laugh|say something funny/i],
        responses: [
            "Why don't scientists trust atoms? **Because they make up everything!** 😄",
            "I told my computer I needed a break. Now it won't stop sending me Kit-Kat ads. 🍫",
            "Why do programmers prefer dark mode? **Because light attracts bugs!** 🐛",
            "What do you call a fish without eyes? **A fsh!** 🐟",
            "Why did the math book look so sad? **Because it had too many problems.** 📚",
            "I asked an AI to tell me a joke. It said 'ERROR 404: Humor not found.' Then it laughed at itself. 🤖",
        ]
    },
    // Technology
    {
        patterns: [/tell me about (technology|tech)|what is (blockchain|cloud computing|iot|machine learning|deep learning)/i],
        responses: [
            "Technology is evolving at lightning speed! 🚀 Some exciting areas:\n\n• **AI & ML** — machines that learn and reason\n• **Blockchain** — decentralized, tamper-proof ledgers\n• **Cloud Computing** — on-demand computing resources\n• **IoT** — everyday objects connected to the internet\n• **Quantum Computing** — computing using quantum mechanics\n• **AR/VR** — augmented and virtual reality\n\nWhich one interests you most? I can go deeper on any topic!",
        ]
    },
    // Science
    {
        patterns: [/tell me about (science|physics|chemistry|biology)|explain (gravity|evolution|relativity|dna|atoms)/i],
        responses: [
            "Science is fascinating! 🔬 The universe is full of wonders.\n\n**Quick facts:**\n• The universe is ~13.8 billion years old\n• Light travels at 299,792 km/s\n• DNA contains about 3 billion base pairs\n• Atoms are 99.9% empty space\n\nWhat specific topic would you like to explore — physics, chemistry, biology, or astronomy?",
        ]
    },
    // Coding
    {
        patterns: [/help (me )?(with )?(coding|code|programming)|write (a |some )?code|what is (python|javascript|html|css|java|c\+\+)/i],
        responses: [
            "I love coding! 💻 Here's a quick overview of popular languages:\n\n```\nPython   — great for AI, data, automation\nJavaScript — runs the web (frontend & backend)\nHTML/CSS  — structure and style of websites\nJava     — enterprise and Android apps\nC++      — systems, games, performance\n```\n\nNeed help with a specific language or want me to write a code snippet? Just tell me what you need!",
        ]
    },
    // Food / Recipe
    {
        patterns: [/recipe|what (should i|can i) (eat|cook|make)|food ideas|suggest (a meal|dinner|lunch|breakfast)/i],
        responses: [
            "Yum! 🍽️ Here are some delicious ideas:\n\n**Quick & Easy:**\n• Pasta aglio e olio (10 mins)\n• Fried rice with veggies\n• Avocado toast\n\n**Comfort Food:**\n• Dal tadka with rice\n• Grilled cheese sandwich\n• Tomato soup\n\nTell me what ingredients you have or what cuisine you're craving and I'll suggest a more specific recipe!",
        ]
    },
    // Weather (can't access real data)
    {
        patterns: [/what('?s| is) the weather|weather today|temperature (today|now|outside)/i],
        responses: [
            "I wish I could check real-time weather! 🌦️ Unfortunately, I don't have internet access.\n\nFor accurate weather, try:\n• **Google** — search your city + 'weather'\n• **weather.com**\n• Your phone's weather app\n\nIs there anything else I can help with?",
        ]
    },
    // Time/Date
    {
        patterns: [/what (time|day|date) is it|current (time|date)|today('?s date)?/i],
        responses: ['__DATETIME__']
    },
    // Meaning of life
    {
        patterns: [/meaning of life|purpose of (life|existence)|42/i],
        responses: [
            "Ah, the great question! 🌌 Douglas Adams said it's **42** — but I think the meaning of life is what *you* make it: connection, growth, love, and curiosity.\n\nWhat do you think gives life meaning? 😊",
        ]
    },
    // Thanks
    {
        patterns: [/thank(s| you)|thx|cheers|appreciate/i],
        responses: [
            "You're very welcome! 😊 Happy to help anytime!",
            "My pleasure! Is there anything else I can help you with?",
            "Anytime! That's what I'm here for. 🌟",
        ]
    },
    // Goodbye
    {
        patterns: [/bye|goodbye|see you|take care|cya|gotta go|talk later/i],
        responses: [
            "Goodbye! 👋 Take care and come back anytime you need help!",
            "See you! Have a wonderful day! 🌟",
            "Bye for now! I'll be right here whenever you need me. 😊",
        ]
    },
    // Sad / emotions
    {
        patterns: [/i('?m| am) (sad|depressed|unhappy|upset|feeling down|not okay)|i feel (bad|terrible|awful)/i],
        responses: [
            "I'm sorry to hear you're feeling that way. 💙 While I'm an AI and can't fully understand your emotions, I want you to know that your feelings are valid.\n\nSometimes talking helps — feel free to share what's on your mind. And if you're struggling, please consider reaching out to someone you trust or a professional. You're not alone! 🌟",
        ]
    },
    // Happy
    {
        patterns: [/i('?m| am) (happy|excited|great|amazing|wonderful|fantastic)|i feel (good|awesome)/i],
        responses: [
            "That's wonderful to hear! 🎉 Your positivity is contagious! What's making you feel so great today?",
            "Yay! 😄 I love hearing that! Keep that energy going!",
        ]
    },
    // Fun facts
    {
        patterns: [/fun fact|interesting fact|did you know|tell me something (interesting|cool|amazing)/i],
        responses: [
            "Here's a fun fact! 🎉\n\n**Honey never spoils.** Archaeologists have found 3,000-year-old honey in Egyptian tombs that was still perfectly edible!",
            "Did you know? 🌟\n\n**Octopuses have three hearts** — two pump blood to the gills, one pumps it to the rest of the body. And their blood is blue!",
            "Cool fact! 🚀\n\n**A day on Venus is longer than a year on Venus.** It takes 243 Earth days to rotate once, but only 225 Earth days to orbit the Sun!",
            "Here's one! 🧠\n\n**Your brain generates enough electricity** to power a small LED light bulb — even while you're sleeping!",
        ]
    },
    // Motivational
    {
        patterns: [/motivate me|give me motivation|i need (encouragement|motivation|inspiration)|inspire me/i],
        responses: [
            "Here's some motivation for you! 💪\n\n*\"The only way to do great work is to love what you do.\"* — Steve Jobs\n\nYou are capable of more than you know. Every big journey starts with a single step. Take that step today — no matter how small. You've got this! 🌟",
            "You've got this! 🔥\n\n*\"Don't watch the clock; do what it does. Keep going.\"* — Sam Levenson\n\nEvery expert was once a beginner. Keep pushing, keep learning, keep growing!",
        ]
    },
    // India
    {
        patterns: [/tell me about india|india|indian (culture|history|food)/i],
        responses: [
            "India is incredible! 🇮🇳\n\n• World's largest democracy with 1.4 billion+ people\n• Home to one of the oldest civilizations (Indus Valley)\n• **22 official languages** and hundreds of dialects\n• Birthplace of yoga, chess, and the decimal number system\n• Known for its rich cuisine, festivals, and diverse culture\n\nFun fact: The name **'Sangam'** (our chatbot!) is a Sanskrit/Tamil word meaning **confluence** — the meeting of rivers or ideas. 🌊✨",
        ]
    },
];

// ----- Utility: Random pick -----
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ----- Utility: Format time -----
function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// ----- Math evaluator -----
function evalMath(text) {
    const match = text.match(/(\d+\.?\d*)\s*([\+\-\*\/\%x×÷])\s*(\d+\.?\d*)/);
    if (!match) return null;
    let a = parseFloat(match[1]), op = match[2], b = parseFloat(match[3]), result;
    if (op === '+') result = a + b;
    else if (op === '-') result = a - b;
    else if (op === '*' || op === 'x' || op === '×') result = a * b;
    else if (op === '/' || op === '÷') result = b !== 0 ? a / b : null;
    else if (op === '%') result = a % b;
    if (result === null) return "You can't divide by zero! 😅";
    const opSymbols = { '+': '+', '-': '-', '*': '×', 'x': '×', '×': '×', '/': '÷', '÷': '÷', '%': 'mod' };
    return `**${a} ${opSymbols[op] || op} ${b} = ${Number.isInteger(result) ? result : result.toFixed(4)}** 🔢\n\nNeed help with a more complex calculation?`;
}

// ----- Main brain: generate response -----
function generateResponse(input) {
    const text = input.trim();
    if (!text) return "I didn't catch that — please say something! 😊";

    // Math check first
    const mathResult = evalMath(text);
    if (mathResult) return mathResult;

    for (const entry of KB) {
        for (const pattern of entry.patterns) {
            if (pattern.test(text)) {
                const resp = pick(entry.responses);
                if (resp === '__MATH__') return evalMath(text) || "Let me try that calculation...";
                if (resp === '__DATETIME__') {
                    const now = new Date();
                    return `🕐 **Current Date & Time:**\n\n📅 **Date:** ${now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\n⏰ **Time:** ${now.toLocaleTimeString('en-IN')}\n\n(Based on your device's clock)`;
                }
                return resp;
            }
        }
    }

    // Fallback responses
    const fallbacks = [
        `That's an interesting question! 🤔 While I may not have the perfect answer for "${text.substring(0, 40)}...", I'm always learning. Could you rephrase or ask me something else?`,
        `Hmm, I'm not quite sure about that one. 💭 I'm best at answering questions about technology, science, writing, math, and general knowledge. Want to try a different question?`,
        `I don't have a specific answer for that right now, but I'd love to help! 🌟 Try asking me about facts, writing, coding, jokes, or just have a chat!`,
        `Great question! I'm still expanding my knowledge. For complex topics I'd recommend checking a trusted source like Wikipedia or Google. Is there something else I can help with? 😊`,
    ];
    return pick(fallbacks);
}

// ----- Render message -----
function renderMessage(role, text, time) {
    const welcomeScreen = document.getElementById('welcome-screen');
    if (welcomeScreen) welcomeScreen.remove();

    const area = document.getElementById('messages-area');
    const row = document.createElement('div');
    row.className = `msg-row ${role}`;
    row.id = `msg-${++msgIdCounter}`;

    const avatarChar = role === 'bot'
        ? `<svg width="18" height="18" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="12" stroke="url(#ag${msgIdCounter})" stroke-width="2"/><path d="M9 14 L14 9 L19 14 L14 19Z" fill="url(#ag${msgIdCounter})"/><defs><linearGradient id="ag${msgIdCounter}" x1="0" y1="0" x2="28" y2="28"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs></svg>`
        : 'U';

    const formattedText = formatText(text);

    row.innerHTML = `
        <div class="msg-avatar ${role}">${avatarChar}</div>
        <div class="msg-content">
            <span class="msg-sender">${role === 'bot' ? 'Sangam AI' : 'You'}</span>
            <div class="msg-bubble">${formattedText}</div>
            <span class="msg-time">${formatTime(time || new Date())}</span>
        </div>`;

    area.appendChild(row);
    scrollToBottom();
    return row;
}

// ----- Format markdown-lite text -----
function formatText(text) {
    return text
        .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        .replace(/^(.+)$/, '<p>$1</p>');
}

// ----- Typing indicator -----
function showTyping() {
    const area = document.getElementById('messages-area');
    const row = document.createElement('div');
    row.className = 'msg-row bot';
    row.id = 'typing-indicator';
    row.innerHTML = `
        <div class="msg-avatar bot">
            <svg width="18" height="18" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="12" stroke="url(#tg)" stroke-width="2"/><path d="M9 14 L14 9 L19 14 L14 19Z" fill="url(#tg)"/><defs><linearGradient id="tg" x1="0" y1="0" x2="28" y2="28"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs></svg>
        </div>
        <div class="msg-content">
            <span class="msg-sender">Sangam AI</span>
            <div class="msg-bubble typing-bubble">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>`;
    area.appendChild(row);
    scrollToBottom();
}
function hideTyping() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
}

// ----- Scroll -----
function scrollToBottom() {
    const area = document.getElementById('messages-area');
    area.scrollTop = area.scrollHeight;
}

// ----- Send message -----
function sendMessage() {
    const input = document.getElementById('user-input');
    const text = input.value.trim();
    if (!text || isTyping) return;

    isTyping = true;
    input.value = '';
    autoResize(input);
    updateCharCount('');
    document.getElementById('send-btn').disabled = true;

    const now = new Date();
    renderMessage('user', escapeHtml(text), now);

    // Save to session
    chatHistory.push({ role: 'user', text, time: now });
    updateHistoryItem(text);

    // Simulate thinking delay (400–1400ms based on input length)
    const delay = Math.min(400 + text.length * 12, 1400);
    showTyping();

    setTimeout(() => {
        hideTyping();
        const response = generateResponse(text);
        const botTime = new Date();
        renderMessage('bot', response, botTime);
        chatHistory.push({ role: 'bot', text: response, time: botTime });
        isTyping = false;
        document.getElementById('send-btn').disabled = input.value.trim() === '';
        input.focus();
    }, delay);
}

// ----- Escape HTML -----
function escapeHtml(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ----- Key handler -----
function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

// ----- Auto resize textarea -----
function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    updateCharCount(el.value);
    document.getElementById('send-btn').disabled = el.value.trim() === '' || isTyping;
}

function updateCharCount(val) {
    document.getElementById('char-count').textContent = `${val.length} / 2000`;
}

// ----- Suggestion cards -----
function sendSuggestion(btn) {
    const text = btn.querySelector('span:last-child').textContent;
    document.getElementById('user-input').value = text;
    sendMessage();
}

// ----- New chat -----
function newChat() {
    chatHistory = [];
    document.getElementById('messages-area').innerHTML = '';
    // Re-add welcome screen
    const ws = document.createElement('div');
    ws.className = 'welcome-screen';
    ws.id = 'welcome-screen';
    ws.innerHTML = `
        <div class="welcome-logo">
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none"><circle cx="28" cy="28" r="26" stroke="url(#ncwg)" stroke-width="3"/><path d="M18 28 L28 18 L38 28 L28 38Z" fill="url(#ncwg)"/><defs><linearGradient id="ncwg" x1="0" y1="0" x2="56" y2="56"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs></svg>
        </div>
        <h1 class="welcome-title">Hi, I'm Sangam!</h1>
        <p class="welcome-sub">Your intelligent AI assistant. Ask me anything — I'm here to help.</p>
        <div class="suggestion-grid">
            <button class="suggestion-card" onclick="sendSuggestion(this)"><span class="suggestion-icon">💡</span><span>What can you do?</span></button>
            <button class="suggestion-card" onclick="sendSuggestion(this)"><span class="suggestion-icon">🌐</span><span>Tell me about AI</span></button>
            <button class="suggestion-card" onclick="sendSuggestion(this)"><span class="suggestion-icon">📝</span><span>Help me write something</span></button>
            <button class="suggestion-card" onclick="sendSuggestion(this)"><span class="suggestion-icon">🔢</span><span>Solve a math problem</span></button>
            <button class="suggestion-card" onclick="sendSuggestion(this)"><span class="suggestion-icon">🌍</span><span>Explain something complex</span></button>
            <button class="suggestion-card" onclick="sendSuggestion(this)"><span class="suggestion-icon">😄</span><span>Tell me a joke</span></button>
        </div>`;
    document.getElementById('messages-area').appendChild(ws);

    // Add to sidebar history
    const histId = chatSessions.length;
    chatSessions.push({ id: histId, title: 'New Conversation', messages: [] });
    currentSession = histId;
    addHistoryItem(histId, 'New Conversation');
}

function clearChat() {
    chatHistory = [];
    document.getElementById('messages-area').innerHTML = '';
    const ws = document.createElement('div');
    ws.className = 'welcome-screen';
    ws.id = 'welcome-screen';
    ws.innerHTML = `<div class="welcome-logo"><svg width="56" height="56" viewBox="0 0 56 56" fill="none"><circle cx="28" cy="28" r="26" stroke="url(#cwg)" stroke-width="3"/><path d="M18 28 L28 18 L38 28 L28 38Z" fill="url(#cwg)"/><defs><linearGradient id="cwg" x1="0" y1="0" x2="56" y2="56"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs></svg></div><h1 class="welcome-title">Chat cleared!</h1><p class="welcome-sub">Start a fresh conversation below.</p>`;
    document.getElementById('messages-area').appendChild(ws);
}

// ----- History -----
function updateHistoryItem(text) {
    const item = document.getElementById(`history-item-${currentSession}`);
    if (item) {
        const title = text.substring(0, 30) + (text.length > 30 ? '...' : '');
        item.querySelector('span').textContent = title;
        chatSessions[currentSession].title = title;
    }
}

function addHistoryItem(id, title) {
    const list = document.getElementById('history-list');
    // Deactivate all
    list.querySelectorAll('.history-item').forEach(i => i.classList.remove('active'));
    const item = document.createElement('div');
    item.className = 'history-item active';
    item.id = `history-item-${id}`;
    item.onclick = () => loadChat(id);
    item.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>${title}</span>`;
    list.prepend(item);
}

function loadChat(id) {
    document.querySelectorAll('.history-item').forEach(i => i.classList.remove('active'));
    const item = document.getElementById(`history-item-${id}`);
    if (item) item.classList.add('active');
    currentSession = id;
    // For now, just show a simple notification (full persistence would need localStorage)
}

// ----- Sidebar toggle -----
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const isMobile = window.innerWidth <= 700;
    if (isMobile) {
        sidebar.classList.toggle('open');
        sidebar.classList.toggle('hidden');
    } else {
        sidebar.classList.toggle('hidden');
    }
}

// ----- Session / Auth -----
function getSession() {
    try { return JSON.parse(localStorage.getItem('sangam_session')); } catch { return null; }
}

function logout() {
    localStorage.removeItem('sangam_session');
    window.location.href = 'index.html';
}

// ----- Init -----
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('user-input');
    input.addEventListener('input', () => autoResize(input));
    input.focus();

    // Check session — if none, redirect to login
    const session = getSession();
    const userName = session ? session.name : null;
    const userEmail = session ? session.email : null;

    // Update sidebar user pill
    const userNameEl = document.querySelector('.user-name');
    const userAvatarEl = document.querySelector('.user-avatar');
    const userPlanEl = document.querySelector('.user-plan');
    if (userNameEl && userName) {
        userNameEl.textContent = userName;
        userAvatarEl.textContent = userName.charAt(0).toUpperCase();
        userPlanEl.textContent = userEmail || 'Logged in';
    }

    // Add logout button to sidebar footer
    const footer = document.querySelector('.sidebar-footer');
    if (footer) {
        const logoutBtn = document.createElement('button');
        logoutBtn.onclick = logout;
        logoutBtn.title = 'Sign out';
        logoutBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg> Sign Out`;
        logoutBtn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;margin-top:8px;padding:9px 12px;border-radius:10px;background:none;border:1px solid rgba(248,113,113,0.2);color:#f87171;font-family:var(--font,inherit);font-size:.8125rem;cursor:pointer;transition:background .2s;';
        logoutBtn.onmouseenter = () => logoutBtn.style.background = 'rgba(248,113,113,0.08)';
        logoutBtn.onmouseleave = () => logoutBtn.style.background = 'none';
        footer.appendChild(logoutBtn);
    }

    // Update welcome screen greeting
    const welcomeTitle = document.querySelector('.welcome-title');
    const welcomeSub = document.querySelector('.welcome-sub');
    if (welcomeTitle && userName) {
        welcomeTitle.textContent = `Hi, ${userName}! 👋`;
        welcomeSub.textContent = `Welcome to Sangam AI. I'm here to help you with anything — just ask!`;
    }

    // Auto bot greeting after 800ms
    setTimeout(() => {
        if (document.getElementById('welcome-screen')) {
            // Welcome screen is visible — no need for a message bubble
        }
    }, 800);
});
