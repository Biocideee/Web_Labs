const express = require('express');
const homeController = require('../../controllers/web/home.controller');
const authorsRoutes = require('./authors.routes');
const articlesRoutes = require('./articles.routes');

const router = express.Router();

router.get('/', homeController.home);
router.use('/authors', authorsRoutes);
router.use('/articles', articlesRoutes);

module.exports = router;
