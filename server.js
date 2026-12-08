/**
 * سرور سمینار رنگ ماهی - با کنترل زنده مدیر
 */

// بارگذاری متغیرهای محیطی از فایل .env
require('dotenv').config();

const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');
const fetch = require('node-fetch');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// تنظیمات
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'; // رمز مدیر
const ONEMIN_API_KEY = process.env.ONEMIN_API_KEY || ''; // API Key برای 1min.AI

// داده‌های سمینار
const seminarData = {
    // وضعیت سوالات (شماره سوال فعلی، -1 یعنی هنوز شروع نشده)
    currentQuestion: -1,
    isActive: false, // آیا الان می‌توانند جواب بدهند؟
    
    // سوالات
    questions: [
        {
            id: 0,
            text: 'سوال اول: به نظر شما اصلاً چرا ماهی‌ها رنگی هستند؟',
            type: 'text'
        },
        {
            id: 1,
            text: 'سوال دوم: وقتی ماهی رنگش را تغییر می‌دهد، برای چیست؟',
            options: ['استتار (قایم‌شدن)', 'پیام‌دادن به دیگران', 'هر دو', 'هیچ‌کدام'],
            type: 'choice'
        },
        {
            id: 2,
            text: 'سوال سوم: سلول‌های رنگ‌ساز در پوست ماهی چه نام دارند؟',
            type: 'text',
            hint: 'نام علمی آن شروع می‌شود با "کروما..."'
        },
        {
            id: 3,
            text: 'سوال چهارم: آیا یک رنگ می‌تواند بیش از یک نقش داشته باشد؟',
            options: ['بله', 'خیر', 'بستگی به موقعیت دارد'],
            type: 'choice'
        }
    ],
    
    // پاسخ‌های شرکت‌کنندگان
    participants: {},  // { socketId: { name, answers: [] } }
    
    // آمار زنده
    stats: {
        totalParticipants: 0,
        answeredCurrentQuestion: 0
    }
};

// Middleware
app.use(express.static(__dirname));
app.use(express.json());

// صفحه اصلی
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// صفحه مدیریت
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// API برای دریافت وضعیت
app.get('/api/status', (req, res) => {
    res.json({
        currentQuestion: seminarData.currentQuestion,
        isActive: seminarData.isActive,
        stats: seminarData.stats
    });
});

// API برای چت با هوش مصنوعی (فقط وقتی سوال غیرفعال است)
app.post('/api/chat', async (req, res) => {
    try {
        // بررسی: آیا سوال فعال است؟
        if (seminarData.isActive) {
            return res.status(403).json({
                success: false,
                message: 'چت فقط زمانی فعال است که سوالی در حال پاسخ‌دهی نباشد.'
            });
        }

        const { message } = req.body;

        if (!message || message.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'لطفاً پیامی بنویسید'
            });
        }

        // بررسی وجود API Key
        if (!ONEMIN_API_KEY) {
            return res.status(503).json({
                success: false,
                message: 'چت‌بات هوشمند در حال حاضر در دسترس نیست. لطفاً از منوی سایت استفاده کنید.'
            });
        }

        // ارسال درخواست به 1min.AI
        const aiResponse = await fetch('https://api.1min.ai/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${ONEMIN_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: `تو یک دستیار هوشمند سمینار علمی "رنگ ماهی؛ لباس استتار یا پیام مخفی؟" هستی.

اطلاعات کلیدی سمینار:
- موضوع: چرا ماهی‌ها رنگ عوض می‌کنند؟
- دو نظریه اصلی: 1) استتار و حفاظت 2) ارتباط اجتماعی
- سلول‌های رنگ‌ساز: کروماتوفور (Chromatophore)
- پاسخ: بستگی به گونه و موقعیت دارد - هر دو امکان وجود دارد

منابع علمی:
1. Kelley et al. (2016) - تعارض میان استتار و پیام‌رسانی
2. Ueda et al. (2024) - تغییر سریع رنگ در ماهی مدکای اندونزیایی
3. Schweikert et al. (2023) - مکانیزم پالایش نور

وظیفه تو:
- به سوالات علمی درباره رنگ ماهی‌ها پاسخ بده
- پاسخ‌ها را ساده و قابل فهم برای والدین دانش‌آموزان بده
- از ایموجی و زبان دوستانه استفاده کن
- در صورت نیاز به منابع اشاره کن
- پاسخ‌ها کوتاه و مفید باشند (حداکثر 3 پاراگراف)`
                    },
                    {
                        role: 'user',
                        content: message
                    }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });

        if (!aiResponse.ok) {
            throw new Error(`AI API Error: ${aiResponse.status}`);
        }

        const aiData = await aiResponse.json();

        if (aiData.choices && aiData.choices.length > 0) {
            return res.json({
                success: true,
                response: aiData.choices[0].message.content
            });
        } else {
            throw new Error('No response from AI');
        }

    } catch (error) {
        console.error('❌ خطا در چت AI:', error);
        return res.status(500).json({
            success: false,
            message: 'متأسفانه در حال حاضر نمی‌توانم پاسخ دهم. لطفاً بعداً تلاش کنید.'
        });
    }
});

// Socket.IO - ارتباط زنده
io.on('connection', (socket) => {
    console.log(`🔌 کاربر متصل شد: ${socket.id}`);
    
    // ورود شرکت‌کننده با نام
    socket.on('join', (data) => {
        const { name } = data;
        
        if (!name || name.trim() === '') {
            socket.emit('error', { message: 'لطفاً نام خود را وارد کنید' });
            return;
        }
        
        seminarData.participants[socket.id] = {
            name: name.trim(),
            answers: [],
            joinedAt: new Date()
        };
        
        seminarData.stats.totalParticipants = Object.keys(seminarData.participants).length;
        
        console.log(`👤 ${name} وارد شد`);
        
        // ارسال وضعیت فعلی به کاربر
        socket.emit('joined', {
            name: name,
            currentQuestion: seminarData.currentQuestion,
            isActive: seminarData.isActive,
            question: seminarData.currentQuestion >= 0 
                ? seminarData.questions[seminarData.currentQuestion] 
                : null
        });
        
        // به‌روزرسانی آمار برای مدیر
        io.emit('stats-update', seminarData.stats);
    });
    
    // دریافت پاسخ از شرکت‌کننده
    socket.on('submit-answer', (data) => {
        const participant = seminarData.participants[socket.id];
        
        if (!participant) {
            socket.emit('error', { message: 'لطفاً ابتدا نام خود را وارد کنید' });
            return;
        }
        
        if (!seminarData.isActive) {
            socket.emit('error', { message: 'الان نمی‌توانید پاسخ دهید. منتظر مدیر بمانید.' });
            return;
        }
        
        if (seminarData.currentQuestion < 0) {
            socket.emit('error', { message: 'هنوز سوالی فعال نشده است' });
            return;
        }
        
        const { answer } = data;
        const questionId = seminarData.currentQuestion;
        
        // بررسی اینکه قبلاً جواب نداده باشد
        const alreadyAnswered = participant.answers.find(a => a.questionId === questionId);
        if (alreadyAnswered) {
            socket.emit('error', { message: 'شما قبلاً به این سوال پاسخ داده‌اید' });
            return;
        }
        
        // ذخیره پاسخ
        participant.answers.push({
            questionId: questionId,
            answer: answer,
            timestamp: new Date()
        });
        
        console.log(`✅ ${participant.name} پاسخ داد: ${answer}`);
        
        // به‌روزرسانی آمار
        seminarData.stats.answeredCurrentQuestion = Object.values(seminarData.participants)
            .filter(p => p.answers.some(a => a.questionId === questionId))
            .length;
        
        socket.emit('answer-recorded', { 
            message: 'پاسخ شما ثبت شد! ✅',
            questionId: questionId 
        });
        
        // به‌روزرسانی آمار برای مدیر
        io.emit('stats-update', seminarData.stats);
    });
    
    // ورود مدیر
    socket.on('admin-login', (data) => {
        const { password } = data;
        
        if (password !== ADMIN_PASSWORD) {
            socket.emit('admin-error', { message: 'رمز عبور اشتباه است' });
            return;
        }
        
        socket.isAdmin = true;
        
        // ارسال داده‌های کامل به مدیر
        socket.emit('admin-authenticated', {
            seminarData: {
                currentQuestion: seminarData.currentQuestion,
                isActive: seminarData.isActive,
                questions: seminarData.questions,
                stats: seminarData.stats,
                participantCount: Object.keys(seminarData.participants).length
            }
        });
        
        console.log('👑 مدیر وارد شد');
    });
    
    // مدیر: فعال‌سازی سوال بعدی
    socket.on('admin-next-question', () => {
        if (!socket.isAdmin) {
            socket.emit('admin-error', { message: 'شما مدیر نیستید' });
            return;
        }
        
        if (seminarData.currentQuestion >= seminarData.questions.length - 1) {
            socket.emit('admin-error', { message: 'همه سوالات تمام شده است' });
            return;
        }
        
        // رفتن به سوال بعدی
        seminarData.currentQuestion++;
        seminarData.isActive = true;
        seminarData.stats.answeredCurrentQuestion = 0;
        
        const currentQ = seminarData.questions[seminarData.currentQuestion];
        
        console.log(`📢 سوال ${seminarData.currentQuestion + 1} فعال شد`);
        
        // اطلاع به همه شرکت‌کنندگان
        io.emit('new-question', {
            question: currentQ,
            questionNumber: seminarData.currentQuestion + 1,
            totalQuestions: seminarData.questions.length
        });
        
        // به‌روزرسانی مدیر
        io.emit('admin-update', {
            currentQuestion: seminarData.currentQuestion,
            isActive: seminarData.isActive,
            stats: seminarData.stats
        });
    });
    
    // مدیر: توقف پاسخ‌دهی
    socket.on('admin-stop', () => {
        if (!socket.isAdmin) {
            socket.emit('admin-error', { message: 'شما مدیر نیستید' });
            return;
        }
        
        seminarData.isActive = false;
        
        console.log('⛔ پاسخ‌دهی متوقف شد');
        
        // اطلاع به همه
        io.emit('answering-stopped', { 
            message: 'زمان پاسخ‌دهی تمام شد' 
        });
        
        io.emit('admin-update', {
            currentQuestion: seminarData.currentQuestion,
            isActive: seminarData.isActive,
            stats: seminarData.stats
        });
    });
    
    // مدیر: شروع مجدد پاسخ‌دهی
    socket.on('admin-start', () => {
        if (!socket.isAdmin) {
            socket.emit('admin-error', { message: 'شما مدیر نیستید' });
            return;
        }
        
        if (seminarData.currentQuestion < 0) {
            socket.emit('admin-error', { message: 'ابتدا یک سوال فعال کنید' });
            return;
        }
        
        seminarData.isActive = true;
        
        console.log('▶️ پاسخ‌دهی شروع شد');
        
        io.emit('answering-started', { 
            message: 'می‌توانید پاسخ دهید' 
        });
        
        io.emit('admin-update', {
            currentQuestion: seminarData.currentQuestion,
            isActive: seminarData.isActive,
            stats: seminarData.stats
        });
    });
    
    // مدیر: دریافت آمار کامل
    socket.on('admin-get-results', () => {
        if (!socket.isAdmin) {
            socket.emit('admin-error', { message: 'شما مدیر نیستید' });
            return;
        }
        
        // آماده‌سازی نتایج
        const results = seminarData.questions.map((q, idx) => {
            const answers = Object.values(seminarData.participants)
                .map(p => {
                    const ans = p.answers.find(a => a.questionId === idx);
                    return ans ? { name: p.name, answer: ans.answer } : null;
                })
                .filter(a => a !== null);
            
            return {
                question: q.text,
                totalAnswers: answers.length,
                answers: answers
            };
        });
        
        socket.emit('admin-results', { results });
    });
    
    // مدیر: ریست کردن سمینار
    socket.on('admin-reset', () => {
        if (!socket.isAdmin) {
            socket.emit('admin-error', { message: 'شما مدیر نیستید' });
            return;
        }
        
        seminarData.currentQuestion = -1;
        seminarData.isActive = false;
        seminarData.participants = {};
        seminarData.stats.totalParticipants = 0;
        seminarData.stats.answeredCurrentQuestion = 0;
        
        console.log('🔄 سمینار ریست شد');
        
        io.emit('seminar-reset', { message: 'سمینار از ابتدا شروع می‌شود' });
        
        io.emit('admin-update', {
            currentQuestion: seminarData.currentQuestion,
            isActive: seminarData.isActive,
            stats: seminarData.stats
        });
    });
    
    // قطع اتصال
    socket.on('disconnect', () => {
        if (seminarData.participants[socket.id]) {
            const name = seminarData.participants[socket.id].name;
            delete seminarData.participants[socket.id];
            seminarData.stats.totalParticipants = Object.keys(seminarData.participants).length;
            
            console.log(`❌ ${name} خارج شد`);
            
            io.emit('stats-update', seminarData.stats);
        }
    });
});

// شروع سرور
server.listen(PORT, () => {
    console.log(`🚀 سرور در حال اجرا: http://localhost:${PORT}`);
    console.log(`👑 پنل مدیریت: http://localhost:${PORT}/admin`);
    console.log(`🔑 رمز مدیر: ${ADMIN_PASSWORD}`);
    console.log('');
});
