const express = require('express');
const bcrypt = require('bcryptjs');
const connectToDatabase = require('../config/database');
const User = require('../models/user');

const authRouter = express.Router();

authRouter.route('/login')
    .get((req, res, next) => {
        if (req.session.user) {
            return res.redirect('/trainingSession');
        }

        res.render('login', {
            title: 'Log in',
            message: ''
        });
    })
    .post((req, res, next) => {
        const personId = req.body.personId;
        const password = req.body.password;

        if (!personId || !password) {
            return res.status(400).render('login', {
                title: 'Log in',
                message: 'Enter your participant ID and password.'
            });
        }

        connectToDatabase()
            .then(() => User.find({ personId: personId }))
            .then((usersFound) => {
                if (usersFound.length !== 1) {
                    res.status(401).render('login', {
                        title: 'Log in',
                        message: 'Invalid participant ID or password.'
                    });
                    return;
                }

                const userFound = usersFound[0];

                return bcrypt.compare(password, userFound.passwordHash)
                    .then((passwordMatches) => {
                        if (!passwordMatches) {
                            res.status(401).render('login', {
                                title: 'Log in',
                                message: 'Invalid participant ID or password.'
                            });
                            return;
                        }

                        req.session.regenerate((err) => {
                            if (err) {
                                return next(err);
                            }

                            req.session.user = {
                                personId: userFound.personId,
                                personName: userFound.personName
                            };

                            req.session.save((err) => {
                                if (err) {
                                    return next(err);
                                }

                                res.redirect('/trainingSession');
                            });
                        });
                    });
            })
            .catch((err) => next(err));
    });

authRouter.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
        if (err) {
            return next(err);
        }

        res.clearCookie('rpa-training.sid');
        res.redirect('/login');
    });
});

module.exports = authRouter;