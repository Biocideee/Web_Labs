const express = require('express');
const controller = require('../../controllers/api/authors.controller');
const validate = require('../../middleware/validate');
const { idRule, createAuthorRules, updateAuthorRules } = require('../../validators/author.validator');

const router = express.Router();

router.route('/')
  .get(controller.getAll)
  .post(createAuthorRules, validate, controller.create);

router.route('/:id')
  .get(idRule, validate, controller.getOne)
  .put(idRule, updateAuthorRules, validate, controller.update)
  .delete(idRule, validate, controller.remove);

module.exports = router;