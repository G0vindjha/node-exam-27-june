const { validationResult } = require('express-validator');
const ClientAccount = require('../models/ClientAccount');
const AuditLog = require('../models/AuditLog');
const AppError = require('../utils/AppError');

const getUsers = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, role } = req.query;

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

        const filter = {};
        if (role) filter.role = role;

        const user = await User.find(filter).skip((pageNum - 1) * limitNum).limit(limitNum);

        res.status(200).json({ success: true, data: { user } });
    } catch (error) {
        next(error);
    }
}

const deactivateUser = async (req, res, next) => {
    try {
        const user = await User.findOne({ _id: req.params.id });
        if (!user) {
            throw new AppError('Client data not found', 404, 'NOT_FOUND');
        }

        user.IsActive = false;
        await user.save();

        await AuditLog.create({ User: req.user.id, Action: 'deactivateUser', EntityTypeAffected: "User", EntityIdAffected: req.params.id, Metadata: `User is deactivate by ${req.user.name}` })

        res.status(200).json({ success: true, data: { Message: 'user deactivate successfully', user } });
    } catch (error) {
        next(error);
    }
}

const listAuditlogs = async (req, res, next) => {

}


module.exports = { getUsers, deactivateUser, listAuditlogs }
