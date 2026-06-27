const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const ClientAccount = require('../models/ClientAccount');
const AppError = require('../utils/AppError');
const { sanitizeString } = require('../utils/sanitize');

const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const messages = errors.array().map(e => e.msg);
      throw new AppError(messages.join('. '), 400, 'VALIDATION_ERROR');
    }

    let { name, email, password, staffSecretKey, adminSecretKey, CompanyName, BillingReference } = req.body;

    name = sanitizeString(name);
    email = sanitizeString(email);

    CompanyName = sanitizeString(CompanyName);
    BillingReference = sanitizeString(BillingReference);

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');
    }

    let role = 'client';
    if (staffSecretKey) {
      const staffKey = staffSecretKey.split('_');
      if (!staffKey[1]) {
        throw new AppError('Invitation Token Invalid', 401, 'INVITATION_TOKEN_INVALID');
      }
      if (staffKey[0] === process.env.STAFF_SECRET_KEY) {
        if (staffKey[1] === 'agent') {
          role = 'agent';
        } else if (staffKey[1] === 'supervisor') {
          role = 'supervisor';
        }
      }
    } else if (adminSecretKey && adminSecretKey === process.env.ADMIN_SECRET_KEY) {
      role = 'admin';
    }

    if (role === 'client' && (!CompanyName || !BillingReference)) {
      if (!CompanyName) {
        throw new AppError('Company Name is required', 400, 'VALIDATION_ERROR');
      }

      if (!BillingReference) {
        throw new AppError('Billing Reference is required', 400, 'VALIDATION_ERROR');
      }
    }

    const user = await User.create({ name, email, password, role });
    if (role === 'client') {
      const clientAccount = await ClientAccount.create({ User: user._id, CompanyName, BillingReference });
    }

    res.status(201).json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const messages = errors.array().map(e => e.msg);
      throw new AppError(messages.join('. '), 400, 'VALIDATION_ERROR');
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    // if (user.role === 'client') {
    //   const clientAccount = await ClientAccount.findOne({ User: user._id });
    //   if (clientAccount.IsVerified === false) {
    //     throw new AppError('Varification is pending please contact to admin', 403, 'NOT_VARIFIED');
    //   }
    // }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

const profile = async (req, res, next) => {
  const user = req.user;
  let clientAccountObj = {};
  if (user.role === 'client') {
    const clientAccount = await ClientAccount.findOne({ User: user._id });
    clientAccountObj = clientAccount.toJSON();
  }
  const data = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  }

  if (user.role === 'client') {
    data.clientAccountObj = clientAccountObj;
  }

  res.status(200).json({
    success: true,
    data
  });
}

module.exports = { register, login, profile }