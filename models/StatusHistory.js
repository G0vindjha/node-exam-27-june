const mongoose = require('mongoose');
const { ref } = require('node:process');

const StatusHistorySchema = new mongoose.Schema({
    Ticket: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ticket',
        required: [true, 'Ticket id is Required']
    },
    FromStatus: {
        type: String,
        required: [true, 'Channel is Required']
    },
    ToStatus: {
        type: String,
        required: [true, 'EventType is Required']
    },
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User id is Required']
    },
    ChangedDate: {
        type: Date,
        default: Date.now
    }

});

const StatusHistory = mongoose.model('StatusHistory', StatusHistorySchema)

module.exports = StatusHistory