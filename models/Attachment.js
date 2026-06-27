const mongoose = require('mongoose');
const { ref } = require('node:process');

const AttachmentSchema = new mongoose.Schema({
    Ticket:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'Ticket',
        required:[true, 'Ticket id is Required']
    },
    User:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:[true, 'User id is Required']
    },
    OriginalFileName:{
        type: String,
        required:[true, 'Original File Name is Required']
    },
    GeneratedStorageKey:{
        type: String,
        required:[true, 'Storage Key is Required']
    },
    MimeType:{
        type: String,
        required:[true, 'MimeType is Required']
    },
    Size:{
        type: Number,
        required:[true, 'Size is Required']
    },
    CreatedDate:{
        type: Date,
        default: Date.now
    }

});

const Attachment = mongoose.model('Attachment', AttachmentSchema)

module.exports = Attachment;