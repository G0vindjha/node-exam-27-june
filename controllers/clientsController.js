const { validationResult } = require('express-validator');
const ClientAccount = require('../models/ClientAccount');
const AuditLog = require('../models/AuditLog');
const AppError = require('../utils/AppError');

const getAllClients = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, verified, CompanyName } = req.query;

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

        const filter = {};
        if (verified) filter.IsVerified = verified;
        if (CompanyName) filter.CompanyName = CompanyName;

        const clientAccount = await ClientAccount.find(filter).populate([{ path: 'User', select: 'name email' }]).skip((pageNum - 1) * limitNum).limit(limitNum);

        res.status(200).json({ success: true, data: { clientAccount } });
    } catch (error) {
        next(error);
    }
};

const getClientProfile = async (req, res, next) => {
    try {

        const clientAccount = await ClientAccount.findOne({ _id: req.params.id });
        if (!clientAccount) {
            throw new AppError('Client data not found', 404, 'NOT_FOUND');
        }

        console.log(clientAccount.User.toString(), req.user.id, req.user.role);
        if (clientAccount.User.toString() !== req.user.id && req.user.role !== 'admin') {
            throw new AppError('You are not authorize to view data', 403, 'UNAUTHORIZE');
        }

        res.status(200).json({ success: true, data: { clientAccount } });
    } catch (error) {
        next(error);
    }
}

const verifyClient = async (req, res, next) => {
    try {
        const clientAccount = await ClientAccount.findOne({ _id: req.params.id });
        if (!clientAccount) {
            throw new AppError('Client data not found', 404, 'NOT_FOUND');
        }

        clientAccount.IsVerified = true;
        await clientAccount.save();

        await AuditLog.create({ User: req.user.id, Action: 'Verify Client', EntityTypeAffected: "clientAccount", EntityIdAffected: req.params.id, Metadata: `Client is verified by ${req.user.name}` })

        res.status(200).json({ success: true, data: { Message: 'Client verified successfully', clientAccount } });
    } catch (error) {
        next(error);
    }
}

const deactivateClient = async (req, res, next) => {
    try {
        const clientAccount = await ClientAccount.findOne({ _id: req.params.id });
        if (!clientAccount) {
            throw new AppError('Client data not found', 404, 'NOT_FOUND');
        }

        clientAccount.IsVerified = false;
        await clientAccount.save();

        await AuditLog.create({ User: req.user.id, Action: 'Deactivate Client', EntityTypeAffected: "clientAccount", EntityIdAffected: req.params.id, Metadata: `Client is Deactivated by ${req.user.name}` })

        res.status(200).json({ success: true, data: { Message: 'Client Deactivate successfully', clientAccount } });
    } catch (error) {
        next(error);
    }
}

module.exports = { getAllClients, getClientProfile, verifyClient, deactivateClient }