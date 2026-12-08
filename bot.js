/**
 * بات بله سمینار رنگ ماهی
 * 
 * راهنمای راه‌اندازی:
 * 1. از @BotFather در بله یک بات بسازید و توکن دریافت کنید
 * 2. توکن را در BOT_TOKEN قرار دهید
 * 3. npm install node-fetch (اگر Node.js < 18)
 * 4. node bot.js
 */

const BOT_TOKEN = 'YOUR_BALE_BOT_TOKEN_HERE';
const WEBSITE_URL = 'YOUR_WEBSITE_URL_HERE'; // مثلاً: https://yourdomain.com
const PPTX_URL = 'https://gapgpt.ir/api/v1/canvas_pptx/438e7182-dd84-441a-b3ee-7a6d843de944.pptx';
const PDF_URL = 'https://gapgpt.ir/api/v1/canvas_pdf/438e7182-dd84-441a-b3ee-7a6d843de944.pdf';

class FishColorBot {
    constructor(token) {
        this.token = token;
        this.apiUrl = `https://tapi.bale.ai/bot${token}`;
        this.offset = 0;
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
            console.error('خطا در ارتباط با API:', error);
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
                [{ text: '📊 درباره سمینار' }, { text: '🌐 لینک سایت' }],
                [{ text: '📥 دانلود پاورپوینت' }, { text: '🔬 سرنخ‌های علمی' }],
                [{ text: '📚 منابع تحقیقاتی' }, { text: '❓ سوالات متداول' }],
                [{ text: '🎯 رأی‌گیری' }]
            ],
            resize_keyboard: true
        };
    }

    async handleStart(chatId) {
        const welcomeText = `🐠 *سلام! به بات سمینار رنگ ماهی خوش آمدید*

یک معمای علمی جذاب:
وقتی ماهی رنگش را تغییر می‌دهد، آیا دارد استتار می‌کند یا به ماهی‌های دیگر پیام می‌دهد؟

🎯 *این بات می‌تواند:*
✅ اطلاعات سمینار را ارائه دهد
✅ لینک سایت و پاورپوینت را ارسال کند
✅ سرنخ‌های علمی را توضیح دهد
✅ به سوالات شما پاسخ دهد

از منوی زیر یکی را انتخاب کنید 👇`;

        await this.sendMessage(chatId, welcomeText, this.getMainKeyboard());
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

📅 *تاریخ:* پنج‌شنبه 12 آذر 1405`;

        await this.sendMessage(chatId, aboutText, this.getMainKeyboard());
    }

    async handleWebsite(chatId) {
        const websiteText = `🌐 *لینک سایت سمینار*

سایت کامل با تمام اطلاعات، انیمیشن‌ها و محتوای تعاملی:

${WEBSITE_URL}

✨ *امکانات سایت:*
• رأی‌گیری تعاملی
• نمایش سرنخ‌های علمی با انیمیشن
• دانلود پاورپوینت
• منابع تحقیقاتی کامل
• طراحی زیبا و ریسپانسیو`;

        await this.sendMessage(chatId, websiteText, this.getMainKeyboard());
    }

    async handleDownload(chatId) {
        const downloadText = `📥 *دانلود پاورپوینت سمینار*

پاورپوینت حرفه‌ای 6 اسلایدی با تصاویر زیبا:

*📊 فرمت PPTX:*
${PPTX_URL}

*📄 فرمت PDF:*
${PDF_URL}

🎨 شامل:
• عنوان و پرسش اصلی
• سرنخ استتار
• سرنخ پیام اجتماعی
• مکانیزم کروماتوفور
• جمع‌بندی
• منابع علمی`;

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

💡 *نکته مهم:* یک تغییر رنگ ممکن است بیش از یک نقش داشته باشد!`;

        await this.sendMessage(chatId, cluesText, this.getMainKeyboard());
    }

    async handleReferences(chatId) {
        const referencesText = `📚 *منابع تحقیقاتی*

*[1]* Kelley, J. L., Rodgers, G. M. & Morrell, L. J. (2016)
"تعارض میان هماهنگی با زمینه و پیام‌رسانی اجتماعی"
Royal Society Open Science, 3(6), 160040

*[2]* Ueda, R., Ansai, S. & Takeuchi, H. (2024)
"تغییر سریع رنگ بدن در Oryzias celebensis"
Biology Letters, 20(7), 20240159

*[3]* Schweikert, L. E. و همکاران (2023)
"پالایش پویای نور در تغییر رنگ ماهی"
Nature Communications, 14, 4642

🔗 لینک‌های کامل در سایت موجود است.`;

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
ج: معنای یک رنگ در گونه‌ها و موقعیت‌های مختلف فرق می‌کند`;

        await this.sendMessage(chatId, faqText, this.getMainKeyboard());
    }

    async handlePoll(chatId) {
        const pollText = `🎯 *رأی‌گیری*

نظر شما چیست؟ وقتی ماهی رنگش را تغییر می‌دهد:

🔹 استتار می‌کند؟
🔹 پیام می‌دهد؟
🔹 هر دو؟

برای رأی‌گیری تعاملی به سایت مراجعه کنید:
${WEBSITE_URL}

یا اینجا نظرتان را بنویسید!

💡 *پاسخ علمی:* در بعضی ماهی‌ها و موقعیت‌ها *هر دو* امکان وجود دارد!`;

        await this.sendMessage(chatId, pollText, this.getMainKeyboard());
    }

    async handleMessage(message) {
        const chatId = message.chat.id;
        const text = message.text;

        if (text === '/start') {
            await this.handleStart(chatId);
        } else if (text === '📊 درباره سمینار') {
            await this.handleAbout(chatId);
        } else if (text === '🌐 لینک سایت') {
            await this.handleWebsite(chatId);
        } else if (text === '📥 دانلود پاورپوینت') {
            await this.handleDownload(chatId);
        } else if (text === '🔬 سرنخ‌های علمی') {
            await this.handleClues(chatId);
        } else if (text === '📚 منابع تحقیقاتی') {
            await this.handleReferences(chatId);
        } else if (text === '❓ سوالات متداول') {
            await this.handleFAQ(chatId);
        } else if (text === '🎯 رأی‌گیری') {
            await this.handlePoll(chatId);
        } else if (text.includes('استتار') || text.includes('پیام')) {
            await this.sendMessage(chatId, 
                `🤔 نظر جالبی است! ${text.includes('استتار') ? 'استتار' : 'پیام'} یکی از کاربردهای مهم تغییر رنگ است.\n\nبرای اطلاعات کامل از منو استفاده کنید 👇`,
                this.getMainKeyboard()
            );
        } else {
            await this.sendMessage(chatId, 
                `🐠 از منوی زیر یکی را انتخاب کنید یا /start را ارسال کنید.`,
                this.getMainKeyboard()
            );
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
        console.log('🤖 بات شروع به کار کرد...');
        console.log('📡 در حال دریافت پیام‌ها...\n');

        while (true) {
            try {
                const result = await this.getUpdates();
                
                if (result && result.ok && result.result.length > 0) {
                    for (const update of result.result) {
                        this.offset = update.update_id + 1;
                        
                        if (update.message) {
                            const user = update.message.from;
                            console.log(`📨 پیام جدید از ${user.first_name}: ${update.message.text}`);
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
    console.log('⚠️  لطفاً ابتدا توکن بات را در BOT_TOKEN قرار دهید.');
    console.log('📝 برای دریافت توکن به @BotFather در بله پیام دهید.');
    process.exit(1);
}

const bot = new FishColorBot(BOT_TOKEN);
bot.start().catch(console.error);

// برای Node.js قدیمی‌تر که fetch ندارند:
// const fetch = require('node-fetch');
// در ابتدای فایل اضافه کنید