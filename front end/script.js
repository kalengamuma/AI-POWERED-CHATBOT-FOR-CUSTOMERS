// frontend/script.js

console.log("✅ script.js loaded");

function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function addMessage(text, isUser) {
    const messagesDiv = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    messageDiv.innerHTML = `
        <div class="message-avatar">${isUser ? '👤' : '🤖'}</div>
        <div class="message-content">
            <div class="message-bubble">${text.replace(/\n/g, '<br>')}</div>
            <div class="message-time">${getCurrentTime()}</div>
        </div>
    `;
    messagesDiv.appendChild(messageDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Send message to backend
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    addMessage(message, true);
    input.value = '';

    const messagesDiv = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="message-bubble">Typing...</div>
        </div>
    `;
    messagesDiv.appendChild(typingDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;

    try {
        const res = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });

        const data = await res.json();
        typingDiv.remove();
        addMessage(data.reply, false);

    } catch (err) {
        typingDiv.remove();
        addMessage("⚠️ Cannot reach server. Please try again later.", false);
        console.error(err);
    }
}

// Quick reply buttons
function quickAction(action) {
    const actions = {
        account: "I need help with my account",
        billing: "I have a billing question",
        technical: "I'm experiencing a technical issue",
        products: "Tell me about your products",
        complaints: "I want to file a complaint",
        feedback: "I'd like to give feedback"
    };
    sendQuickReply(actions[action]);
}

function sendQuickReply(text) {
    const input = document.getElementById('chatInput');
    input.value = text;
    sendMessage();
}

function handleAttachment() {
    alert("📎 Attachment clicked (feature not implemented)");
}

// Send message on Enter key
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('chatInput');
    input.addEventListener('keypress', e => {
        if (e.key === 'Enter') sendMessage();
    });
});
