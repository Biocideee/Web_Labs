# Основи WEB-технологій

Лабораторні роботи з дисципліни «Основи WEB-технологій» (КПІ ім. Ігоря Сікорського, ФІОТ, осінь 2026). Шість робіт про серверну розробку на Node.js та Python: чат, авторизація, Telegram-бот, REST API і MCP-сервер.

Код написано за допомогою ШІ.

**Технології:** Node.js, Express, Socket.IO, MongoDB, JWT, EJS, Python, FastAPI, Pydantic, MCP

| Робота | Тема | Що реалізовано |
|---|---|---|
| [Lab1](Lab1) | Чат у реальному часі | Кімнати, список учасників, автоматичні повідомлення (Socket.IO) |
| [Lab2](Lab2) | Авторизація | Реєстрація, вхід, JWT, ролі користувача й адміністратора |
| [Lab3](Lab3) | Telegram-бот | Меню з кнопками та відповіді ШІ через Gemini |
| [Lab4](Lab4) | REST API і вебінтерфейс | Автори та статті: Express, Mongoose, EJS |
| [Lab5](Lab5) | REST API на Python | Те саме API на FastAPI |
| [Lab6](Lab6) | MCP-сервер | Доступ мовної моделі до бази статей |

Роботи 4, 5 і 6 використовують одну базу авторів і статей.

## Lab1. Чат

<img src="docs/lab1_chat.png" alt="Кімната чату з двома учасниками" width="640">

## Lab4. Сайт авторів і статей

- REST API та вебінтерфейс із повним циклом CRUD
- фільтри за автором і темою, поділ на сторінки
- перевірка даних і єдина обробка помилок
- паролі зберігаються як bcrypt-хеші
- автора не можна видалити, доки в нього є статті

<img src="docs/lab4_list.png" alt="Список статей із фільтрами" width="640">

<img src="docs/lab4_form.png" alt="Форма статті з повідомленнями про помилки" width="640">

## Lab5. API на FastAPI

Swagger-документація доступна за адресою `/docs`.

<img src="docs/lab5_docs.png" alt="Документація API у Swagger" width="640">

## Lab6. MCP-сервер

Мовна модель, наприклад у LM Studio, може викликати чотири інструменти:

| Інструмент | Дія |
|---|---|
| `get_authors` | Список авторів |
| `get_articles` | Список статей |
| `sort_articles` | Сортування за заголовком, темою або датою |
| `search_articles` | Пошук за словом чи фразою |

## Запуск

Потрібні Node.js, Python 3 і MongoDB (для робіт 2, 4, 5, 6). У папці роботи скопіюй `.env.example` у `.env` та вкажи свої значення. Для Lab1 це не потрібно.

**Lab1, Lab2**

```bash
npm install
node server.js
```

Для Lab2 у колекції `roles` має бути документ `{ "value": "USER" }`, інакше реєстрація не спрацює.

**Lab4**

```bash
npm install
npm run seed -- --yes
npm start
```

Команда `seed` видаляє всіх авторів і статті з бази та додає демонстраційні дані.

**Lab3**

```bash
pip install -r requirements.txt
python main.py
```

Потрібні токен Telegram-бота і ключ Gemini API.

**Lab5**

```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

**Lab6**

```bash
pip install -r requirements.txt
```

Далі сервер треба додати в `mcp.json` MCP-клієнта, вказавши команду `python` і повний шлях до `Lab6/main.py`. Змінну `DB_URL` можна задати там само в полі `env`.
