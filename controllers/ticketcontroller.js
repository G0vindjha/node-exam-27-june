const { validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');
const ClientAccount = require('../models/ClientAccount');
const User = require('../models/User');
const CategoryModel = require('../models/Category');
const StatusHistory = require('../models/StatusHistory');
const Comment = require('../models/Comment');
const Attachment = require('../models/Attachment');
const Ticket = require('../models/Ticket');
const AuditLog = require('../models/AuditLog');
const AppError = require('../utils/AppError');
const { sanitizeString } = require('../utils/sanitize');
const cache = require('../utils/cache');


const createTicket = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const messages = errors.array().map(e => e.msg);
            throw new AppError(messages.join('. '), 400, 'VALIDATION_ERROR');
        }
        const clientAccount = await ClientAccount.findOne({ User: req.user.id });

        if (clientAccount.IsVerified === false) {
            throw new AppError('Varification is pending please contact to admin', 403, 'NOT_VARIFIED');
        }

        let { Category, Title, Description, Priority } = req.body;

        Title = sanitizeString(Title);
        Description = sanitizeString(Description);
        Priority = sanitizeString(Priority);

        let category = {};
        if (Category) {
            category = await CategoryModel.findOne({ Name: Category.Name });
            if (!category) {
                category = await CategoryModel.create({ Name: Category.Name, Type: Category.Type });
            }
        }

        const ticket = await Ticket.create({ User: req.user.id, Category: category._id, Title, Description, Priority });

        await StatusHistory.create({ Ticket: ticket._id, FromStatus: 'open', ToStatus: 'open', User: req.user.id })


        res.status(201).json({
            success: true,
            data: {
                ticket
            }
        });
    } catch (error) {
        next(error);
    }
};

const getAllTicket = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, Status, Category, Priority, adssignedUser, Title, Description } = req.query;

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

        const cacheKey = `tickets_${pageNum}_${limitNum}_${Status || ''}_${Category || ''}_${Priority || ''}_${adssignedUser || ''}_${Title || ''}_${Description || ''}`;

        const cached = cache.get(cacheKey);
        if (cached) {
            console.log('cached');
            return res.status(200).json(cached);
        }

        const filter = {};

        if (req.user.role === 'client') {
            filter.User = req.user.id;
        }

        if (Status) filter.Status = Status;
        if (Category) filter.Category = Category;
        if (Priority) filter.Priority = Priority;
        if (adssignedUser) filter.adssignedUser = adssignedUser;
        if (Title) filter.Title = new RegExp(sanitizeString(Title), 'i');
        if (Description) filter.Description = new RegExp(sanitizeString(Description), 'i');

        const tickets = await Ticket.find(filter).skip((pageNum - 1) * limitNum).limit(limitNum).sort({ priority: -1, CreatedDate: -1, UpdatedDate: -1 });

        const response = { success: true, data: { tickets } };
        cache.set(cacheKey, response);

        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
}

const getTicket = async (req, res, next) => {
    try {
        const ticket = await Ticket.findOne({ _id: req.params.id });
        if (!ticket) {
            throw new AppError('Ticket not found', 404, 'NOT_FOUND');
        }

        if (req.user.role === 'client' && ticket.User.toString() !== req.user.id) {
            throw new AppError('You are not authorize to view data', 403, 'UNAUTHORIZE');
        }
        const statusHistory = await StatusHistory.find({ Ticket: ticket._id });
        const commentCount = await Comment.countDocuments({ Ticket: ticket._id });
        const attachmentsCount = await Attachment.countDocuments({ Ticket: ticket._id });
        const ticketObj = ticket.toJSON();
        ticketObj.statusHistory = statusHistory;
        ticketObj.commentCount = commentCount;
        ticketObj.attachmentsCount = attachmentsCount;

        res.status(200).json({ success: true, data: { ticketObj } });
    } catch (error) {
        next(error);
    }
}

const updateTicket = async (req, res, next) => {
    try {
        const ticket = await Ticket.findOne({ _id: req.params.id });

        if (!ticket) {
            throw new AppError('Ticket not found', 404, 'NOT_FOUND');
        }

        if (req.user.role === 'client' && ticket.User.toString() !== req.user.id) {
            throw new AppError('You are not authorize to view data', 403, 'UNAUTHORIZE');
        }

        const allowedFields = ['Title', 'Description', 'Priority', 'Category'];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = sanitizeString(req.body[field]);
            }
        }

        Object.assign(ticket, updates);
        await ticket.save();
        cache.flushAll();

        res.status(200).json({
            success: true,
            data: { ticket }
        });
    } catch (error) {
        next(error);
    }
}

const updateStatus = async (req, res, next) => {
    try {
        const ticket = await Ticket.findOne({ _id: req.params.id });

        if (!ticket) {
            throw new AppError('Ticket not found', 404, 'NOT_FOUND');
        }

        let { status } = req.body;

        const allowedOperation = {
            "open": "in_progress",
            "in_progress": "resolved",
            "resolved": "closed",
            "closed": "resolved"
        }
        if (allowedOperation[ticket.Status] !== status) {
            throw new AppError('Allowed operation not permited', 400, 'FORBIDDEN');
        }

        ticket.Status = status;
        await ticket.save();
        cache.flushAll();

        res.status(200).json({
            success: true,
            data: { ticket }
        });

    } catch (error) {
        next(error);
    }
}

const assignTicket = async (req, res, next) => {
    try {
        const ticket = await Ticket.findOne({ _id: req.params.id });

        if (!ticket) {
            throw new AppError('Ticket not found', 404, 'NOT_FOUND');
        }

        let { adssignedUser } = req.body;
        const user = await User.findOne({ _id: adssignedUser, IsActive: true });
        if (!user) {
            throw new AppError('User not found', 404, 'NOT_FOUND');
        }

        ticket.adssignedUser = user._id;
        await ticket.save();
        cache.flushAll();

        res.status(200).json({
            success: true,
            data: { ticket }
        });

    } catch (error) {
        next(error);
    }
}

const uploadImage = async (req, res, next) => {
    try {
        const ticket = await Ticket.findOne({ _id: req.params.id });
        if (!ticket) {
            if (req.file) {
                fs.unlinkSync(file.path);
            }
            throw new AppError('Ticket not found', 404, 'NOT_FOUND');
        }
        console.log(req.file);
        if (!req.file || req.file.length === 0) {
            throw new AppError('No files uploaded', 400, 'NO_FILES');
        }

        const FileType = require('file-type');
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'Filetext/plain'];
        const validFiles = [];


        const fileBuffer = fs.readFileSync(req.file.path);
        const type = await FileType.fromBuffer(fileBuffer);

        if (!type || !allowedTypes.includes(type.mime)) {
            fs.unlinkSync(file.path);
            throw new AppError(`Only JPEG, PNG, and Pdf are allowed`, 400, 'INVALID_FILE_TYPE');
        }

        const attachment = await Attachment.create({ Ticket: req.params.id, User: req.user.id, OriginalFileName: req.file.originalname, GeneratedStorageKey: req.file.filename, MimeType: req.file.mimetype, Size: req.file.size })
        cache.flushAll();

        res.status(201).json({
            success: true,
            data: { attachment }
        });

    } catch (error) {
        next(error);
    }
};

const getAttachments = async (req, res, next) => {
    try {
        const ticket = await Ticket.findOne({ _id: req.params.id });
        if (!ticket) {
            throw new AppError('Ticket not found', 404, 'NOT_FOUND');
        }
        const attachment = await Attachment.find({ Ticket: req.params.id });

        res.status(200).json({
            success: true,
            data: { attachment }
        });

    } catch (error) {
        next(error);
    }
}

const downloadAttachments = async (req, res, next) => {
    try {
        const attachment = await Attachment.findOne({ _id: req.params.id });
        if (!attachment) {
            throw new AppError('Attachment not found', 404, 'NOT_FOUND');
        }
        const file = path.join(__dirname, '..', 'uploads', attachment.GeneratedStorageKey);

        res.download(file, (err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    error: {
                        code: 'SOMETHING_WENT_WRONG',
                        message: 'Could not download the file'
                    }
                });
            }
        });
    } catch (error) {
        next(error);
    }
}

const getQueueTickets = async (req, res, next) => {
    const ticket = await Ticket.find({ Status: { $in: ['in_progress', 'open'] }, adssignedUser:''  });
    res.status(200).json({
        success: true,
        data: { ticket }
    });
}


module.exports = { createTicket, getAllTicket, getTicket, updateTicket, updateStatus, assignTicket, uploadImage, getAttachments, downloadAttachments, getQueueTickets }