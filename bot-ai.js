/**
 * بات بله سمینار رنگ ماهی + هوش مصنوعی 1min.AI
 * 
 * راهنمای راه‌اندازی:
 * 1. از @BotFather در بله یک بات بسازید و توکن دریافت کنید
 * 2. از https://1min.ai یک API Key دریافت کنید
 * 3. npm install
 * 4. node bot-ai.js
 */

const BOT_TOKEN = process.env.BALE_BOT_TOKEN || 'YOUR_BALE_BOT_TOKEN_HERE';
const ONEMIN_API_KEY = process.env.ONEMIN_API_KEY || 'YOUR_1MIN_API_KEY_HERE';
const WEBSITE_URL = process.env.WEBSITE_URL || 'http://localhost:3000';

class AIFishColorBot {
    constructor(token, aiApiKey) {
        this.token = token;
        this.aiApiKey = aiApiKey;
        this.apiUrl = `https://tapi.bale.ai/bot${token}`;
        this.aiBaseUrl = 'https://api.1min.ai/openai/v1';
        this.offset = 0;
        
        // کانتکست سمینار برای AI
        this.seminarContext = `تو یک دستیار هوشمند سمینار علمی "رنگ ماهی؛ لباس استتار یا پیام مخفی؟" هستی.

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
- پاسخ‌ها کوتاه و مفید باشند (حداکثر 3 پاراگراف)`;
    }

    async makeRequest(method, params = {}) {
        try {
            const url = `${this.apiUrl}/${method}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(params)
            });
            return await response.json();
        } catch (error) {
            console.error('❌ خطا در ارتباط با Bale API:', error);
            return null;
        }
    }

    async askAI(userMessage) {
        try {
            const response = await fetch(`${this.aiBaseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.aiApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: this.seminarContext },
                        { role: 'user', content: userMessage }
                    ],
                    max_tokens: 500,
                    temperature: 0.7
                })
            });

            const data = await response.json();
            
            if (data.choices && data.choices.length > 0) {
                return data.choices[0].message.content;
            }
            
            return null;
        } catch (error) {
            console.error('❌ خطا در ارتباط با AI:', error);
            return null;
        }
    }

    async sendMessage(chatId, text, keyboard = null) {
        const params = {
            chat_id: chatId,
            text: text,
            parse_mode: 'Markdown'
        };

        if (keyboard) {
            params.reply_markup = keyboard;
        }

        return await this.makeRequest('sendMessage', params);
    }

    getMainKeyboard() {
        return {
            keyboard: [
                [{ text: '🤖 چت با AI' }, { text: '📊 درباره سمینار' }],
                [{ text: '🌐 سایت تعاملی' }, { text: '📥 دانلود فایل‌ها' }],
                [{ text: '🔬 سرنخ‌های علمی' }, { text: '📚 منابع علمی' }],
                [{ text: '❓ سوالات متداول' }, { text: '🎯 رأی‌گیری' }]
            ],
            resize_keyboard: true
        };
    }

    async handleStart(chatId) {
        const welcomeText = `🐠 *سلام! به بات هوشمند سمینار رنگ ماهی خوش آمدید*

🧠 *ویژگی جدید: چت با هوش مصنوعی!*

یک معمای علمی جذاب:
وقتی ماهی رنگش را تغییر می‌دهد، آیا دارد استتار می‌کند یا به ماهی‌های دیگر پیام می‌دهد?

🎯 *امکانات بات:*
✅ چت با هوش مصنوعی (سوال بپرس!)
✅ اطلاعات کامل سمینار
✅ لینک سایت تعاملی
✅ دانلود پاورپوینت و PDF
✅ توضیح سرنخ‌های علمی
✅ منابع تحقیقاتی معتبر

💡 *نکته:* برای پرسیدن سوال، کافیست متن آزاد بفرستید!

از منوی زیر یکی را انتخاب کنید 👇`;

        await this.sendMessage(chatId, welcomeText, this.getMainKeyboard());
    }

    async handleAIChat(chatId) {
        const text = `🤖 *چت با هوش مصنوعی*

حالا می‌توانید هر سوالی درباره رنگ ماهی‌ها و سمینار بپرسید!

*مثال‌های سوال:*
• چرا ماهی‌های مرجانی رنگارنگ هستند؟
• کروماتوفور چطور کار می‌کند؟
• آیا همه ماهی‌ها می‌توانند رنگ عوض کنند؟
• تفاوت استتار و پیام‌دادن چیست؟

✍️ سوالتان را تایپ کنید و بفرستید!

یا از منو استفاده کنید 👇`;

        await this.sendMessage(chatId, text, this.getMainKeyboard());
    }

    async handleAbout(chatId) {
        const aboutText = `📊 *درباره سمینار*

*عنوان:* رنگ ماهی؛ لباس استتار یا پیام مخفی؟

*مدت:* حدود 6 دقیقه
*تعداد ارائه‌دهندگان:* 2 نفر
*مخاطبان:* پدران و مادران دانش‌آموزان

*پرسش محوری:*
وقتی ماهی رنگش را تغییر می‌دهد، آیا دارد استتار می‌کند یا به ماهی‌های دیگر پیام می‌دهد؟

*هدف‌های یادگیری:*
• آشنایی با دو کارکرد احتمالی تغییر رنگ
• شناخت سلول‌های رنگ‌ساز (کروماتوفور)
• درک تفاوت گونه‌ها و موقعیت‌ها

🧠 برای سوالات بیشتر از *چت AI* استفاده کنید!`;

        await this.sendMessage(chatId, aboutText, this.getMainKeyboard());
    }

    async handleWebsite(chatId) {
        const websiteText = `🌐 *سایت تعاملی سمینار*

سایت کامل با امکانات خفن:

${WEBSITE_URL}

✨ *امکانات سایت:*
• 🎮 رأی‌گیری تعاملی زنده
• 🤖 چت‌بات هوشمند (وقتی سوال غیرفعال است)
• 🔬 نمایش سرنخ‌های علمی با انیمیشن
• 📥 دانلود پاورپوینت و PDF
• 📚 منابع تحقیقاتی کامل
• 🎨 طراحی مدرن و انیمیشن‌دار

💻 توصیه می‌شود برای تجربه کامل از سایت استفاده کنید!`;

        await this.sendMessage(chatId, websiteText, this.getMainKeyboard());
    }

    async handleDownload(chatId) {
        const downloadText = `📥 *دانلود فایل‌های سمینار*

*📊 پاورپوینت:*
${WEBSITE_URL}/files/seminar.pptx

*📄 PDF:*
${WEBSITE_URL}/files/seminar.pdf

🎨 *محتوای فایل‌ها:*
• عنوان و پرسش اصلی
• سرنخ استتار
• سرنخ پیام اجتماعی
• مکانیزم کروماتوفور
• جمع‌بندی
• منابع علمی

🧠 سوال دارید? از *چت AI* استفاده کنید!`;

        await this.sendMessage(chatId, downloadText, this.getMainKeyboard());
    }

    async handleClues(chatId) {
        const cluesText = `🔬 *سرنخ‌های علمی*

*1️⃣ سرنخ اول: استتار*
در طبیعت، کمتر دیده‌شدن می‌تواند به ماهی کمک کند از شکارچی دور بماند یا به شکار نزدیک شود. بعضی ماهی‌ها رنگ بدنشان را با زمینه هماهنگ می‌کنند.

*2️⃣ سرنخ دوم: پیام اجتماعی*
در مطالعه 2024 روی ماهی مدکای اندونزیایی، نرهایی که نقش‌های سیاه‌رنگ پیدا می‌کردند رفتار تهاجمی بیشتری نشان می‌دادند. رنگ می‌تواند نشانه‌ای اجتماعی باشد.

*3️⃣ سرنخ سوم: مکانیزم*
در پوست ماهی‌ها سلول‌های رنگ‌ساز ویژه‌ای به نام *کروماتوفور* وجود دارد. این سلول‌ها می‌توانند رنگدانه داشته باشند یا نور را بازتاب دهند.

💡 *نکته مهم:* یک تغییر رنگ ممکن است بیش از یک نقش داشته باشد!

🤖 سوال دارید? از *چت AI* بپرسید!`;

        await this.sendMessage(chatId, cluesText, this.getMainKeyboard());
    }

    async handleReferences(chatId) {
        const referencesText = `📚 *منابع تحقیقاتی*

*[1]* Kelley, J. L., Rodgers, G. M. & Morrell, L. J. (2016)
"تعارض میان هماهنگی با زمینه و پیام‌رسانی اجتماعی"
_Royal Society Open Science, 3(6), 160040_

*[2]* Ueda, R., Ansai, S. & Takeuchi, H. (2024)
"تغییر سریع رنگ بدن در Oryzias celebensis"
_Biology Letters, 20(7), 20240159_

*[3]* Schweikert, L. E. و همکاران (2023)
"پالایش پویای نور در تغییر رنگ ماهی"
_Nature Communications, 14, 4642_

🔗 لینک‌های کامل در سایت موجود است.

🤖 برای توضیح بیشتر از *چت AI* استفاده کنید!`;

        await this.sendMessage(chatId, referencesText, this.getMainKeyboard());
    }

    async handleFAQ(chatId) {
        const faqText = `❓ *سوالات متداول*

*س: چرا ماهی‌ها رنگ عوض می‌کنند؟*
ج: دلایل مختلفی دارد: استتار، ارتباط اجتماعی، دفاع، جفت‌یابی

*س: کروماتوفور چیست؟*
ج: سلول‌های رنگ‌ساز یا بازتاب‌دهنده نور در پوست ماهی‌ها

*س: آیا همه ماهی‌ها رنگ عوض می‌کنند؟*
ج: نه، این قابلیت در همه گونه‌ها وجود ندارد

*س: چقدر سریع می‌توانند رنگ عوض کنند؟*
ج: بستگی به گونه دارد - از چند ثانیه تا چند دقیقه

*س: منظور از "نباید تعمیم داد" چیست؟*
ج: معنای یک رنگ در گونه‌ها و موقعیت‌های مختلف فرق می‌کند

🤖 *سوال دیگری دارید؟*
از چت AI استفاده کنید - هر چیزی بپرسید!`;

        await this.sendMessage(chatId, faqText, this.getMainKeyboard());
    }

    async handlePoll(chatId) {
        const pollText = `🎯 *رأی‌گیری*

نظر شما چیست؟ وقتی ماهی رنگش را تغییر می‌دهد:

🔹 استتار می‌کند؟
🔹 پیام می‌دهد؟
🔹 هر دو؟

برای رأی‌گیری تعاملی و زنده به سایت مراجعه کنید:
${WEBSITE_URL}

یا اینجا نظرتان را بنویسید!

💡 *پاسخ علمی:* در بعضی ماهی‌ها و موقعیت‌ها *هر دو* امکان وجود دارد!

🤖 می‌خواهید بیشتر بدانید؟ از چت AI بپرسید!`;

        await this.sendMessage(chatId, pollText, this.getMainKeyboard());
    }

    async handleMessage(message) {
        const chatId = message.chat.id;
        const text = message.text;

        // دستورات منو
        if (text === '/start') {
            await this.handleStart(chatId);
        } else if (text === '🤖 چت با AI') {
            await this.handleAIChat(chatId);
        } else if (text === '📊 درباره سمینار') {
            await this.handleAbout(chatId);
        } else if (text === '🌐 سایت تعاملی') {
            await this.handleWebsite(chatId);
        } else if (text === '📥 دانلود فایل‌ها') {
            await this.handleDownload(chatId);
        } else if (text === '🔬 سرنخ‌های علمی') {
            await this.handleClues(chatId);
        } else if (text === '📚 منابع علمی') {
            await this.handleReferences(chatId);
        } else if (text === '❓ سوالات متداول') {
            await this.handleFAQ(chatId);
        } else if (text === '🎯 رأی‌گیری') {
            await this.handlePoll(chatId);
        } 
        // سوالات آزاد - پرسیدن از AI
        else {
            await this.sendMessage(chatId, '🤖 در حال پردازش سوال شما...');
            
            const aiResponse = await this.askAI(text);
            
            if (aiResponse) {
                await this.sendMessage(chatId, 
                    `💡 *پاسخ هوش مصنوعی:*\n\n${aiResponse}\n\n_برای اطلاعات بیشتر از منو استفاده کنید 👇_`,
                    this.getMainKeyboard()
                );
            } else {
                await this.sendMessage(chatId, 
                    `❌ متأسفانه نتوانستم به سوال شما پاسخ دهم. لطفاً دوباره تلاش کنید یا از منو استفاده کنید.`,
                    this.getMainKeyboard()
                );
            }
        }
    }

    async getUpdates() {
        const params = {
            offset: this.offset,
            timeout: 30
        };
        return await this.makeRequest('getUpdates', params);
    }

    async start() {
        console.log('🤖 بات هوشمند شروع به کار کرد...');
        console.log('🧠 AI: 1min.AI (OpenAI Compatible)');
        console.log('📡 در حال دریافت پیام‌ها...\n');

        while (true) {
            try {
                const result = await this.getUpdates();
                
                if (result && result.ok && result.result.length > 0) {
                    for (const update of result.result) {
                        this.offset = update.update_id + 1;
                        
                        if (update.message) {
                            const user = update.message.from;
                            console.log(`📨 پیام از ${user.first_name}: ${update.message.text}`);
                            await this.handleMessage(update.message);
                        }
                    }
                }
            } catch (error) {
                console.error('❌ خطا:', error);
                await new Promise(resolve => setTimeout(resolve, 3000));
            }
        }
    }
}

// راه‌اندازی بات
if (BOT_TOKEN === 'YOUR_BALE_BOT_TOKEN_HERE') {
    console.log('⚠️  لطفاً توکن بات بله را تنظیم کنید:');
    console.log('   export BALE_BOT_TOKEN="your_token_here"');
    console.log('📝 برای دریافت توکن به @BotFather در بله پیام دهید.');
    process.exit(1);
}

if (ONEMIN_API_KEY === 'YOUR_1MIN_API_KEY_HERE') {
    console.log('⚠️  لطفاً API Key از 1min.ai را تنظیم کنید:');
    console.log('   export ONEMIN_API_KEY="your_api_key_here"');
    console.log('🔗 برای دریافت API Key به https://1min.ai مراجعه کنید.');
    process.exit(1);
}

const bot = new AIFishColorBot(BOT_TOKEN, ONEMIN_API_KEY);
bot.start().catch(console.error);
