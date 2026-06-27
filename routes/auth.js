const express = require('express');

const { register, login, profile } = require('../controllers/authController');
const { registerValidator, loginValidator } = require('../validators/authValidator');
const { authenticate } = require('../middleware/auth');

const Router = express.Router();

Router.post('/register', registerValidator, register);
Router.post('/login', loginValidator, login);
Router.post('/me', authenticate, profile);

module.exports = Router;