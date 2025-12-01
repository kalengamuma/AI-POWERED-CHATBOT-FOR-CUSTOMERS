// script.js

// Global variables
let conversationContext = [];
let ticketNumber = null;

// Knowledge base for responses
const knowledgeBase = {
    account: {
        keywords: ['account', 'login', 'password', 'username', 'profile', 'signup', 'register'],
        responses: {
            default: "I can help with account issues! Common solutions:\n\n1. **Password Reset**: Click 'Forgot Password' on the login page\n2. **Account Locked**: Wait 30 minutes or contact us\n3. **Registration**: Visit our website or any branch\n\nWhat specific account issue are you facing?",
            password: "To reset your password:\n1. Go to the login page\n2. Click 'Forgot Password'\n3. Enter your email or phone number\n4. You'll receive a reset link via SMS or email\n5. Follow the link to create a new password\n\nMake sure your password is at least 8 characters with numbers and letters!",
            login: "Having trouble logging in? Here are common solutions:\n\n✓ Check your username/email is correct\n✓ Ensure caps lock is off\n✓ Clear your browser cache\n✓ Try a different browser\n✓ Reset your password if needed\n\nStill having issues? I can create a support ticket for you."
        }
    },
    billing: {
        keywords: ['bill', 'payment', 'charge', 'invoice', 'refund', 'money', 'cost', 'price', 'fee'],
        responses: {
            default: "I'm here to help with billing questions! I can assist with:\n\n💳 Payment methods\n📄 Invoice queries\n💰 Refund requests\n📊 Pricing information\n\nWhat billing issue can I help you with?",
            payment: "We accept these payment methods in Zambia:\n\n✓ Mobile Money (MTN, Airtel, Zamtel)\n✓ Bank Transfer\n✓ Credit/Debit Cards (Visa, Mastercard)\n✓ Cash at branches\n\nPayments are processed within 24 hours. Need help with a specific payment?",
            refund: "For refund requests:\n\n1. Refunds are processed within 5-7 business days\n2. Money is returned to original payment method\n3. You'll need your transaction reference\n\nDo you have a transaction you'd like to request a refund for?"
        }
    },
    technical: {
        keywords: ['not working', 'error', 'bug', 'broken', 'issue', 'problem', 'cant', 'unable', 'crash', 'slow'],
        responses: {
            default: "I'm sorry you're experiencing technical issues. Let me help troubleshoot:\n\n🔧 Basic steps:\n1. Clear your browser cache\n2. Try a different browser\n3. Check your internet connection\n4. Restart your device\n\nWhat specific problem are you experiencing?",
            mobile: "For mobile app issues:\n\n📱 Try these steps:\n1. Update to the latest version\n2. Clear app cache (Settings > Apps)\n3. Restart your phone\n4. Uninstall and reinstall if needed\n\nWhich device are you using? (Android/iOS)",
            slow: "If the service is slow:\n\n⚡ Quick fixes:\n1. Check your internet speed\n2. Close other apps/tabs\n3. Try off-peak hours\n4. Clear browser cache\n\nAre you on WiFi or mobile data?"
        }
    },
    products: {
        keywords: ['product', 'service', 'features', 'what is', 'how does', 'available', 'offer'],
        responses: {
            default: "I'd be happy to explain our products and services!\n\n📦 Our main offerings:\n• Banking Services\n• Mobile Money\n• Loans & Credit\n• Insurance\n• Investment Options\n\nWhich product would you like to know more about?",
            features: "Our key features include:\n\n✨ Instant transfers\n✨ 24/7 access\n✨ Low fees\n✨ Secure encryption\n✨ Multi-currency support\n✨ Branch network across Zambia\n\nWould you like details on any specific feature?"
        }
    },
    location: {
        keywords: ['branch', 'location', 'address', 'where', 'nearest', 'office', 'atm'],
        responses: {
            default: "We have branches across Zambia! Major locations:\n\n📍 Lusaka - Cairo Road, Longacres, Woodlands\n📍 Kitwe - Freedom Avenue\n📍 Ndola - Broadway\n📍 Livingstone - Mosi-oa-Tunya Road\n📍 Kabwe - Town Centre\n\nWhich city are you in? I can give you the exact address."
        }
    },
    complaints: {
        keywords: ['complain', 'complaint', 'unhappy', 'disappointed', 'poor', 'bad', 'terrible', 'worst'],
        responses: {
            default: "I'm sorry to hear you're having a poor experience. Your feedback is very important to us.\n\nI'd like to help resolve this. Could you please tell me:\n1. What happened?\n2. When did it occur?\n3. Any reference numbers?\n\nI'll create a formal complaint ticket and ensure it's handled by our team."
        }
    },
    greeting: {
        keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings'],
        responses: {
            default: "Hello! 👋 Welcome to Customer Support. I'm here to help you with any questions or issues. How can I assist you today?"
        }
    },
    thanks: {
        keywords: ['thank', 'thanks', 'appreciate', 'helpful', 'great'],
        responses: {
            default: "You're very welcome! 😊 I'm glad I could help. Is there anything else you need assistance with today?\n\nIf you're satisfied, I'd appreciate it if you could rate our service!"
        }
    }
};

// Utility function to get current time
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// Add message to chat
function addMessage(text, isUser, showQuickReplies = false) {
    const messagesDiv = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    
    let quickRepliesHTML = '';
    if (showQuickReplies && !isUser) {
        quickRepliesHTML = `
            <div class="quick-replies">
                <button class="quick-reply-btn" onclick="sendQuickReply('Yes, create ticket')">✓ Yes</button>
                <button class="quick-reply-btn" onclick="sendQuickReply('No, I\'m good')">✗ No, thanks</button>
            </div>
        `;
    }
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${isUser ? '👤' : '🤖'}</div>
        <div class="message-content">
            <div class="message-bubble">${text.replace(/\n/g, '<br>')}</div>
            ${quickRepliesHTML}
            <div class="message-time">${getCurrentTime()}</div>
        </div>
    `;
    
    messagesDiv.appendChild(messageDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    const messagesDiv = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator active">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    messagesDiv.appendChild(typingDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingDiv = document.getElementById('typingIndicator');
    if (typingDiv) {
        typingDiv.remove();
    }
}

// Get bot response based on user message
function getBotResponse(userMessage) {
    const msg = userMessage.toLowerCase();
    conversationContext.push(msg);
    
    // Check for greeting
    if (knowledgeBase.greeting.keywords.some(kw => msg.includes(kw))) {
        return knowledgeBase.greeting.responses.default;
    }
    
    // Check for thanks
    if (knowledgeBase.thanks.keywords.some(kw => msg.includes(kw))) {
        return knowledgeBase.thanks.responses.default + '\n\n' + getRatingPrompt();
    }
    
    // Check for complaints
    if (knowledgeBase.complaints.keywords.some(kw => msg.includes(kw))) {
        ticketNumber = 'ZM' + Math.floor(100000 + Math.random() * 900000);
        return `${knowledgeBase.complaints.responses.default}\n\nI've created ticket #${ticketNumber} for you. Our team will contact you within 24 hours.`;
    }
    
    // Check each category
    for (const [category, data] of Object.entries(knowledgeBase)) {
        if (data.keywords && data.keywords.some(kw => msg.includes(kw))) {
            // Check for specific sub-responses
            for (const [subKey, response] of Object.entries(data.responses)) {
                if (subKey !== 'default' && msg.includes(subKey)) {
                    return response;
                }
            }
            return data.responses.default;
        }
    }
    
    // Default fallback
    return "I understand you need help with that. Let me connect you with the right resources.\n\nCould you please provide more details about your issue? Or would you like me to:\n\n1. Create a support ticket\n2. Connect you with a human agent\n3. Show you our FAQ\n\nJust let me know!";
}

// Get rating prompt HTML
function getRatingPrompt() {
    return '<div class="rating-container">' +
           '<span style="font-size: 0.9em; margin-right: 10px;">Rate this conversation:</span>' +
           '<span class="rating-star" onclick="rateService(1)">⭐</span>' +
           '<span class="rating-star" onclick="rateService(2)">⭐</span>' +
           '<span class="rating-star" onclick="rateService(3)">⭐</span>' +
           '<span class="rating-star" onclick="rateService(4)">⭐</span>' +
           '<span class="rating-star" onclick="rateService(5)">⭐</span>' +
           '</div>';
}

// Rate service
function rateService(stars) {
    showNotification(`Thank you for rating us ${stars} stars! 🌟`);
    addMessage(`Thank you for your ${stars}-star rating! Your feedback helps us improve our service. Have a great day! 😊`, false);
}

// Send message
function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    addMessage(message, true);
    input.value = '';
    
    showTypingIndicator();
    
    setTimeout(() => {
        removeTypingIndicator();
        const response = getBotResponse(message);
        const needsFollowup = response.includes('support ticket') || response.includes('human agent');
        addMessage(response, false, needsFollowup);
    }, 1500);
}

// Send quick reply
function sendQuickReply(text) {
    const input = document.getElementById('chatInput');
    input.value = text;
    sendMessage();
}

// Quick action buttons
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

// Handle attachment
function handleAttachment() {
    showNotification('📎 Attachment feature - Upload screenshots or documents to help us assist you better!');
    addMessage("You can describe your issue, and if needed, our support team can request documents via email. What would you like to share?", false);
}

// Show notification
function showNotification(text) {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    notificationText.textContent = text;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Enter key to send message
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Show initial tip after 5 seconds
    setTimeout(() => {
        showNotification('💡 Tip: Use quick action buttons on the left for faster support!');
    }, 5000);
});