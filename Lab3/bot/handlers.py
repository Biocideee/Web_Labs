from telegram import Update
from telegram.ext import ContextTypes
from telegram.constants import ChatAction
from bot.ai import ask_ai

from bot import texts, keyboards

SECTIONS = {
    keyboards.STUDENT: texts.STUDENT,
    keyboards.IT_TECHNOLOGIES: texts.IT_TECHNOLOGIES,
    keyboards.CONTACTS: texts.CONTACTS,
    keyboards.AI_CHAT: texts.AI_CHAT,
}


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text(texts.WELCOME_MESSAGE, reply_markup=keyboards.main_menu())


async def button(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()

    if query.data in SECTIONS:
        await query.edit_message_text(SECTIONS[query.data], reply_markup=keyboards.back_to_menu())
    elif query.data == keyboards.BACK:
        await query.edit_message_text(texts.WELCOME_MESSAGE, reply_markup=keyboards.main_menu())


async def ai_reply(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await context.bot.send_chat_action(chat_id=update.effective_chat.id, action=ChatAction.TYPING)

    try:
        answer = await ask_ai(update.message.text)
    except Exception as e:
        answer = f"Помилка під час запиту до ШІ: {e}"

    await update.message.reply_text(answer, reply_markup=keyboards.back_to_menu())
