require('dotenv').config();
const express = require('express');
const { Telegraf } = require('telegraf');

// YAHAN APNA TELEGRAM BOT TOKEN DAAL 👇
const BOT_TOKEN = process.env.BOT_TOKEN || 'YOUR_TELEGRAM_BOT_TOKEN_HERE';
const PORT = process.env.PORT || 3000;

if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
  console.error('Error: Please replace require('dotenv').config();
const express = require('express');
const { Telegraf } = require('telegraf');

// YAHAN APNA TELEGRAM BOT TOKEN DAAL 👇
const BOT_TOKEN = process.env.BOT_TOKEN || 'YOUR_TELEGRAM_BOT_TOKEN_HERE';
const PORT = process.env.PORT || 3000;

if (!BOT_TOKEN || BOT_TOKEN === '9072857415:AAEWLNIfuONd0d_hjvab4-_ZoBenNsBdaOE') {
  console.error('Error: Please replace YOUR_TELEGRAM_BOT_TOKEN_HERE with your actual Bot Token.');
  process.exit(1);
}

const ADMIN_USERNAMES = ['officalshohebmods', 'aditya_top1'];

// Optional pre-configured numeric IDs via ENV (comma-separated, e.g. "123456789,987654321")
const adminChatIds = new Set(
  (process.env.ADMIN_CHAT_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
);

// Maps `${adminChatId}:${forwardedMessageId}` -> userChatId
const relayMap = new Map();

const bot = new Telegraf(BOT_TOKEN);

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
        'Admin relay active.',
        `Tracked admins: @OFFICALSHOHEBMODS, @ADITYA_TOP1`,
        `Your Chat ID: ${ctx.chat.id}`,
        'User feedback messages will appear here. Reply directly to any forwarded message to send a response back to that user.'
      ].join('\n')
    );
    return;
  }

  await ctx.reply(
    'Namaste! Apna feedback ya message yahan bhejo. Ye directly hamari team (@OFFICALSHOHEBMODS aur @ADITYA_TOP1) tak pahunch jayega.'
  );
});

bot.command('status', async (ctx) => {
  registerAdminChat(ctx);
  if (!isAdminMessage(ctx)) return;

  await ctx.reply(
    `Active Admin Chat IDs: ${Array.from(adminChatIds).join(', ') || 'None yet (admins must send /start)'}\nTracked relays: ${relayMap.size}`
  );
});

bot.on('message', async (ctx) => {
  registerAdminChat(ctx);

  // Ignore group/channel posts unless DM
  if (ctx.chat?.type !== 'private') return;

  const sender = ctx.from;
  if (!sender) return;

  // 1. Admin replying to a forwarded feedback message -> send back to original user
  if (isAdminMessage(ctx) && ctx.message?.reply_to_message) {
    const key = `${ctx.chat.id}:${ctx.message.reply_to_message.message_id}`;
    const targetUserId = relayMap.get(key);

    if (!targetUserId) {
      await ctx.reply('Is message ka original user map nahi mila. Purane message ka reply kaam nahi karega.');
      return;
    }

    try {
      await bot.telegram.copyMessage(targetUserId, ctx.chat.id, ctx.message.message_id);
      await ctx.reply('Reply user ko bhej diya gaya.');
    } catch (err) {
      console.error('Failed to send reply to user:', err.message);
      await ctx.reply('User ko reply bhejne mein error aaya.');
    }
    return;
  }

  // If an admin sends a normal non-reply DM, don't loop it back as feedback
  if (isAdminMessage(ctx)) {
    await ctx.reply('Feedback ka jawab dene ke liye forwarded message par Swipe/Reply karke bhejo.');
    return;
  }

  // 2. Normal user sending feedback -> forward/copy ONLY to the 2 admins
  if (adminChatIds.size === 0) {
    await ctx.reply('Abhi admins ne bot activate nahi kiya hai. Thodi der baad try karo.');
    return;
  }

  const userTag = sender.username ? `@${sender.username}` : 'no username';
  const fullName = [sender.first_name, sender.last_name].filter(Boolean).join(' ') || 'User';
  const headerText = [
    '📩 New Feedback',
    `From: ${fullName} (${userTag})`,
    `User ID: ${sender.id}`
  ].join('\n');

  let deliveredCount = 0;

  for (const adminChatId of adminChatIds) {
    try {
      await bot.telegram.sendMessage(adminChatId, headerText);
      const copied = await bot.telegram.copyMessage(adminChatId, ctx.chat.id, ctx.message.message_id);
      relayMap.set(`${adminChatId}:${copied.message_id}`, ctx.chat.id);
      deliveredCount += 1;
    } catch (err) {
      console.error(`Failed to forward to admin ${adminChatId}:`, err.message);
    }
  }

  if (deliveredCount > 0) {
    await ctx.reply('Tumhara feedback admins (@OFFICALSHOHEBMODS aur @ADITYA_TOP1) ko bhej diya gaya hai.');
  } else {
    await ctx.reply('Feedback deliver nahi ho paya. Baad mein try karo.');
  }
});

// Keep-alive HTTP server for Render / hosting platforms
const app = express();
app.get('/', (_req, res) => {
  res.status(200).json({ status: 'ok', bot: 'feedback-relay', admins: ADMIN_USERNAMES });
});

app.listen(PORT, () => {
  console.log(`HTTP server listening on port ${PORT}`);
});

bot.launch()
  .then(() => console.log('Telegram feedback relay bot started.'))
  .catch((err) => {
    console.error('Bot launch error:', err);
    process.exit(1);
  });

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
 with your actual Bot Token.');
  process.exit(1);
}

const ADMIN_USERNAMES = ['officalshohebmods', 'aditya_top1'];

// Optional pre-configured numeric IDs via ENV (comma-separated, e.g. "123456789,987654321")
const adminChatIds = new Set(
  (process.env.ADMIN_CHAT_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
);

// Maps `${adminChatId}:${forwardedMessageId}` -> userChatId
const relayMap = new Map();

const bot = new Telegraf(BOT_TOKEN);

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
        'Admin relay active.',
        `Tracked admins: @OFFICALSHOHEBMODS, @ADITYA_TOP1`,
        `Your Chat ID: ${ctx.chat.id}`,
        'User feedback messages will appear here. Reply directly to any forwarded message to send a response back to that user.'
      ].join('\n')
    );
    return;
  }

  await ctx.reply(
    'Namaste! Apna feedback ya message yahan bhejo. Ye directly hamari team (@OFFICALSHOHEBMODS aur @ADITYA_TOP1) tak pahunch jayega.'
  );
});

bot.command('status', async (ctx) => {
  registerAdminChat(ctx);
  if (!isAdminMessage(ctx)) return;

  await ctx.reply(
    `Active Admin Chat IDs: ${Array.from(adminChatIds).join(', ') || 'None yet (admins must send /start)'}\nTracked relays: ${relayMap.size}`
  );
});

bot.on('message', async (ctx) => {
  registerAdminChat(ctx);

  // Ignore group/channel posts unless DM
  if (ctx.chat?.type !== 'private') return;

  const sender = ctx.from;
  if (!sender) return;

  // 1. Admin replying to a forwarded feedback message -> send back to original user
  if (isAdminMessage(ctx) && ctx.message?.reply_to_message) {
    const key = `${ctx.chat.id}:${ctx.message.reply_to_message.message_id}`;
    const targetUserId = relayMap.get(key);

    if (!targetUserId) {
      await ctx.reply('Is message ka original user map nahi mila. Purane message ka reply kaam nahi karega.');
      return;
    }

    try {
      await bot.telegram.copyMessage(targetUserId, ctx.chat.id, ctx.message.message_id);
      await ctx.reply('Reply user ko bhej diya gaya.');
    } catch (err) {
      console.error('Failed to send reply to user:', err.message);
      await ctx.reply('User ko reply bhejne mein error aaya.');
    }
    return;
  }

  // If an admin sends a normal non-reply DM, don't loop it back as feedback
  if (isAdminMessage(ctx)) {
    await ctx.reply('Feedback ka jawab dene ke liye forwarded message par Swipe/Reply karke bhejo.');
    return;
  }

  // 2. Normal user sending feedback -> forward/copy ONLY to the 2 admins
  if (adminChatIds.size === 0) {
    await ctx.reply('Abhi admins ne bot activate nahi kiya hai. Thodi der baad try karo.');
    return;
  }

  const userTag = sender.username ? `@${sender.username}` : 'no username';
  const fullName = [sender.first_name, sender.last_name].filter(Boolean).join(' ') || 'User';
  const headerText = [
    '📩 New Feedback',
    `From: ${fullName} (${userTag})`,
    `User ID: ${sender.id}`
  ].join('\n');

  let deliveredCount = 0;

  for (const adminChatId of adminChatIds) {
    try {
      await bot.telegram.sendMessage(adminChatId, headerText);
      const copied = await bot.telegram.copyMessage(adminChatId, ctx.chat.id, ctx.message.message_id);
      relayMap.set(`${adminChatId}:${copied.message_id}`, ctx.chat.id);
      deliveredCount += 1;
    } catch (err) {
      console.error(`Failed to forward to admin ${adminChatId}:`, err.message);
    }
  }

  if (deliveredCount > 0) {
    await ctx.reply('Tumhara feedback admins (@OFFICALSHOHEBMODS aur @ADITYA_TOP1) ko bhej diya gaya hai.');
  } else {
    await ctx.reply('Feedback deliver nahi ho paya. Baad mein try karo.');
  }
});

// Keep-alive HTTP server for Render / hosting platforms
const app = express();
app.get('/', (_req, res) => {
  res.status(200).json({ status: 'ok', bot: 'feedback-relay', admins: ADMIN_USERNAMES });
});

app.listen(PORT, () => {
  console.log(`HTTP server listening on port ${PORT}`);
});

bot.launch()
  .then(() => console.log('Telegram feedback relay bot started.'))
  .catch((err) => {
    console.error('Bot launch error:', err);
    process.exit(1);
  });

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
