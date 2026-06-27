const express = require('express');
const Router = express.Router();
const { authenticate } = require('../middleware/auth');
const { downloadAttachments } = require('../controllers/ticketcontroller');

Router.get('/:id/download', authenticate, downloadAttachments);

module.exports = Router;