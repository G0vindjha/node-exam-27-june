const mongoose = require('mongoose');
const { ref } = require('node:process');

const TicketSchema = new mongoose.Schema({
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User id is Required']
    },
    Category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category id is Required']
    },
    Title:{
        type:String,
        required:[true, 'Title is Required']
    },
    Description: {
        type: String,
        required: [true, 'Description is Required']
    },
    Priority:{
        type:String,
        enum:{
            values:['low', 'normal', 'high', 'urgent'],
            message: 'Priority should be in low, normal, high, urgent'
        },
        required:[true, 'Priority is Required']
    },
    Status:{
        type:String,
        enum:{
            values:['open', 'in_progress', 'resolved', 'closed', 'reopened'],
            message: 'Status should be in open, in_progress, resolved, closed, reopened'
        },
        default: 'open'
    },
    adssignedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    CreatedDate: {
        type: Date,
        default: Date.now
    },
    UpdatedDate: {
        type: Date,
        default: Date.now
    }

});

TicketSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.__v;
    return obj;
};

const Ticket = mongoose.model('Ticket', TicketSchema)

module.exports = Ticket
