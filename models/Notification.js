const mongoose = require('mongoose');
const { ref } = require('node:process');

const NotificationSchema = new mongoose.Schema({
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User id is Required']
    },
    Channel: {
        type: String,
        enum: {
            values: ['email', 'internal'],
            message: 'Status must be either email, internal'
        },
        required: [true, 'Channel is Required']
    },
    EventType: {
        type: String,
        required: [true, 'EventType is Required']
    },
    Payload: {
        type: String,
        required: [true, 'Payload is Required']
    },
    IsRead: {
        type: Boolean,
        required: [true, 'IsRead is Required']
    },
    CreatedDate: {
        type: Date,
        default: Date.now
    }

});

const Notification = mongoose.model('Notification', NotificationSchema)

module.exports = Notification