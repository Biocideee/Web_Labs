const path = require('path');
const express = require('express');
const methodOverride = require('method-override');

const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const apiRoutes = require('./routes/api');
const webRoutes = require('./routes/web');
const viewHelpers = require('./utils/viewHelpers');
const { TOPICS, MAX_ILLUSTRATIONS } = require('./config/article.constants');

const app = express();

app.disable('x-powered-by');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
Object.assign(app.locals, viewHelpers, { TOPICS, MAX_ILLUSTRATIONS });

// першим, щоб currentPath був і на сторінках помилок парсингу тіла
app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// HTML-форми вміють лише GET/POST: POST /x?_method=PUT → PUT /x
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api', apiRoutes);
app.use('/', webRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
