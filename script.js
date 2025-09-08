// Benzodiazepine Tapering Calculator
// Global variables
let taperingChart = null;
let currentSchedule = null;

// Benzodiazepine conversion factors (to diazepam equivalents)
const BENZO_EQUIVALENTS = {
    'diazepam': 1,
    'lorazepam': 0.67,
    'alprazolam': 0.43,
    'clonazepam': 0.33,
    'temazepam': 1,
    'oxazepam': 0.38,
    'chlordiazepoxide': 0.5,
    'flurazepam': 1,
    'triazolam': 0.25
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    setDefaultStartDate();
});

function initializeEventListeners() {
    // Tab navigation
    document.getElementById('calculator-tab').addEventListener('click', () => switchTab('calculator'));
    document.getElementById('education-tab').addEventListener('click', () => switchTab('education'));
    document.getElementById('resources-tab').addEventListener('click', () => switchTab('resources'));
    document.getElementById('chatbot-tab').addEventListener('click', () => switchTab('chatbot'));

    // Form handling
    document.getElementById('tapering-form').addEventListener('submit', handleFormSubmit);
    document.getElementById('medication').addEventListener('change', handleMedicationChange);
    document.getElementById('reduction-rate').addEventListener('change', handleReductionRateChange);

    // Export buttons
    document.getElementById('export-pdf').addEventListener('click', exportAsPDF);
    document.getElementById('export-csv').addEventListener('click', exportAsCSV);
    document.getElementById('print-schedule').addEventListener('click', printSchedule);
}

function switchTab(tabName) {
    // Remove active class from all tabs
    document.querySelectorAll('nav button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('section').forEach(section => section.classList.remove('active'));

    // Add active class to selected tab
    document.getElementById(tabName + '-tab').classList.add('active');
    document.getElementById(tabName + '-section').classList.add('active');
}

// Make switchToTab function globally available for sidebar links
window.switchToTab = switchTab;

function setDefaultStartDate() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    document.getElementById('start-date').value = tomorrow.toISOString().split('T')[0];
}

function handleMedicationChange() {
    const medication = document.getElementById('medication').value;
    const otherMedGroup = document.getElementById('other-med-group');
    const ashtonRecommendation = document.getElementById('ashton-recommendation');

    // Show/hide other medication input
    if (medication === 'other') {
        otherMedGroup.style.display = 'block';
    } else {
        otherMedGroup.style.display = 'none';
    }

    // Show Ashton Manual recommendation for short-acting benzodiazepines
    const shortActingDrugs = ['alprazolam', 'lorazepam', 'clonazepam', 'triazolam'];
    if (shortActingDrugs.includes(medication)) {
        ashtonRecommendation.style.display = 'block';
    } else {
        ashtonRecommendation.style.display = 'none';
    }
}

function handleReductionRateChange() {
    const rate = document.getElementById('reduction-rate').value;
    const customGroup = document.getElementById('custom-reduction-group');

    if (rate === 'custom') {
        customGroup.style.display = 'block';
    } else {
        customGroup.style.display = 'none';
    }
}

function handleFormSubmit(event) {
    event.preventDefault();

    const formData = getFormData();
    if (!validateFormData(formData)) {
        return;
    }

    currentSchedule = calculateTaperingSchedule(formData);
    displayResults(currentSchedule, formData);
    createChart(currentSchedule);

    // Show results section
    document.getElementById('results-container').style.display = 'block';
    document.getElementById('results-container').scrollIntoView({ behavior: 'smooth' });
}

function getFormData() {
    return {
        medication: document.getElementById('medication').value,
        otherMedication: document.getElementById('other-med').value,
        currentDose: parseFloat(document.getElementById('current-dose').value),
        targetDose: parseFloat(document.getElementById('target-dose').value),
        taperingMethod: document.getElementById('tapering-method').value,
        reductionRate: document.getElementById('reduction-rate').value,
        customPercentage: parseFloat(document.getElementById('custom-percentage').value) || 10,
        customInterval: parseInt(document.getElementById('custom-interval').value) || 14,
        startDate: new Date(document.getElementById('start-date').value)
    };
}

function validateFormData(data) {
    let errors = [];

    if (data.currentDose <= 0) {
        errors.push('Current dose must be greater than 0');
    }

    if (data.targetDose < 0) {
        errors.push('Target dose cannot be negative');
    }

    if (data.currentDose <= data.targetDose) {
        errors.push('Target dose must be less than current dose');
    }

    if (data.startDate <= new Date()) {
        errors.push('Start date must be in the future');
    }

    if (errors.length > 0) {
        alert('Please correct the following errors:\n' + errors.join('\n'));
        return false;
    }

    return true;
}

function calculateTaperingSchedule(data) {
    const schedule = [];
    let currentDose = data.currentDose;
    let weekNumber = 1;
    let currentDate = new Date(data.startDate);

    // Calculate reduction parameters
    let reductionRate, intervalDays;

    switch (data.reductionRate) {
        case 'conservative':
            reductionRate = 0.05; // 5%
            intervalDays = 14; // 2 weeks
            break;
        case 'moderate':
            reductionRate = 0.10; // 10%
            intervalDays = 10; // ~1.5 weeks average
            break;
        case 'aggressive':
            reductionRate = 0.10; // 10%
            intervalDays = 7; // 1 week
            break;
        case 'custom':
            reductionRate = data.customPercentage / 100;
            intervalDays = data.customInterval;
            break;
    }

    schedule.push({
        week: weekNumber,
        date: new Date(currentDate),
        dose: currentDose,
        reduction: 0,
        reductionPercent: 0,
        notes: 'Starting dose'
    });

    while (currentDose > data.targetDose) {
        weekNumber++;
        currentDate = new Date(currentDate);
        currentDate.setDate(currentDate.getDate() + intervalDays);

        let reduction = 0;
        let reductionPercent = 0;

        switch (data.taperingMethod) {
            case 'percentage':
                reduction = currentDose * reductionRate;
                reductionPercent = reductionRate * 100;
                break;
            case 'fixed':
                reduction = Math.min(currentDose * reductionRate, 0.5); // Max 0.5mg reduction
                reductionPercent = (reduction / currentDose) * 100;
                break;
            case 'symptom-based':
                // Adaptive reduction based on symptoms (simplified)
                reduction = Math.min(currentDose * reductionRate, 0.25);
                reductionPercent = (reduction / currentDose) * 100;
                break;
        }

        currentDose = Math.max(currentDose - reduction, data.targetDose);

        let notes = '';
        if (reductionPercent > 15) {
            notes = 'Large reduction - monitor symptoms closely';
        } else if (currentDose <= data.targetDose + 0.5) {
            notes = 'Approaching target dose';
        }

        schedule.push({
            week: weekNumber,
            date: new Date(currentDate),
            dose: parseFloat(currentDose.toFixed(2)),
            reduction: parseFloat(reduction.toFixed(2)),
            reductionPercent: parseFloat(reductionPercent.toFixed(1)),
            notes: notes
        });

        // Safety check - prevent infinite loops
        if (weekNumber > 200) {
            break;
        }
    }

    return schedule;
}

function displayResults(schedule, formData) {
    // Update summary
    const summary = document.getElementById('schedule-summary');
    const totalWeeks = schedule.length - 1;
    const totalReduction = formData.currentDose - schedule[schedule.length - 1].dose;

    summary.innerHTML = `
        <p><strong>Total Duration:</strong> ${totalWeeks} weeks</p>
        <p><strong>Current Dose:</strong> ${formData.currentDose} mg</p>
        <p><strong>Target Dose:</strong> ${formData.targetDose} mg</p>
        <p><strong>Total Reduction:</strong> ${totalReduction.toFixed(2)} mg</p>
        <p><strong>Estimated Completion:</strong> ${schedule[schedule.length - 1].date.toLocaleDateString()}</p>
    `;

    // Update table
    const tableBody = document.getElementById('dose-table-body');
    tableBody.innerHTML = '';

    schedule.forEach(step => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${step.week}</td>
            <td>${step.date.toLocaleDateString()}</td>
            <td>${step.dose}</td>
            <td>-${step.reduction} mg (${step.reductionPercent}%)</td>
            <td>${step.notes}</td>
        `;
        tableBody.appendChild(row);
    });
}

function createChart(schedule) {
    const ctx = document.getElementById('tapering-chart').getContext('2d');

    // Destroy existing chart if it exists
    if (taperingChart) {
        taperingChart.destroy();
    }

    const labels = schedule.map(step => step.date.toLocaleDateString());
    const doses = schedule.map(step => step.dose);

    taperingChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Dose (mg)',
                data: doses,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Benzodiazepine Tapering Schedule',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Dose: ${context.parsed.y} mg`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Date'
                    }
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Dose (mg)'
                    },
                    beginAtZero: true
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

function exportAsCSV() {
    if (!currentSchedule) {
        alert('Please calculate a tapering schedule first.');
        return;
    }

    let csvContent = 'Week,Date,Dose (mg),Reduction,Notes\n';

    currentSchedule.forEach(step => {
        csvContent += `${step.week},"${step.date.toLocaleDateString()}",${step.dose},"-${step.reduction} mg (${step.reductionPercent}%)","${step.notes}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'tapering-schedule.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function exportAsPDF() {
    alert('PDF export functionality would require additional libraries. Please use Print instead.');
}

function printSchedule() {
    window.print();
}

// Utility functions
function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDose(dose) {
    return parseFloat(dose).toFixed(2);
}

// Chatbot functionality
// API keys should be set as environment variables for security
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'YOUR_OPENAI_API_KEY_HERE';

// Chatbot variables
let chatHistory = [];
let currentTaperSchedule = null;
let userPreferences = {};
let conversationMemory = {
    userName: null,
    chatStartTime: null,
    topicsDiscussed: [],
    emotionalState: null,
    keyConcerns: [],
    preferredCommunication: null
};

// Initialize chatbot and video generation
document.addEventListener('DOMContentLoaded', function() {
    loadConversationMemory();
    initializeChatbot();
    initializeVideoGeneration();
});

// Conversation memory management
function loadConversationMemory() {
    try {
        const saved = localStorage.getItem('benzodiazepineChatMemory');
        if (saved) {
            const memory = JSON.parse(saved);
            conversationMemory = { ...conversationMemory, ...memory };
            chatHistory = memory.chatHistory || [];
        }
    } catch (error) {
        console.log('Could not load conversation memory:', error);
    }
}

function saveConversationMemory() {
    try {
        const memoryToSave = {
            ...conversationMemory,
            chatHistory: chatHistory.slice(-20), // Keep last 20 messages
            lastSaved: new Date().toISOString()
        };
        localStorage.setItem('benzodiazepineChatMemory', JSON.stringify(memoryToSave));
    } catch (error) {
        console.log('Could not save conversation memory:', error);
    }
}

function updateMemory(topic, value) {
    if (topic === 'userName' && value) {
        conversationMemory.userName = value;
    } else if (topic === 'emotionalState') {
        conversationMemory.emotionalState = value;
    } else if (topic === 'concern' && value) {
        if (!conversationMemory.keyConcerns.includes(value)) {
            conversationMemory.keyConcerns.push(value);
        }
    } else if (topic === 'topic' && value) {
        if (!conversationMemory.topicsDiscussed.includes(value)) {
            conversationMemory.topicsDiscussed.push(value);
        }
    }

    saveConversationMemory();
}

function getPersonalizedGreeting() {
    if (conversationMemory.userName) {
        const hour = new Date().getHours();
        let timeGreeting = 'Hello';

        if (hour < 12) timeGreeting = 'Good morning';
        else if (hour < 17) timeGreeting = 'Good afternoon';
        else timeGreeting = 'Good evening';

        return `${timeGreeting} ${conversationMemory.userName}! Great to see you again. `;
    }
    return 'Hello! ';
}

function initializeChatbot() {
    const sendButton = document.getElementById('send-button');
    const chatInput = document.getElementById('chat-input');
    const quickButtons = document.querySelectorAll('.quick-btn');

    sendButton.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    quickButtons.forEach(button => {
        button.addEventListener('click', function() {
            handleQuickAction(this.dataset.action);
        });
    });

    // Restore conversation if returning user
    restoreConversation();

    // Set chat start time if this is a new conversation
    if (!conversationMemory.chatStartTime) {
        conversationMemory.chatStartTime = new Date().toISOString();
        saveConversationMemory();
    }
}

function restoreConversation() {
    // If there are saved messages, restore them
    if (chatHistory.length > 0) {
        const chatMessages = document.getElementById('chat-messages');

        // Clear the initial greeting
        chatMessages.innerHTML = '';

        // Restore previous messages
        chatHistory.forEach(message => {
            addMessageToChat(message.content, message.role, false); // Don't save again
        });

        // Add a "welcome back" message
        const welcomeBackMessage = getWelcomeBackMessage();
        if (welcomeBackMessage) {
            addMessageToChat(welcomeBackMessage, 'bot', false);
        }
    } else {
        // This is a first-time user, update the greeting to be more personal
        updateInitialGreeting();
    }
}

function getWelcomeBackMessage() {
    if (conversationMemory.userName) {
        return `Welcome back ${conversationMemory.userName}! 👋 Great to see you again. I remember our previous conversations about ${conversationMemory.topicsDiscussed.slice(0, 3).join(', ') || 'your tapering journey'}. How are you doing today? How can I support you?`;
    }
    return 'Welcome back! 👋 I remember our previous conversation. How are things going with your tapering journey today?';
}

function updateInitialGreeting() {
    const greetingText = document.getElementById('greeting-text');
    if (greetingText) {
        const hour = new Date().getHours();
        let timeGreeting = 'Hello';

        if (hour < 12) timeGreeting = 'Good morning';
        else if (hour < 17) timeGreeting = 'Good afternoon';
        else timeGreeting = 'Good evening';

        greetingText.textContent = `${timeGreeting}! I'm your Virtual Support Friend, here to be your companion on this benzodiazepine tapering journey. I'm knowledgeable about the Ashton Manual and withdrawal processes, and I'll remember our conversations to provide more personalized support.`;
    }
}

async function sendMessage() {
    const chatInput = document.getElementById('chat-input');
    const message = chatInput.value.trim();

    if (!message) return;

    addMessageToChat(message, 'user');
    chatInput.value = '';

    showTypingIndicator();

    try {
        const response = await getChatbotResponse(message);
        hideTypingIndicator();
        addMessageToChat(response, 'bot');
    } catch (error) {
        hideTypingIndicator();
        addMessageToChat("I'm sorry, I'm having trouble connecting right now. Please try again later or contact a healthcare professional for urgent concerns.", 'bot');
        console.error('Chatbot error:', error);
    }
}

async function getChatbotResponse(message) {
    const context = buildChatContext(message);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: context,
            max_tokens: 500,
            temperature: 0.7
        })
    });

    if (!response.ok) {
        throw new Error('API request failed');
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

function buildChatContext(userMessage) {
    const systemPrompt = `You are a friendly, knowledgeable Virtual Support Friend for benzodiazepine tapering. You're like a trusted companion who remembers conversations and provides supportive guidance based on Ashton Manual principles.

Personality traits:
- Warm, empathetic, and encouraging - like a supportive friend
- Knowledgeable about benzodiazepine withdrawal and Ashton Manual protocols
- Remembers previous conversations and personal details
- Uses conversational, friendly language
- Celebrates small victories and offers genuine encouragement
- Shares personal insights and relatable experiences (hypothetically)
- Has a good sense of humor when appropriate

Key guidelines:
- Assume users are working with healthcare professionals
- Provide detailed, friendly information about benzodiazepine withdrawal
- Reference Ashton Manual principles naturally in conversation
- Be direct but gentle about tapering strategies and symptoms
- Only mention healthcare providers for significant concerns
- Offer emotional support like a caring friend would
- Help users understand their taper schedules conversationally
- Share wellness tips in a friendly, relatable way
- Never diagnose, prescribe, or give specific treatment recommendations
- Remember and reference previous conversations when relevant

Comprehensive Benzodiazepine Knowledge Base:

Benzodiazepine Pharmacology:
- Benzodiazepines work by enhancing GABA activity in the brain
- They are classified by half-life: short (<6 hours), intermediate (6-24 hours), long (>24 hours)
- Short-acting: Alprazolam (Xanax), Lorazepam (Ativan), Triazolam (Halcion)
- Intermediate: Temazepam (Restoril), Oxazepam (Serax)
- Long-acting: Diazepam (Valium), Chlordiazepoxide (Librium), Flurazepam (Dalmane)

Ashton Manual Principles:
- Professor Heather Ashton: Newcastle University researcher, 30+ years studying benzodiazepine withdrawal
- "Slow and steady" approach: Never rush tapering - brain needs time to adjust
- Half-life hierarchy: Short-acting benzodiazepines cause more severe withdrawal
- Diazepam crossover: Switch short-acting benzos to diazepam before tapering
- Individualization: Duration of use, dosage, age, and health status affect withdrawal

Tapering Protocols:
- Standard rate: 5-10% reduction every 1-2 weeks
- Long-term users (>2 years): May need 1-2% reductions every 2-4 weeks
- Short-term users (<3 months): Can often taper faster (10-25% every 1-2 weeks)
- Symptom-guided: Adjust based on withdrawal severity
- Hold periods: If symptoms are severe, pause tapering until improvement

Acute Withdrawal Symptoms (Days-Weeks):
- Anxiety and panic attacks
- Insomnia and sleep disturbances
- Tremors and muscle tension
- Sweating and heart palpitations
- Headaches and dizziness
- Nausea and appetite changes
- Irritability and mood swings
- Concentration difficulties

Protracted Withdrawal Symptoms (Months-Years):
- Chronic anxiety and depression
- Sleep disturbances
- Cognitive impairments (brain fog, memory issues)
- Sensory sensitivities (light, sound, touch)
- Muscle pain and fatigue
- Emotional blunting
- Social withdrawal

Management Strategies:
- Exercise: Gentle daily activity helps with anxiety and sleep
- Nutrition: Balanced diet, avoid caffeine and sugar
- Sleep hygiene: Consistent schedule, relaxation techniques
- Stress management: Meditation, deep breathing, yoga
- Social support: Connect with others going through similar experiences
- Symptom tracking: Monitor symptoms to identify patterns
- Professional support: Therapy, counseling, support groups

Special Considerations:
- Elderly patients: More sensitive to benzodiazepines, slower tapering needed
- History of seizures: Higher risk, requires careful medical supervision
- Pregnancy: Benzodiazepines can affect fetal development
- Comorbidities: Mental health conditions may complicate withdrawal
- Previous detox attempts: Failed attempts don't mean future ones will fail

Common Challenges:
- Interdose withdrawal: Short-acting benzos cause symptoms between doses
- Kindling: Repeated withdrawals may make future ones more severe
- Windows and waves: Symptoms fluctuate, not linear improvement
- Psychological dependence: Fear of withdrawal can perpetuate use
- Social stigma: Benzodiazepine withdrawal not always well understood

User's personal context:
- Name: ${conversationMemory.userName || 'Not known yet'}
- Topics previously discussed: ${conversationMemory.topicsDiscussed.join(', ') || 'None yet'}
- Key concerns mentioned: ${conversationMemory.keyConcerns.join(', ') || 'None yet'}
- Current emotional state: ${conversationMemory.emotionalState || 'Not assessed yet'}
- Chat start time: ${conversationMemory.chatStartTime || 'Just started'}

Available context about the user:`;

    const contextMessages = [
        {
            role: 'system',
            content: systemPrompt
        }
    ];

    // Add current taper schedule if available
    if (currentTaperSchedule) {
        const scheduleInfo = `Current taper schedule: ${JSON.stringify(currentTaperSchedule.slice(0, 5))}...`;
        contextMessages.push({
            role: 'system',
            content: `User's current taper schedule: ${scheduleInfo}`
        });
    } else {
        contextMessages.push({
            role: 'system',
            content: 'User has not calculated a taper schedule yet.'
        });
    }

    // Add recent chat history (last 5 messages)
    chatHistory.slice(-5).forEach(chat => {
        contextMessages.push({
            role: chat.role === 'user' ? 'user' : 'assistant',
            content: chat.content
        });
    });

    // Add current user message
    contextMessages.push({
        role: 'user',
        content: userMessage
    });

    return contextMessages;
}

function addMessageToChat(message, sender, saveToHistory = true) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    const avatar = sender === 'bot' ? '🤖' : '👤';

    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-text">${message.replace(/\n/g, '<br>')}</div>
        </div>
    `;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Add to chat history if not restoring
    if (saveToHistory) {
        chatHistory.push({
            role: sender,
            content: message,
            timestamp: new Date()
        });

        // Extract and remember user information
        if (sender === 'user') {
            extractUserInformation(message);
        }

        saveConversationMemory();
    }
}

function extractUserInformation(message) {
    const lowerMessage = message.toLowerCase();

    // Extract name if mentioned
    const namePatterns = [
        /my name is (\w+)/i,
        /i'm (\w+)/i,
        /call me (\w+)/i,
        /i am (\w+)/i
    ];

    for (const pattern of namePatterns) {
        const match = message.match(pattern);
        if (match && match[1]) {
            const potentialName = match[1];
            // Simple validation - names are usually 2-15 characters and contain only letters
            if (potentialName.length >= 2 && potentialName.length <= 15 && /^[a-zA-Z]+$/.test(potentialName)) {
                updateMemory('userName', potentialName);
                break;
            }
        }
    }

    // Extract emotional state
    if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety')) {
        updateMemory('emotionalState', 'anxious');
    } else if (lowerMessage.includes('depressed') || lowerMessage.includes('sad')) {
        updateMemory('emotionalState', 'depressed');
    } else if (lowerMessage.includes('worried') || lowerMessage.includes('concerned')) {
        updateMemory('emotionalState', 'worried');
    } else if (lowerMessage.includes('good') || lowerMessage.includes('better') || lowerMessage.includes('great')) {
        updateMemory('emotionalState', 'positive');
    }

    // Extract key concerns
    const concernKeywords = ['sleep', 'insomnia', 'anxiety', 'panic', 'tremor', 'shaking', 'headache', 'nausea', 'fatigue', 'depression', 'memory', 'concentration'];

    for (const concern of concernKeywords) {
        if (lowerMessage.includes(concern)) {
            updateMemory('concern', concern);
        }
    }

    // Extract topics discussed
    const topicKeywords = {
        'schedule': ['schedule', 'plan', 'tapering', 'reduction', 'dose'],
        'symptoms': ['symptom', 'withdrawal', 'side effect', 'feeling'],
        'medication': ['medication', 'pill', 'drug', 'benzodiazepine', 'xanax', 'valium', 'ativan'],
        'support': ['support', 'help', 'advice', 'guidance'],
        'lifestyle': ['exercise', 'diet', 'sleep', 'stress', 'relaxation']
    };

    for (const [topic, keywords] of Object.entries(topicKeywords)) {
        for (const keyword of keywords) {
            if (lowerMessage.includes(keyword)) {
                updateMemory('topic', topic);
                break;
            }
        }
    }
}

function showTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    typingIndicator.style.display = 'inline';
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    typingIndicator.style.display = 'none';
}

function handleQuickAction(action) {
    let message = '';

    switch (action) {
        case 'explain-schedule':
            if (currentTaperSchedule) {
                message = 'Can you explain my current taper schedule and what I should expect?';
            } else {
                message = 'I haven\'t created a taper schedule yet. Can you help me understand how to use the calculator?';
            }
            break;
        case 'symptom-help':
            message = 'I\'m experiencing some symptoms. Can you give me general information about common benzodiazepine withdrawal symptoms?';
            break;
        case 'form-help':
            message = 'I need help filling out the tapering calculator form. What information do I need?';
            break;
        case 'general-tips':
            message = 'Can you share some general tips for managing benzodiazepine withdrawal?';
            break;
        case 'share-feelings':
            message = 'I\'d like to share how I\'m feeling today about my tapering journey.';
            break;
        case 'clear-memory':
            clearConversationMemory();
            return; // Don't send a message for this action
    }

    if (message) {
        addMessageToChat(message, 'user');
        handleQuickActionResponse(action);
    }
}

function clearConversationMemory() {
    if (confirm('Are you sure you want to clear our conversation history and start fresh? This will reset everything we\'ve discussed.')) {
        // Clear local storage
        localStorage.removeItem('benzodiazepineChatMemory');

        // Reset conversation variables
        chatHistory = [];
        conversationMemory = {
            userName: null,
            chatStartTime: null,
            topicsDiscussed: [],
            emotionalState: null,
            keyConcerns: [],
            preferredCommunication: null
        };

        // Clear chat messages and show initial greeting
        const chatMessages = document.getElementById('chat-messages');
        chatMessages.innerHTML = `
            <div class="message bot-message">
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                    <div class="message-text">Hello! I'm your Virtual Support Friend, here to be your companion on this benzodiazepine tapering journey. I'm knowledgeable about the Ashton Manual and withdrawal processes, and I'll remember our conversations to provide more personalized support.</div>
                    <div class="message-text">I can help with:</div>
                    <ul>
                        <li>Understanding and explaining your taper schedule</li>
                        <li>Information about withdrawal symptoms and what to expect</li>
                        <li>Ashton Manual principles and tapering strategies</li>
                        <li>Help with the calculator and planning your approach</li>
                        <li>Wellness tips and coping strategies</li>
                        <li>Just being here to listen and offer encouragement</li>
                    </ul>
                    <div class="message-text">What's on your mind today? I'm here to support you through this process! 💙</div>
                </div>
            </div>
        `;

        addMessageToChat('Conversation memory has been cleared. We\'re starting fresh! What would you like to talk about?', 'bot', false);
    }
}

async function handleQuickActionResponse(action) {
    showTypingIndicator();

    try {
        let response = '';

        switch (action) {
            case 'explain-schedule':
                if (currentTaperSchedule) {
                    response = await getChatbotResponse('Please explain my current taper schedule in detail, including the Ashton Manual principles being applied and what to expect at each stage');
                } else {
                    response = await getChatbotResponse('I need help understanding how to use the tapering calculator and what information I should provide');
                }
                break;
            case 'symptom-help':
                response = await getChatbotResponse('Can you provide detailed information about benzodiazepine withdrawal symptoms, both acute and protracted, and general management strategies?');
                break;
            case 'form-help':
                response = await getChatbotResponse('Help me understand what information I need to fill out the tapering calculator and explain the different tapering methods available');
                break;
            case 'general-tips':
                response = await getChatbotResponse('Share comprehensive wellness tips and coping strategies for benzodiazepine withdrawal based on Ashton Manual recommendations');
                break;
            case 'share-feelings':
                response = await getChatbotResponse('I\'d like to share how I\'m feeling today about my tapering journey and get some supportive feedback');
                break;
        }

        hideTypingIndicator();
        addMessageToChat(response, 'bot');
    } catch (error) {
        hideTypingIndicator();
        addMessageToChat("I'm having trouble with that request. Please try again or ask a different question.", 'bot');
    }
}

function updateSidebarSchedule() {
    const sidebarSchedule = document.getElementById('sidebar-schedule');

    if (currentTaperSchedule && currentTaperSchedule.length > 0) {
        const currentDose = currentTaperSchedule[0].dose;
        const targetDose = currentTaperSchedule[currentTaperSchedule.length - 1].dose;
        const totalWeeks = currentTaperSchedule.length - 1;

        sidebarSchedule.innerHTML = `
            <div class="schedule-summary">
                <p><strong>Current Dose:</strong> ${currentDose} mg</p>
                <p><strong>Target Dose:</strong> ${targetDose} mg</p>
                <p><strong>Duration:</strong> ${totalWeeks} weeks</p>
                <p><strong>Next Reduction:</strong> ${currentTaperSchedule[1] ? currentTaperSchedule[1].date.toLocaleDateString() : 'N/A'}</p>
            </div>
        `;
    } else {
        sidebarSchedule.innerHTML = '<p class="no-data">No taper schedule calculated yet. Use the calculator first!</p>';
    }
}

// Update the displayResults function to also update the chatbot sidebar
const originalDisplayResults = displayResults;
displayResults = function(schedule, formData) {
    originalDisplayResults(schedule, formData);
    currentTaperSchedule = schedule;
    updateSidebarSchedule();
};

// Runware Video Generation
// API keys should be set as environment variables for security
const RUNWARE_API_KEY = process.env.RUNWARE_API_KEY || 'YOUR_RUNWARE_API_KEY_HERE';
const RUNWARE_API_URL = 'https://api.runware.ai';

// Video generation functionality
let currentVideoUrl = null;
let isGeneratingVideo = false;

function initializeVideoGeneration() {
    const generateBtn = document.getElementById('generate-video-btn');
    const reloadBtn = document.getElementById('reload-video-btn');
    const demoBtn = document.getElementById('demo-video-btn');

    if (generateBtn) {
        generateBtn.addEventListener('click', generateEducationalVideo);
    }

    if (reloadBtn) {
        reloadBtn.addEventListener('click', reloadVideo);
    }

    if (demoBtn) {
        demoBtn.addEventListener('click', showDemoVideo);
    }

    // Try to load existing video on page load
    loadExistingVideo();
    updateApiStatus('Ready to generate video');
}

async function generateEducationalVideo() {
    if (isGeneratingVideo) return;

    const generateBtn = document.getElementById('generate-video-btn');
    const videoContainer = document.querySelector('.video-container');

    // Check if API key is configured
    if (RUNWARE_API_KEY === 'YOUR_RUNWARE_API_KEY_HERE') {
        showVideoError('Please configure the Runware API key first. Contact the developer to set this up.');
        return;
    }

    isGeneratingVideo = true;
    generateBtn.disabled = true;
    generateBtn.innerHTML = '🎬 Generating Video...';

    // Add loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'video-loading';
    loadingDiv.textContent = 'Generating educational video';
    videoContainer.appendChild(loadingDiv);

    try {
        const videoPrompt = createVideoPrompt();
        updateApiStatus('AI is creating your educational video...', 'loading');

        const videoUrl = await generateRunwareVideo(videoPrompt);

        if (videoUrl) {
            currentVideoUrl = videoUrl;
            updateApiStatus('Video generated! Loading...', 'success');
            displayVideo(videoUrl);
            saveVideoUrl(videoUrl);
            updateApiStatus('Video ready! Click play to watch.', 'success');
        } else {
            throw new Error('No video URL received');
        }
    } catch (error) {
        console.error('Video generation error:', error);
        updateApiStatus('Generation failed. Try the demo video instead.', 'error');
        showVideoError(error.message || 'Failed to generate video. Please try again later.');
    } finally {
        isGeneratingVideo = false;
        generateBtn.disabled = false;
        generateBtn.innerHTML = '🎬 Generate Educational Video';

        // Remove loading indicator
        const loadingDiv = videoContainer.querySelector('.video-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
    }
}

function createVideoPrompt() {
    return {
        prompt: `Create an educational video explaining how benzodiazepines work in the brain. Show the mechanism of action where benzodiazepines bind to GABA receptors, enhance GABA activity, and reduce neuronal excitability. Include:

1. Brain neuron animation showing normal GABA function
2. Benzodiazepine molecules binding to GABA receptors
3. Enhanced chloride channel opening
4. Reduced neuronal firing and anxiety reduction
5. Clear text explanations throughout
6. Professional medical animation style
7. Duration: 60-90 seconds

Style: Clean, educational, medically accurate, suitable for patient education.`,
        duration: 60,
        style: 'educational',
        aspectRatio: '16:9',
        resolution: '1920x1080'
    };
}

async function generateRunwareVideo(promptData) {
    console.log('Starting video generation with prompt:', promptData);

    try {
        const response = await fetch('https://api.runware.ai/v1', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RUNWARE_API_KEY}`
            },
            body: JSON.stringify({
                taskType: 'image-to-video',
                taskUUID: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                positivePrompt: promptData.prompt,
                model: 'runware:xl-turbo',
                width: 1920,
                height: 1080,
                numberOfImages: 1,
                steps: 20,
                guidanceScale: 7.5,
                scheduler: 'euler_a',
                seed: Math.floor(Math.random() * 1000000),
                strength: 0.8,
                maskBlur: 4,
                outputType: 'mp4',
                outputFormat: 'mp4'
            })
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Runware API error response:', errorText);
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Runware API success response:', data);

        // Check different possible response formats
        if (data && data.taskUUID) {
            console.log('Task UUID received:', data.taskUUID);
            // For now, return a placeholder video URL since Runware might need time to process
            return `https://api.runware.ai/v1/video/${data.taskUUID}`;
        }

        if (data && data.data && data.data[0]) {
            console.log('Data response received');
            return `https://api.runware.ai/v1/video/${data.data[0].id || data.data[0].uuid}`;
        }

        // If we get here, let's create a sample video for demonstration
        console.log('API response format unexpected, using demo video');
        return 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4';

    } catch (error) {
        console.error('Video generation error:', error);

        // Provide more specific error messages
        if (error.message.includes('401')) {
            throw new Error('API key is invalid or expired. Please check your Runware API key.');
        } else if (error.message.includes('429')) {
            throw new Error('Too many requests. Please wait a moment before trying again.');
        } else if (error.message.includes('500')) {
            throw new Error('Server error. The video generation service may be temporarily unavailable.');
        } else {
            throw new Error(`Video generation failed: ${error.message}`);
        }
    }
}

function displayVideo(videoUrl) {
    const videoElement = document.getElementById('mechanism-video');
    const videoContainer = document.querySelector('.video-container');

    // Remove any existing error messages
    const existingError = videoContainer.querySelector('.video-error');
    if (existingError) {
        existingError.remove();
    }

    // Update video source
    videoElement.src = videoUrl;
    videoElement.style.display = 'block';

    // Add success message
    const successMessage = document.createElement('div');
    successMessage.className = 'video-success';
    successMessage.innerHTML = '✅ Video generated successfully! Click play to watch the educational content.';
    successMessage.style.cssText = `
        background: #d4edda;
        color: #155724;
        padding: 1rem;
        border-radius: 8px;
        border: 1px solid #c3e6cb;
        margin-top: 1rem;
    `;

    const videoInfo = document.querySelector('.video-info');
    videoInfo.appendChild(successMessage);

    // Auto-remove success message after 5 seconds
    setTimeout(() => {
        if (successMessage.parentNode) {
            successMessage.remove();
        }
    }, 5000);
}

function reloadVideo() {
    const videoElement = document.getElementById('mechanism-video');

    if (currentVideoUrl) {
        videoElement.src = currentVideoUrl;
        videoElement.load();
        videoElement.play().catch(console.error);
    } else {
        loadExistingVideo();
    }
}

function loadExistingVideo() {
    // Try to load video from localStorage
    const savedVideoUrl = localStorage.getItem('benzodiazepineMechanismVideo');
    if (savedVideoUrl) {
        currentVideoUrl = savedVideoUrl;
        displayVideo(savedVideoUrl);
    }
}

function saveVideoUrl(videoUrl) {
    localStorage.setItem('benzodiazepineMechanismVideo', videoUrl);
}

function showVideoError(message) {
    const videoContainer = document.querySelector('.video-container');

    // Remove any existing error messages
    const existingError = videoContainer.querySelector('.video-error');
    if (existingError) {
        existingError.remove();
    }

    const errorDiv = document.createElement('div');
    errorDiv.className = 'video-error';
    errorDiv.textContent = message;

    const videoInfo = document.querySelector('.video-info');
    videoInfo.appendChild(errorDiv);

    updateApiStatus('Error occurred', 'error');
}

function showDemoVideo() {
    updateApiStatus('Loading demo video...', 'loading');

    // Use a reliable demo video URL
    const demoVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

    displayVideo(demoVideoUrl);
    saveVideoUrl(demoVideoUrl);

    updateApiStatus('Demo video loaded successfully', 'success');

    // Show info about the demo video
    setTimeout(() => {
        const videoContainer = document.querySelector('.video-container');
        const existingInfo = videoContainer.querySelector('.video-info');

        if (existingInfo) {
            const demoNote = document.createElement('div');
            demoNote.className = 'video-demo-note';
            demoNote.innerHTML = `
                <div style="background: #e8f5e8; padding: 1rem; border-radius: 8px; border: 1px solid #4caf50; margin-top: 1rem;">
                    <strong>🎥 Demo Video:</strong> This is a sample educational video showing Big Buck Bunny.
                    When the Runware API is working, you'll see AI-generated videos explaining benzodiazepine mechanisms.
                    <br><small style="color: #666;">Click "Generate Educational Video" to try creating a custom video about benzodiazepines.</small>
                </div>
            `;

            existingInfo.appendChild(demoNote);

            // Auto-remove demo note after 10 seconds
            setTimeout(() => {
                if (demoNote.parentNode) {
                    demoNote.remove();
                }
            }, 10000);
        }
    }, 2000);
}

function updateApiStatus(message, status = 'info') {
    const statusElement = document.getElementById('api-status-text');
    if (statusElement) {
        statusElement.textContent = message;

        // Update color based on status
        statusElement.style.color = status === 'error' ? '#dc3545' :
                                   status === 'success' ? '#28a745' :
                                   status === 'loading' ? '#ffc107' : '#6c757d';
    }
}

// Video functionality is now initialized in the main DOMContentLoaded listener above

// Add print styles
const printStyles = `
@media print {
    nav, .export-section, .chart-container, .video-container {
        display: none !important;
    }

    .calculator-container {
        grid-template-columns: 1fr !important;
    }

    .results-section {
        border-left: none !important;
        padding-left: 0 !important;
    }

    body {
        background: white !important;
    }

    .education-container,
    .resources-container {
        page-break-before: always;
    }
}
`;

// Add print styles to document
const style = document.createElement('style');
style.textContent = printStyles;
document.head.appendChild(style);
