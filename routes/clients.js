const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { getAllClients, getClientProfile, verifyClient, deactivateClient } = require('../controllers/clientsController');


const Router = express.Router();

Router.get('/', authenticate, authorize('admin'), getAllClients );
Router.get('/:id', authenticate, getClientProfile);
Router.patch('/:id/verify', authenticate, authorize('admin'), verifyClient);
Router.patch('/:id/deactivate', authenticate, authorize('admin'), deactivateClient);

module.exports = Router;