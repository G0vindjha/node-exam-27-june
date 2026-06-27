const { body } = require('express-validator');

const createTicketValidator = [
  body('Title')
    .notEmpty().withMessage('Title is required')
    .trim(),
  body('Description')
    .notEmpty().withMessage('Description is required')
    .trim(),
  body('Priority')
    .notEmpty().withMessage('Priority is required')
    .isIn(['low', 'normal', 'high', 'urgent']).withMessage('Priority should be in low, normal, high, urgent'),
  body('Category')
    .notEmpty().withMessage('Category is required')
    .isObject().withMessage('Category must be an object'),
  body('Category.Name')
    .notEmpty().withMessage('Category Name is required')
    .trim(),
  body('Category.Type')
    .notEmpty().withMessage('Category Type is required')
    .isIn(['ticket', 'article']).withMessage('Type should be in ticket or article')
];

module.exports = { createTicketValidator }

