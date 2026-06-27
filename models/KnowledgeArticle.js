const mongoose = require('mongoose');
const { ref } = require('node:process');

const KnowledgeArticleSchema = new mongoose.Schema({
    Category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category id is Required']
    },
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User id is Required']
    },
    Title:{
        type:String,
        required:[true, 'Title is Required']
    },
    Body: {
        type: String,
        required: [true, 'Body is Required']
    },
    Status: {
        type: String,
        enum: {
            values: ['draft', 'published', 'archived'],
            message: 'Status must be either draft, published, archived'
        },
        required: [true, 'Status is Required']
    },
    UpdatedDate: {
        type: Date,
        default: Date.now
    },
    CreatedDate: {
        type: Date,
        default: Date.now
    }

});

const KnowledgeArticle = mongoose.model('KnowledgeArticle', KnowledgeArticleSchema)

module.exports = KnowledgeArticle