require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

const personId = process.env.NEW_USER_ID;
const personName = process.env.NEW_USER_NAME;
const password = process.env.NEW_USER_PASSWORD;

if (!personId || personId.length !== 10 || !personName || !password) {
    console.error('Check NEW_USER_ID, NEW_USER_NAME and NEW_USER_PASSWORD in .env');
    process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'rpaTraining'
})
    .then(() => User.find({ personId: personId }))
    .then((usersFound) => {
        if (usersFound.length > 0) {
            throw new Error('An account already exists for this participant ID.');
        }

        return bcrypt.hash(password, 10);
    })
    .then((passwordHash) => {
        return User.create({
            personId: personId,
            personName: personName,
            passwordHash: passwordHash
        });
    })
    .then(() => {
        console.log('Account created. Remove the temporary NEW_USER_* values from .env.');
        return mongoose.disconnect();
    })
    .catch((err) => {
        console.error('Could not create account:', err.message);

        return mongoose.disconnect().then(() => {
            process.exitCode = 1;
        });
    });