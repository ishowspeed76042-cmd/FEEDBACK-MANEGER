require('dotenv').config();
const express = require('express');
const { Telegraf } = require('telegraf');

// ==========================================
// SIRF YAHAN CHANGE KAR (PRIVATE CONFIG) 👇
// ==========================================
const CONFIG = {
  botToken: process.env.BOT_TOKEN || '9072857415:AAEWLNIfuONd0d_hjvab4-_ZoBenNsBdaOE',
  admins: ['OFFICALSHOHEBMODS', 'ADITYA_TOP1'], // Sirf internal routing ke liye, user ko kabhi nahi dikhega
  port: Number(process.env.PORT) || 3000,
  adminChatIdsEnv: process.env.ADMIN_CHAT_IDS || ''
};
// ==========================================

if (!CONFIG.botToken || CONFIG.botToken === '9072857415:AAEWLNIfuONd0d_hjvab4-_ZoBenNsBdaOE') {
  console.error('Error: CONFIG.botToken mein apna asli Telegram Bot Token daal.');
  process.exit(1);
}

const ADMIN_USERNAMES = CONFIG.admins.map((u) => u.replace(/^@/, '').toLowerCase());

const adminChatIds = new Set(
  CONFIG.adminChatIdsEnv
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
);

// Maps `${adminChatId}:${forwardedMessageId}` -> userChatId
const relayMap = new Map();

const MESSAGES = {
  start: [
    '✅ Community Feedback Desk',
    '',
    'EN: Share your feedback or message here. It will be reviewed by the moderation desk.',
    'HI: अपना फ़ीडबैक या संदेश यहाँ भेजें। इसे मॉडरेशन टीम द्वारा देखा जाएगा।',
    'MR: तुमचा अभिप्राय किंवा संदेश येथे पाठवा. तो मॉडरेशन टीमकडून तपासला जाईल.',
    'BN: আপনার মতামত বা বার্তা এখানে পাঠান। মডারেটর দল এটি পর্যালোচনা করবে।',
    'TA: உங்கள் கருத்து அல்லது செய்தியை இங்கே அனுப்புங்கள். இது குழுவால் பரிசீலிக்கப்படும்.',
    'TE: మీ అభిప్రాయం లేదా సందేశాన్ని ఇక్కడ పంపండి. దీనిని టీమ్ పరిశీலிస్తుంది.',
    'KN: ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆ ಅಥವಾ ಸಂದೇಶವನ್ನು ಇಲ್ಲಿ ಕಳುಹಿಸಿ. ಇದನ್ನು ತಂಡ ಪರಿಶೀಲಿಸುತ್ತದೆ.',
    'ML: നിങ്ങളുടെ അഭിപ്രായമോ സന്ദേശമോ ഇവിടെ അയക്കുക. ടീം ഇത് പരിശോധിക്കും.',
    'GU: તમારો પ્રતિસાદ અથવા સંદેશ અહીં મોકલો. ટીમ દ્વારા તેની સમીક્ષા કરવામાં આવશે.',
    'PA: ਆਪਣਾ ਫੀਡਬੈਕ ਜਾਂ ਸੁਨੇਹਾ ਇੱਥੇ ਭੇਜੋ। ਟੀਮ ਵੱਲੋਂ ਇਸਦੀ ਸਮੀਖਿਆ ਕੀਤੀ ਜਾਵੇਗੀ।',
    'OR: ଆପଣଙ୍କ ମତାମତ କିମ୍ବା ବାର୍ତ୍ତା ଏଠାରେ ପଠାନ୍ତୁ। ଟିମ୍ ଏହାକୁ ସମୀକ୍ଷା କରିବ।',
    'UR: اپنا فیڈبیک یا پیغام یہاں بھیجیں۔ ٹیم اس کا جائزہ لے گی۔'
  ].join('\n'),

  received: [
    '📩 Received & Queued',
    '',
    'EN: Your submission has been recorded for review.',
    'HI: आपका संदेश समीक्षा के लिए दर्ज कर लिया गया है।',
    'MR: तुमचा संदेश तपासणीसाठी नोंदवला गेला आहे.',
    'BN: আপনার বার্তা পর্যালোচনার জন্য নথিভুক্ত করা হয়েছে।',
    'TA: உங்கள் செய்தி பரிசீலனைக்காக பதிவு செய்யப்பட்டுள்ளது.',
    'TE: మీ సందేశం సమీక్ష కోసం నమోదు చేయబడింది.',
    'KN: ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಪರಿಶೀಲನೆಗಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ.',
    'ML: നിങ്ങളുടെ സന്ദേശം പരിശോധനയ്ക്കായി രേഖപ്പെടുത്തിയിട്ടുണ്ട്.',
    'GU: તમારો સંદેશ સમીક્ષા માટે નોંધાયો છે.',
    'PA: ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਸਮੀਖਿਆ ਲਈ ਦਰਜ ਕਰ ਲਿਆ ਗਿਆ ਹੈ।',
    'OR: ଆପଣଙ୍କ ବାର୍ତ୍ତା ସମୀକ୍ଷା ପାଇଁ ରେକର୍ଡ କରାଯାଇଛି।',
    'UR: آپ کا پیغام جائزے کے لیے درج کر لیا گیا ہے۔'
  ].join('\n'),

  adminHint: 'Reply directly to the forwarded message to respond to the sender.'
};

const bot = new Telegraf(CONFIG.botToken);

function isAdminMessage(ctx) {
  const username = (ctx.from?.username || '').toLowerCase();
  const chatIdStr = String(ctx.chat?.id || '');
  return ADMIN_USERNAMES.includes(username) || adminChatIds.has(chatIdStr);
}

function registerAdminChat(ctx) {
  const username = (ctx.from?.username || '').toLowerCase();
  if (ADMIN_USERNAMES.includes(username) && ctx.chat?.type === 'private') {
    adminChatIds.add(String(ctx.chat.id));
  }
}

bot.start(async (ctx) => {
  registerAdminChat(ctx);

  if (isAdminMessage(ctx)) {
    await ctx.reply(
      [
        'Desk active.',
        `Chat ID: ${ctx.chat.id}`,
        MESSAGES.adminHint
      ].join('\n')
    );
    return;
  }

  await ctx.reply(MESSAGES.start);
});

bot.command('status', async (ctx) => {
  registerAdminChat(ctx);
  if (!isAdminMessage(ctx)) return;

  await ctx.reply(
    `Registered desks: ${adminChatIds.size}\nTracked relays: ${relayMap.size}`
  );
});

bot.on('message', async (ctx) => {
  registerAdminChat(ctx);

  if (ctx.chat?.type !== 'private') return;

  const sender = ctx.from;
  if (!sender) return;

  // 1. Admin reply -> original user (anonymized)
  if (isAdminMessage(ctx) && ctx.message?.reply_to_message) {
    const key = `${ctx.chat.id}:${ctx.message.reply_to_message.message_id}`;
    const targetUserId = relayMap.get(key);

    if (!targetUserId) {
      await ctx.reply('Relay mapping not found for this message.');
      return;
    }

    try {
      await bot.telegram.copyMessage(targetUserId, ctx.chat.id, ctx.message.message_id);
      await ctx.reply('Sent.');
    } catch (err) {
      console.error('Failed to send reply to user:', err.message);
      await ctx.reply('Delivery failed.');
    }
    return;
  }

  if (isAdminMessage(ctx)) {
    await ctx.reply(MESSAGES.adminHint);
    return;
  }

  // 2. Normal user message -> route privately to configured desks only
  const userTag = sender.username ? `@${sender.username}` : 'no username';
  const fullName = [sender.first_name, sender.last_name].filter(Boolean).join(' ') || 'User';
  const headerText = [
    '📩 Feedback Entry',
    `From: ${fullName} (${userTag})`,
    `ID: ${sender.id}`
  ].join('\n');

  let deliveredCount = 0;

  for (const adminChatId of adminChatIds) {
    try {
      await bot.telegram.sendMessage(adminChatId, headerText);
      const copied = await bot.telegram.copyMessage(adminChatId, ctx.chat.id, ctx.message.message_id);
      relayMap.set(`${adminChatId}:${copied.message_id}`, ctx.chat.id);
      deliveredCount += 1;
    } catch (err) {
      console.error(`Failed to forward to desk ${adminChatId}:`, err.message);
    }
  }

  // User ko hamesha clean professional receipt milegi (no leak, no internal error text)
  if (deliveredCount >= 0) {
    await ctx.reply(MESSAGES.received);
  }
});

const app = express();
app.get('/', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'community-feedback-desk' });
});

app.listen(CONFIG.port, () => {
  console.log(`HTTP server listening on port ${CONFIG.port}`);
});

bot.launch()
  .then(() => console.log('Community feedback bot started.'))
  .catch((err) => {
    console.error('Bot launch error:', err);
    process.exit(1);
  });

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
