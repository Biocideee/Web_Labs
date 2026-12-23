// Очищає колекції authors і articles та заповнює їх демо-даними.
// Запуск: npm run seed -- --yes
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Author = require('../src/models/Author');
const Article = require('../src/models/Article');

const DEMO_PASSWORD = 'demo12345';
const DAY = 24 * 60 * 60 * 1000;

const image = (seed) => `https://picsum.photos/seed/${seed}/800/500`;
const daysAgo = (n) => new Date(Date.now() - n * DAY);

const authors = [
    {
        key: 'olena',
        name: 'Олена Коваленко',
        address: 'Київ, вул. Володимирська, 12',
        login: 'olena_k',
        email: 'olena.kovalenko@example.com',
    },
    {
        key: 'andrii',
        name: 'Андрій Мельник',
        address: 'Львів, пл. Ринок, 5',
        login: 'andrii_melnyk',
        email: 'andrii.melnyk@example.com',
    },
    {
        key: 'demian',
        name: "Дем'ян Бондар",
        address: 'Харків, просп. Науки, 40',
        login: 'demian_b',
        email: 'demian.bondar@example.com',
    },
    {
        key: 'iryna',
        name: 'Ірина Шевчук',
        address: 'Одеса, вул. Дерибасівська, 7',
        login: 'iryna_shevchuk',
    },
    // автор без статей — його можна видалити на демонстрації
    {
        key: 'maksym',
        name: 'Максим Ткаченко',
        address: 'Дніпро, просп. Яворницького, 22',
        login: 'max_tk',
    },
];

const articles = [
    {
        author: 'olena',
        topic: 'Technology',
        title: 'Що таке REST API і навіщо він потрібен',
        content: 'REST — це архітектурний стиль взаємодії клієнта і сервера через HTTP.\n\nКожен ресурс має свою адресу, а дії над ним описуються методами GET, POST, PUT і DELETE. Завдяки цьому API легко зрозуміти й тестувати.',
        illustrations: [{ url: image('rest-api'), caption: 'Клієнт і сервер обмінюються запитами' }],
        daysAgo: 20,
    },
    {
        author: 'olena',
        topic: 'Technology',
        title: 'MongoDB для початківців',
        content: 'MongoDB зберігає дані у вигляді документів, схожих на JSON.\n\nНа відміну від реляційних баз, тут немає жорсткої схеми таблиць, але Mongoose дозволяє описати її на рівні застосунку.',
        illustrations: [],
        daysAgo: 18,
    },
    {
        author: 'olena',
        topic: 'Education',
        title: 'Як готуватися до захисту лабораторної',
        content: 'Перед захистом варто пройтися по кожному файлу проєкту й пояснити собі, навіщо він потрібен.\n\nНайчастіше питають про валідацію, обробку помилок і структуру маршрутів.',
        illustrations: [{ url: image('study'), caption: 'Конспект і ноутбук' }],
        daysAgo: 3,
    },
    {
        author: 'andrii',
        topic: 'Travel',
        title: 'Осінній Львів: маршрут на один день',
        content: 'Почніть з площі Ринок, пройдіться до Високого Замку і завершіть день у затишній кав’ярні.\n\nВосени місто особливо гарне завдяки жовтому листю та туману над дахами.',
        illustrations: [
            { url: image('lviv-square'), caption: 'Площа Ринок' },
            { url: image('lviv-roofs'), caption: 'Дахи старого міста' },
            { url: image('lviv-coffee') },
        ],
        daysAgo: 15,
    },
    {
        author: 'andrii',
        topic: 'Travel',
        title: 'Карпати без поспіху',
        content: 'Для першого походу оберіть нескладний маршрут і врахуйте погоду.\n\nВзуття, дощовик і запас води важливіші, ніж здається на старті.',
        illustrations: [{ url: image('carpathians'), caption: 'Гірський хребет на світанку' }],
        daysAgo: 9,
    },
    {
        author: 'andrii',
        topic: 'Culture',
        title: 'Сучасна українська література: з чого почати',
        content: 'Добірка книжок для тих, хто хоче познайомитися з сучасними українськими авторами.\n\nПочніть з коротких оповідань, а потім переходьте до романів.',
        illustrations: [],
        daysAgo: 6,
    },
    {
        author: 'demian',
        topic: 'Science',
        title: 'Чому небо голубе',
        content: 'Сонячне світло розсіюється на молекулах повітря, і короткі хвилі (синій колір) розсіюються сильніше.\n\nСаме тому вдень ми бачимо голубе небо, а на заході сонця — червонуваті відтінки.',
        illustrations: [{ url: image('blue-sky'), caption: 'Чисте небо' }],
        daysAgo: 12,
    },
    {
        author: 'demian',
        topic: 'Science',
        title: 'Космос у цифрах',
        content: 'Світло від Сонця долітає до Землі приблизно за 8 хвилин.\n\nНайближча до нас зоря після Сонця — Проксима Центавра — розташована на відстані понад 4 світлових роки.',
        illustrations: [
            { url: image('galaxy'), caption: 'Галактика' },
            { url: image('stars') },
        ],
        daysAgo: 4,
    },
    {
        author: 'demian',
        topic: 'Health',
        title: 'Сон і продуктивність',
        content: 'Дорослій людині потрібно 7–9 годин сну.\n\nРегулярний режим і відсутність екранів перед сном помітно покращують концентрацію протягом дня.',
        illustrations: [],
        daysAgo: 2,
    },
    {
        author: 'iryna',
        topic: 'Health',
        title: 'Прогулянки як щоденна звичка',
        content: 'Навіть 30 хвилин ходьби щодня позитивно впливають на серце й настрій.\n\nНайпростіше почати з пішої дороги до роботи чи навчання.',
        illustrations: [{ url: image('walk-park'), caption: 'Парк біля моря' }],
        daysAgo: 10,
    },
    {
        author: 'iryna',
        topic: 'Culture',
        title: 'Одеський оперний театр',
        content: 'Театр відкрили у 1887 році, і він досі вважається однією з найкрасивіших будівель міста.\n\nВарто побачити його і зовні, і під час вистави.',
        illustrations: [{ url: image('opera-house'), caption: 'Фасад театру' }],
        daysAgo: 7,
    },
    {
        author: 'iryna',
        topic: 'Other',
        title: 'Нотатки про роботу з дому',
        content: 'Окреме робоче місце, чіткий графік і перерви допомагають не вигоріти.\n\nІ не забувайте виходити на вулицю хоча б раз на день.',
        illustrations: [],
        daysAgo: 1,
    },
];

async function seed() {
    if (!process.argv.includes('--yes')) {
        console.error('Скрипт ВИДАЛИТЬ усіх авторів і статті. Для підтвердження: npm run seed -- --yes');
        process.exit(1);
    }
    if (process.env.NODE_ENV === 'production') {
        console.error('Відмовлено: NODE_ENV=production');
        process.exit(1);
    }

    await mongoose.connect(process.env.DB_URL);
    console.log(`База: ${mongoose.connection.name}`);

    const removedArticles = await Article.deleteMany({});
    const removedAuthors = await Author.deleteMany({});
    console.log(`Видалено: статей ${removedArticles.deletedCount}, авторів ${removedAuthors.deletedCount}`);

    const idByKey = {};
    for (const { key, ...data } of authors) {
        // create(), а не insertMany: так спрацьовує хук хешування пароля
        const author = await Author.create({ ...data, password: DEMO_PASSWORD });
        idByKey[key] = author._id;
    }

    for (const { author, daysAgo: days, ...data } of articles) {
        const date = daysAgo(days);
        await Article.create({ ...data, author: idByKey[author], createdAt: date, updatedAt: date });
    }

    console.log(`Створено: авторів ${authors.length}, статей ${articles.length}`);
    console.log(`Пароль усіх демо-авторів: ${DEMO_PASSWORD}`);
}

seed()
    .catch((err) => {
        console.error('Помилка:', err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
