const { body } = require('express-validator');

const commentValidator = [
    body('Body')
        .notEmpty().withMessage('Body is required')
        .trim()
        .isLength({ max: 2000 })
];

module.exports = { commentValidator }

