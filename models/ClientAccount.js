const mongoose = require('mongoose');
const { ref } = require('node:process');

const ClientAccountSchema = new mongoose.Schema({
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User id is Required']
    },
    CompanyName: {
        type: String,
        required: [true, 'CompanyName is Required']
    },
    BillingReference: {
        type: String,
        required: [true, 'BillingReference is Required']
    },
    IsVerified: {
        type: Boolean,
        default:false
    },
    CreatedDate: {
        type: Date,
        default: Date.now
    }

});

ClientAccountSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.__v;
    return obj;
};


const ClientAccount = mongoose.model('ClientAccount', ClientAccountSchema)

module.exports = ClientAccount;