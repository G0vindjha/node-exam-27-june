const express = require('express');
const Router = express.Router();

const { authenticate, authorize } = require('../middleware/auth');
const { createTicketValidator } = require('../validators/ticketValidator');
const { commentValidator } = require('../validators/commentValidator');
const { createTicket, getAllTicket, getTicket, updateTicket, updateStatus, assignTicket, uploadImage, getAttachments, getQueueTickets } = require('../controllers/ticketcontroller');
const { addComments, getComments } = require('../controllers/commentsController');
const upload = require('../middleware/upload');


Router.post('/', authenticate, authorize('client'), createTicketValidator,  createTicket);

Router.get('/', authenticate, getAllTicket);

Router.get('/:id', authenticate, getTicket);

Router.put('/:id', authenticate, updateTicket);

Router.patch('/:id/status', authenticate, authorize('agent', 'supervisor', 'admin'), updateStatus);

Router.patch('/:id/assign', authenticate, authorize('supervisor', 'admin'), assignTicket);

Router.post('/:id/attachments', authenticate, upload.single('attachment'), uploadImage);

Router.get('/:id/attachments', authenticate, getAttachments);

Router.get('/queue', authenticate, authorize('agent', 'supervisor', 'admin'), getQueueTickets);

Router.post('/:id/comments', authenticate, commentValidator, addComments);

Router.get('/:id/comments', authenticate, getComments);

module.exports = Router;