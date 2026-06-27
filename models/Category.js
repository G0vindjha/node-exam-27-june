const mongoose = require('mongoose');
const { ref } = require('node:process');

const CategorySchema = new mongoose.Schema({
    Name:{
        type:String,
        required:[true, 'Name is Required']
    },
    Type:{
        type:String,
        enum:{
            values:['ticket', 'article'],
            message: 'Type should be in ticket or article'
        },
        required:[true, 'Type is Required']
    },
    IsActive:{
        type: Boolean,
        default: true
    },
    CreatedDate:{
        type: Date,
        default: Date.now
    }

});

const Category = mongoose.model('Category', CategorySchema)

module.exports = Category;