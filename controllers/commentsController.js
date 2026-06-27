const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');
const { sanitizeString } = require('../utils/sanitize');
const Comment = require('../models/Comment');
const Ticket = require('../models/Ticket');

const addComments = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const messages = errors.array().map(e => e.msg);
            throw new AppError(messages.join('. '), 400, 'VALIDATION_ERROR');
        }
        const ticket = await Ticket.findOne({ User: req.params.id });

        if (ticket) {
            throw new AppError('Ticket not found', 404, 'NOT_FOUND');
        }

        let { Body, IsInternal } = req.body;

        if(req.user.role === 'client'){
            IsInternal = false;
        }

        Body = sanitizeString(Body);

        const comment = await Comment.create({Ticket:req.params.id, User: req.user.id, Body, IsInternal});

        res.status(201).json({
            success: true,
            data: {
                comment
            }
        });

    } catch (error) {
        next(error);
    }
}

const getComments = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

        const filter = {};
        if (req.user.role === 'client') {
            filter.IsInternal = false;
        }
        const comment = await Comment.find(filter).skip((pageNum - 1) * limitNum).limit(limitNum).sort({ CreatedDate: -1 });

        res.status(200).json({
            success: true,
            data: {
                comment
            }
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { addComments, getComments }