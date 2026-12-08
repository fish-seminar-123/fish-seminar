let socket;
let currentQuestion = null;
let userName = '';
let hasAnswered = false;
let chatOpen = false;

// اتصال به سرور و ورود به سمینار
function joinSeminar() {
    const nameInput = document.getElementById('userName');
    const name = nameInput.value.trim();
    
    if (!name) {
        showError('لطفاً نام خود را وارد کنید', 'loginError');
        return;
    }
    
    userName = name;
    
    // اتصال به Socket.IO
    socket = io();
    
    // ارسال درخواست ورود
    socket.emit('join', { name: userName });
    
    // دریافت تایید ورود
    socket.on('joined', (data) => {
        document.getElementById('loginOverlay').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        document.getElementById('displayName').textContent = data.name;
        
        if (data.currentQuestion >= 0 && data.question) {
            showQuestion(data.question, data.currentQuestion);
            if (!data.isActive) {
                showStatus('⏸️ منتظر بمانید، مدیر به زودی اجازه پاسخ می‌دهد');
            }
        }
        
        showNotification(`خوش آمدید ${data.name}! 🎉`, 'success');
    });
    
    // دریافت سوال جدید
    socket.on('new-question', (data) => {
        hasAnswered = false;
        showQuestion(data.question, data.questionNumber - 1);
        showNotification('سوال جدید! می‌توانید پاسخ دهید 📝', 'info');
        
        // مخفی کردن چت
        hideChatButton();
    });
    
    // توقف پاسخ‌دهی
    socket.on('answering-stopped', (data) => {
        document.getElementById('submitBtn').disabled = true;
        const options = document.querySelectorAll('.option-btn');
        options.forEach(btn => btn.disabled = true);
        showStatus('⏸️ زمان پاسخ‌دهی تمام شد. منتظر سوال بعدی باشید');
        showNotification(data.message, 'warning');
        
        // نمایش چت
        showChatButton();
        document.getElementById('questionSection').style.display = 'none';
    });
    
    // شروع پاسخ‌دهی
    socket.on('answering-started', (data) => {
        if (!hasAnswered) {
            document.getElementById('submitBtn').disabled = false;
            const options = document.querySelectorAll('.option-btn');
            options.forEach(btn => btn.disabled = false);
            showStatus('✅ می‌توانید پاسخ دهید');
        }
        showNotification(data.message, 'success');
        
        // مخفی کردن چت
        hideChatButton();
        document.getElementById('questionSection').style.display = 'block';
    });
    
    // تایید ثبت پاسخ
    socket.on('answer-recorded', (data) => {
        hasAnswered = true;
        document.getElementById('submitBtn').disabled = true;
        const options = document.querySelectorAll('.option-btn');
        options.forEach(btn => btn.disabled = true);
        
        const statusDiv = document.getElementById('answerStatus');
        statusDiv.innerHTML = `<div class="success-message">✅ پاسخ شما ثبت شد! منتظر سوال بعدی باشید</div>`;
        showNotification(data.message, 'success');
    });
    
    // ریست سمینار
    socket.on('seminar-reset', (data) => {
        hasAnswered = false;
        document.getElementById('questionSection').style.display = 'none';
        document.getElementById('finalSection').style.display = 'none';
        hideChatButton();
        showStatus('⏳ در انتظار شروع سمینار...');
        showNotification(data.message, 'info');
    });
    
    // خطاها
    socket.on('error', (data) => {
        showNotification(data.message, 'error');
    });
}

// نمایش سوال
function showQuestion(question, questionIndex) {
    currentQuestion = question;
    
    // بررسی اینکه آیا همه سوالات تمام شده
    const totalQuestions = 4; // تعداد کل سوالات
    if (questionIndex >= totalQuestions - 1) {
        // بعد از آخرین سوال، نتیجه نهایی را نشان بده
        setTimeout(() => {
            document.getElementById('questionSection').style.display = 'none';
            document.getElementById('finalSection').style.display = 'block';
        }, 3000);
    }
    
    document.getElementById('statusBox').style.display = 'none';
    document.getElementById('questionSection').style.display = 'block';
    
    document.getElementById('questionNumber').textContent = `سوال ${questionIndex + 1}`;
    document.getElementById('questionText').textContent = question.text;
    
    // پاک کردن وضعیت قبلی
    document.getElementById('answerStatus').innerHTML = '';
    
    if (question.type === 'text') {
        // سوال متنی
        document.getElementById('textAnswer').style.display = 'block';
        document.getElementById('choiceAnswer').style.display = 'none';
        document.getElementById('answerText').value = '';
        
        if (question.hint) {
            document.getElementById('questionText').innerHTML += `<br><small style="color: #666;">💡 ${question.hint}</small>`;
        }
    } else if (question.type === 'choice') {
        // سوال چندگزینه‌ای
        document.getElementById('textAnswer').style.display = 'none';
        document.getElementById('choiceAnswer').style.display = 'block';
        
        const optionsHtml = question.options.map((opt, idx) => 
            `<button class="option-btn" onclick="selectOption('${opt}')">${opt}</button>`
        ).join('');
        
        document.getElementById('choiceAnswer').innerHTML = optionsHtml;
    }
}

// انتخاب گزینه
function selectOption(answer) {
    if (hasAnswered) {
        showNotification('شما قبلاً پاسخ داده‌اید', 'warning');
        return;
    }
    
    socket.emit('submit-answer', { answer: answer });
}

// ارسال پاسخ متنی
function submitAnswer() {
    if (hasAnswered) {
        showNotification('شما قبلاً پاسخ داده‌اید', 'warning');
        return;
    }
    
    const answer = document.getElementById('answerText').value.trim();
    
    if (!answer) {
        showNotification('لطفاً پاسخ خود را بنویسید', 'warning');
        return;
    }
    
    socket.emit('submit-answer', { answer: answer });
}

// نمایش وضعیت
function showStatus(message) {
    const statusBox = document.getElementById('statusBox');
    statusBox.style.display = 'block';
    statusBox.innerHTML = `<h3>${message}</h3>`;
}

// نمایش نوتیفیکیشن
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}

// نمایش خطا در ورود
function showError(message, elementId) {
    const el = document.getElementById(elementId);
    el.textContent = message;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 3000);
}

// انیمیشن ماهی‌ها
document.addEventListener('DOMContentLoaded', () => {
    // انیمیشن ماهی در صفحه ورود
    const loginFish = document.querySelector('.login-container .fish-animation');
    if (loginFish) {
        setInterval(() => {
            loginFish.style.transform = `translateX(${Math.random() * 20 - 10}px)`;
        }, 2000);
    }
});

// Enter برای ورود
document.addEventListener('DOMContentLoaded', () => {
    const userNameInput = document.getElementById('userName');
    if (userNameInput) {
        userNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                joinSeminar();
            }
        });
    }
});

// ارسال پیام به چت‌بات
async function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();
    
    if (!message) {
        showNotification('لطفاً پیامی بنویسید', 'warning');
        return;
    }
    
    // نمایش پیام کاربر
    addChatMessage(message, 'user');
    chatInput.value = '';
    
    // نمایش وضعیت در حال تایپ
    const chatStatus = document.getElementById('chatStatus');
    chatStatus.textContent = '🤖 در حال تایپ...';
    chatStatus.style.display = 'block';
    
    // غیرفعال کردن دکمه
    const sendBtn = document.getElementById('chatSendBtn');
    sendBtn.disabled = true;
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: message })
        });
        
        const data = await response.json();
        
        if (data.success) {
            addChatMessage(data.response, 'bot');
        } else {
            addChatMessage(data.message || 'متأسفانه خطایی رخ داد', 'error');
        }
    } catch (error) {
        console.error('خطا در ارسال پیام:', error);
        addChatMessage('متأسفانه در حال حاضر نمی‌توانم پاسخ دهم. لطفاً بعداً تلاش کنید.', 'error');
    } finally {
        chatStatus.style.display = 'none';
        sendBtn.disabled = false;
    }
}

// اضافه کردن پیام به چت
function addChatMessage(message, type) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}-message`;
    
    if (type === 'user') {
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${escapeHtml(message)}</p>
            </div>
            <div class="message-avatar">👤</div>
        `;
    } else if (type === 'bot') {
        messageDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                ${formatBotMessage(message)}
            </div>
        `;
    } else if (type === 'error') {
        messageDiv.innerHTML = `
            <div class="message-avatar">⚠️</div>
            <div class="message-content">
                <p style="color: #e74c3c;">${escapeHtml(message)}</p>
            </div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// فرمت کردن پیام بات (پشتیبانی از Markdown ساده)
function formatBotMessage(message) {
    // تبدیل ** به bold
    message = message.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // تبدیل * به italic
    message = message.replace(/\*(.+?)\*/g, '<em>$1</em>');
    // تبدیل خط جدید به <br>
    message = message.replace(/\n/g, '<br>');
    return `<p>${message}</p>`;
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// تابع باز/بسته کردن چت
function toggleChat() {
    const chatWidget = document.getElementById('chatWidget');
    const chatBubble = document.getElementById('chatBubble');
    
    chatOpen = !chatOpen;
    
    if (chatOpen) {
        chatWidget.style.display = 'flex';
        chatBubble.style.transform = 'scale(0.9)';
    } else {
        chatWidget.style.display = 'none';
        chatBubble.style.transform = 'scale(1)';
    }
}

// نمایش دکمه چت
function showChatButton() {
    const chatBubble = document.getElementById('chatBubble');
    if (chatBubble) {
        chatBubble.style.display = 'flex';
    }
}

// مخفی کردن دکمه چت و بستن پنجره
function hideChatButton() {
    const chatBubble = document.getElementById('chatBubble');
    const chatWidget = document.getElementById('chatWidget');
    
    if (chatBubble) {
        chatBubble.style.display = 'none';
    }
    if (chatWidget) {
        chatWidget.style.display = 'none';
    }
    chatOpen = false;
}

// Enter برای ارسال پیام چت
document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        });
    }
});