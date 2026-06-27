const mongoose = require('mongoose');
const { ref } = require('node:process');

const AuditLogSchema = new mongoose.Schema({
    User:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:[true, 'User id is Required']
    },
    Action:{
        type: String,
        required:[true, 'Action is Required']
    },
    EntityTypeAffected:{
        type: String,
        required:[true, 'Storage Key is Required']
    },
    EntityIdAffected:{
        type: String,
        required:[true, 'MimeType is Required']
    },
    Metadata:{
        type: String,
        required:[true, 'MimeType is Required']
    },
    CreatedDate:{
        type: Date,
        default: Date.now
    }
});

const AuditLog = mongoose.model('AuditLog', AuditLogSchema)

module.exports = AuditLog;