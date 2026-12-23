const express = require('express');
const authorsRoutes = require('./authors.routes');
const articlesRoutes = require('./articles.routes');

const router = express.Router();

router.use('/authors', authorsRoutes);
router.use('/articles', articlesRoutes);

module.exports = router;