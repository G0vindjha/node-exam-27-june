const express = require('express');
const Router = express.Router();

const { authenticate, authorize } = require('../middleware/auth');
const { getUsers, deactivateUser, listAuditlogs } = require('../controllers/adminController');

Router.get('/users', getUsers);
Router.patch('/users/:id/deactivate', deactivateUser);
Router.get('/audit-logs', listAuditlogs);

module.exports = Router;