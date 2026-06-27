const mongoose = require('mongoose');
const { ref } = require('node:process');

const CommentSchema = new mongoose.Schema({
    Ticket: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ticket',
        required: [true, 'Ticket id is Required']
    },
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User id is Required']
    },
    Body: {
        type: String,
        required: [true, 'Body is Required']
    },
    IsInternal: {
        type: Boolean,
        default:false
    },
    CreatedDate: {
        type: Date,
        default: Date.now
    }

});

const Comment = mongoose.model('Comment', CommentSchema)

module.exports = Comment