const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    personId: {
        type: String,
        required: true,
        minlength: 10,
        maxlength: 10,
        unique: true
    },
    personName: {
        type: String,
        required: true
    },
    passwordHash: {
        type: String,
        required: true
    }
});

const User = mongoose.model('User', userSchema);

module.exports = User;