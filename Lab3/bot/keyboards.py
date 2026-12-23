from telegram import InlineKeyboardButton, InlineKeyboardMarkup

STUDENT = "student"
IT_TECHNOLOGIES = "it_tech"
CONTACTS = "contacts"
AI_CHAT = "ai_chat"
BACK = "back"


def main_menu():
    return InlineKeyboardMarkup([
        [InlineKeyboardButton("Студент", callback_data=STUDENT)],
        [InlineKeyboardButton("IT-технології", callback_data=IT_TECHNOLOGIES)],
        [InlineKeyboardButton("Контакти", callback_data=CONTACTS)],
        [InlineKeyboardButton("Prompt AI", callback_data=AI_CHAT)],
    ])


def back_to_menu():
    return InlineKeyboardMarkup([
        [InlineKeyboardButton("Назад", callback_data=BACK)],
    ])
