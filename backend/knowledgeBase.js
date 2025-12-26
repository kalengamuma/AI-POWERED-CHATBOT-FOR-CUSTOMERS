// backend/knowledgeBase.js

class KnowledgeBase {
    constructor() {
        this.conversationContext = [];
        this.userSessions = new Map(); // For multi-user support
        this.ticketCounter = 100000;
        
        this.knowledgeBase = {
            greeting: {
                keywords: ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening', 'sup', 'yo'],
                priority: 10,
                responses: {
                    default: "Hello! 👋 Welcome to Customer Support. How can I assist you today?",
                    followup: "Hello again! How else can I help you?",
                    timeBased: this.getTimeBasedGreeting()
                },
                followUpQuestions: [
                    "What can I help you with today?",
                    "Are you having any issues with your account or services?"
                ]
            },
            thanks: {
                keywords: ['thank', 'thanks', 'appreciate', 'grateful', 'helpful', 'great', 'awesome', 'perfect'],
                priority: 1,
                responses: {
                    default: "You're welcome! 😊 I'm glad I could help.",
                    withOffer: "You're welcome! Is there anything else I can assist you with today?"
                }
            },
            complaints: {
                keywords: ['complain', 'complaint', 'unhappy', 'disappointed', 'poor', 'bad', 'terrible', 'worst', 'angry', 'frustrated', 'upset'],
                priority: 9,
                responses: {
                    default: "I'm sorry to hear you're having a poor experience. I'll create a support ticket for you.",
                    urgent: "I understand this is frustrating. Let me escalate this immediately.",
                    resolved: "I'm sorry for the inconvenience. Let me help resolve this for you."
                },
                escalationLevels: {
                    low: 'ZM',
                    medium: 'ZME',
                    high: 'ZMURGENT'
                }
            },
            account: {
                keywords: ['account', 'login', 'password', 'username', 'profile', 'signup', 'register', 'sign in', 'log in', 'credentials', 'access', 'locked', 'suspended'],
                priority: 8,
                responses: {
                    default: "I can help with account issues. Are you having trouble with:",
                    options: [
                        "• Password reset",
                        "• Account access",
                        "• Profile updates",
                        "• Security concerns"
                    ]
                },
                subcategories: {
                    password: ['forgot password', 'reset password', 'change password', 'password reset'],
                    access: ['cant login', 'locked out', 'account locked', 'suspended account'],
                    security: ['hacked', 'security', 'unauthorized', 'breach']
                }
            },
            billing: {
                keywords: ['bill', 'payment', 'charge', 'invoice', 'refund', 'money', 'cost', 'price', 'fee', 'overcharge', 'billing', 'payment failed', 'transaction'],
                priority: 7,
                responses: {
                    default: "I can help with billing issues. Please specify:",
                    options: [
                        "• Unauthorized charges",
                        "• Payment failures",
                        "• Refund requests",
                        "• Invoice questions",
                        "• Pricing inquiries"
                    ]
                },
                paymentMethods: ['card', 'mobile money', 'bank transfer', 'cash']
            },
            technical: {
                keywords: ['not working', 'error', 'bug', 'broken', 'issue', 'problem', 'cant', 'unable', 'crash', 'slow', 'loading', 'down', 'offline', 'technical', 'glitch', 'freeze'],
                priority: 8,
                responses: {
                    default: "Let's troubleshoot your technical issue. Please describe:",
                    troubleshooting: [
                        "1. When did the issue start?",
                        "2. What device are you using?",
                        "3. Have you tried restarting the app?"
                    ]
                },
                severityLevels: ['low', 'medium', 'high', 'critical']
            },
            products: {
                keywords: ['product', 'service', 'features', 'what is', 'how does', 'available', 'offer', 'plan', 'package', 'subscription', 'tier', 'pricing'],
                priority: 5,
                responses: {
                    default: "I can explain our products and services. We offer:",
                    products: [
                        "• **Basic Plan** - Essential features for individuals",
                        "• **Business Plan** - Advanced tools for small businesses",
                        "• **Enterprise Plan** - Custom solutions for large organizations"
                    ],
                    ask: "Which product would you like to know more about?"
                }
            },
            location: {
                keywords: ['branch', 'location', 'address', 'where', 'nearest', 'office', 'atm', 'physical', 'store', 'outlet', 'visit us'],
                priority: 6,
                responses: {
                    default: "We have branches across Zambia. Which city are you in?",
                    cities: {
                        'lusaka': "We have 3 branches in Lusaka:\n1. Cairo Road Main Branch\n2. Manda Hill Branch\n3. Woodlands Branch",
                        'ndola': "We have 2 branches in Ndola:\n1. Town Centre Branch\n2. Northrise Branch",
                        'livingstone': "We have 1 branch in Livingstone on Mosi-oa-Tunya Road",
                        'kitwe': "We have 2 branches in Kitwe:\n1. Mukuba Mall Branch\n2. Chimwemwe Branch"
                    },
                    fallback: "We operate in major Zambian cities including Lusaka, Ndola, Livingstone, and Kitwe. Where are you located?"
                }
            },
            hours: {
                keywords: ['open', 'close', 'hours', 'operating', 'time', 'weekend', 'sunday', 'holiday', 'available'],
                priority: 5,
                responses: {
                    default: "Our operating hours are:\n• Weekdays: 8:00 AM - 5:00 PM\n• Saturdays: 9:00 AM - 1:00 PM\n• Sundays & Holidays: Closed"
                }
            },
            contact: {
                keywords: ['contact', 'phone', 'email', 'call', 'speak', 'human', 'agent', 'representative', 'support'],
                priority: 7,
                responses: {
                    default: "You can reach us through:\n📞 Phone: +260 211 123456\n✉️ Email: support@company.co.zm\n💬 Live Chat: Available on our website"
                }
            }
        };

        this.fallbackResponses = [
            "I'm not sure I understand. Could you rephrase your question?",
            "That's an interesting question. Let me connect you with a human agent who can help better.",
            "I need more details to help you properly. Could you elaborate on your issue?",
            "I'm still learning! For complex questions, please contact our support team directly.",
            "I don't have enough information about that. Would you like me to create a support ticket for you?"
        ];
    }

    getTimeBasedGreeting() {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning! 🌞 How can I assist you today?";
        if (hour < 18) return "Good afternoon! ☀️ How can I help you?";
        return "Good evening! 🌙 Welcome to customer support.";
    }

    generateTicketNumber(severity = 'low') {
        const prefix = this.knowledgeBase.complaints.escalationLevels[severity] || 'ZM';
        this.ticketCounter++;
        return `${prefix}${this.ticketCounter}`;
    }

    analyzeSentiment(message) {
        const positive = ['great', 'good', 'excellent', 'awesome', 'perfect', 'happy'];
        const negative = ['bad', 'terrible', 'worst', 'angry', 'frustrated', 'disappointed'];
        
        const words = message.toLowerCase().split(' ');
        let score = 0;
        
        words.forEach(word => {
            if (positive.includes(word)) score += 1;
            if (negative.includes(word)) score -= 1;
        });
        
        return score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral';
    }

    findBestMatch(message, userId = 'default') {
        const msg = message.toLowerCase();
        const matches = [];
        
        // Check all categories
        for (const [categoryName, category] of Object.entries(this.knowledgeBase)) {
            for (const keyword of category.keywords) {
                if (msg.includes(keyword)) {
                    matches.push({
                        category: categoryName,
                        keyword: keyword,
                        priority: category.priority,
                        index: msg.indexOf(keyword)
                    });
                }
            }
        }
        
        // Sort by priority and match position
        matches.sort((a, b) => {
            if (a.priority !== b.priority) return b.priority - a.priority;
            return a.index - b.index;
        });
        
        return matches.length > 0 ? matches[0].category : null;
    }

    getContextualResponse(category, message, userId = 'default') {
        const sentiment = this.analyzeSentiment(message);
        const categoryData = this.knowledgeBase[category];
        
        // Store user session
        if (!this.userSessions.has(userId)) {
            this.userSessions.set(userId, {
                history: [],
                lastCategory: null,
                ticketCreated: false
            });
        }
        
        const userSession = this.userSessions.get(userId);
        userSession.history.push({ message, category, timestamp: new Date() });
        userSession.lastCategory = category;
        
        // Handle specific categories
        switch(category) {
            case 'greeting':
                const hasGreeted = userSession.history.some(h => 
                    h.category === 'greeting' && 
                    (new Date() - h.timestamp) < 300000 // 5 minutes
                );
                return hasGreeted ? 
                    categoryData.responses.followup : 
                    categoryData.responses.timeBased;
                
            case 'complaints':
                const severity = sentiment === 'negative' ? 'high' : 'medium';
                const ticketNumber = this.generateTicketNumber(severity);
                userSession.ticketCreated = true;
                
                let response = sentiment === 'negative' ? 
                    categoryData.responses.urgent : 
                    categoryData.responses.default;
                
                return `${response}\n\n📋 Ticket #${ticketNumber} has been created.\n⏰ Estimated response time: ${severity === 'high' ? '2 hours' : '24 hours'}\n📧 Updates will be sent to your registered email.`;
                
            case 'location':
                // Check for city mentions
                for (const [city, response] of Object.entries(categoryData.responses.cities)) {
                    if (message.toLowerCase().includes(city)) {
                        return response + "\n\n📍 GPS Coordinates available upon request.";
                    }
                }
                return categoryData.responses.fallback;
                
            case 'account':
            case 'billing':
                return categoryData.responses.default + "\n" + 
                       categoryData.responses.options.join('\n');
                
            case 'technical':
                return categoryData.responses.default + "\n\n" + 
                       categoryData.responses.troubleshooting.join('\n');
                
            case 'products':
                return categoryData.responses.default + "\n" + 
                       categoryData.responses.products.join('\n') + "\n\n" + 
                       categoryData.responses.ask;
                
            default:
                return categoryData.responses.default;
        }
    }

    getBotResponse(userMessage, userId = 'default') {
        if (!userMessage || typeof userMessage !== 'string' || userMessage.trim().length === 0) {
            return "I didn't receive your message. Could you please repeat?";
        }
        
        const message = userMessage.toLowerCase().trim();
        this.conversationContext.push({
            user: userId,
            message,
            timestamp: new Date()
        });
        
        // Keep context manageable
        if (this.conversationContext.length > 100) {
            this.conversationContext = this.conversationContext.slice(-50);
        }
        
        // Find the best matching category
        const bestCategory = this.findBestMatch(message, userId);
        
        if (bestCategory) {
            return this.getContextualResponse(bestCategory, message, userId);
        }
        
        // Fallback with variety
        const randomIndex = Math.floor(Math.random() * this.fallbackResponses.length);
        return this.fallbackResponses[randomIndex];
    }

    getUserHistory(userId) {
        return this.userSessions.get(userId)?.history || [];
    }

    clearUserSession(userId) {
        this.userSessions.delete(userId);
    }

    addToKnowledgeBase(category, data) {
        if (!this.knowledgeBase[category]) {
            this.knowledgeBase[category] = data;
        } else {
            // Merge existing data
            Object.assign(this.knowledgeBase[category], data);
        }
    }

    exportKnowledgeBase() {
        return {
            categories: Object.keys(this.knowledgeBase),
            totalKeywords: Object.values(this.knowledgeBase)
                .reduce((sum, cat) => sum + cat.keywords.length, 0),
            lastUpdated: new Date().toISOString()
        };
    }
}

// Singleton instance
const knowledgeBaseInstance = new KnowledgeBase();

// Export functions
module.exports = {
    getBotResponse: (message, userId) => knowledgeBaseInstance.getBotResponse(message, userId),
    getUserHistory: (userId) => knowledgeBaseInstance.getUserHistory(userId),
    clearUserSession: (userId) => knowledgeBaseInstance.clearUserSession(userId),
    addToKnowledgeBase: (category, data) => knowledgeBaseInstance.addToKnowledgeBase(category, data),
    exportKnowledgeBase: () => knowledgeBaseInstance.exportKnowledgeBase(),
    analyzeSentiment: (message) => knowledgeBaseInstance.analyzeSentiment(message),
    generateTicketNumber: (severity) => knowledgeBaseInstance.generateTicketNumber(severity)
};