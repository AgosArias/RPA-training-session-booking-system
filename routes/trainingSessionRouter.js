const express = require("express");
const connectToDatabase = require("../config/database");
const createError = require("http-errors");
const trainingSession = require("../models/trainingSession");

const trainingSessionRouter = express.Router();

trainingSessionRouter.route('/')
    .get((req, res, next) => {
        const now = new Date();

        connectToDatabase()
            .then(() =>
                trainingSession.find({
                    personId: req.session.user.personId,
                    sessionDate: { $gte: now }
                })
            )
            .then((trainingSessionFound) => {
                res.render('currentorder', {
                    trainingSessionList: trainingSessionFound,
                    title: 'Upcoming Training Sessions'
                });
            })
            .catch((err) => next(err));
    });


trainingSessionRouter.route('/create')
.get((req, res, next) => {
    res.render('newtrainingSession.ejs', {
        title: 'RPA Training Sessions',
        personName: req.session.user.personName,
        personId: req.session.user.personId
    });
})

  .post((req, res, next) => {
    connectToDatabase()
      .then(() => trainingSession.create({
          trainingTopic: req.body.trainingTopic,
          sessionDate: req.body.sessionDate,
          cardNumber: req.body.cardNumber,
          cardExpiry: req.body.cardExpiry,
          securityCode: req.body.securityCode,
          personName: req.session.user.personName,
          personId: req.session.user.personId
      }))
      .then(() => res.redirect('/trainingSession'))
      .catch((err) => next(err));
  })

  .put((req, res, next) => {
    res.statusCode = 403;
    res.end('PUT operation not supported on /trainingSession/create');
  })

  .delete((req, res, next) => {
    res.statusCode = 403;
    res.end("Delete operation not  supported on /trainingSession/create");
  });

trainingSessionRouter.route('/:id/edit')
    .get((req, res, next) => {
        connectToDatabase()
            .then(() => trainingSession.findById(req.params.id))
            .then((sessionFound) => {
                if (
                    !sessionFound ||
                    sessionFound.personId !== req.session.user.personId
                ) {
                    throw createError(404, 'Training session not found');
                }

                res.render('edittrainingSession', {
                    title: 'Edit Training Session',
                    trainingSession: sessionFound
                });
            })
            .catch((err) => next(err));
    })
    .post((req, res, next) => {
        connectToDatabase()
            .then(() => trainingSession.findById(req.params.id))
            .then((sessionFound) => {
                if (
                    !sessionFound ||
                    sessionFound.personId !== req.session.user.personId
                ) {
                    throw createError(404, 'Training session not found');
                }

                const update = {
                    trainingTopic: req.body.trainingTopic,
                    sessionDate: req.body.sessionDate,
                    cardNumber: req.body.cardNumber,
                    cardExpiry: req.body.cardExpiry,
                    securityCode: req.body.securityCode
                };

                return trainingSession.findByIdAndUpdate(
                    req.params.id,
                    update,
                    {
                        new: true,
                        runValidators: true
                    }
                );
            })
            .then((updatedSession) => {
                if (!updatedSession) {
                    throw createError(404, 'Training session not found');
                }

                return trainingSession.find({
                    personId: req.session.user.personId
                });
            })
            .then((trainingSessionFound) => {
                res.render('currentorder', {
                    trainingSessionList: trainingSessionFound,
                    title: 'All Training Sessions'
                });
            })
            .catch((err) => next(err));
    });

trainingSessionRouter.post('/:id/delete', (req, res, next) => {
    connectToDatabase()
        .then(() => trainingSession.findById(req.params.id))
        .then((sessionFound) => {
            if (
                !sessionFound ||
                sessionFound.personId !== req.session.user.personId
            ) {
                throw createError(404, 'Training session not found');
            }

            return trainingSession.findByIdAndDelete(req.params.id);
        })
        .then(() =>
            trainingSession.find({
                personId: req.session.user.personId
            })
        )
        .then((trainingSessionFound) => {
            res.render('currentorder', {
                trainingSessionList: trainingSessionFound,
                title: 'All Training Sessions'
            });
        })
        .catch((err) => next(err));
});
function dateForInput(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return date.getFullYear() + '-' + month + '-' + day;
}

trainingSessionRouter.route('/report')
    .get((req, res, next) => {
        const endDate = new Date();
        const startDate = new Date();

        startDate.setDate(startDate.getDate() - 30);

        res.render('trainingSessionReportForm', {
            title: 'Training Session Report',
            personName: req.session.user.personName,
            startDate: dateForInput(startDate),
            endDate: dateForInput(endDate)
        });
    })
    .post((req, res, next) => {
        const personName = (req.body.personName || '').trim();

        if (
            !personName ||
            !req.body.startDate ||
            !req.body.endDate
        ) {
            return next(createError(400, 'Complete all report fields'));
        }

        // El nombre debe corresponder a la cuenta autenticada.
        if (personName !== req.session.user.personName) {
            return next(createError(403, 'The name does not match your account'));
        }

        const startDate = new Date(req.body.startDate + 'T00:00:00');
        const endDate = new Date(req.body.endDate + 'T23:59:59.999');

        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime()) ||
            startDate > endDate
        ) {
            return next(createError(400, 'Enter a valid date range'));
        }

        connectToDatabase()
            .then(() =>
                trainingSession.find({
                    personId: req.session.user.personId,
                    sessionDate: {
                        $gte: startDate,
                        $lte: endDate
                    }
                })
            )
            .then((trainingSessionFound) => {
                res.render('trainingSessionReport', {
                    title: 'Training Session Report',
                    personName: req.session.user.personName,
                    startDate: req.body.startDate,
                    endDate: req.body.endDate,
                    trainingSessionList: trainingSessionFound
                });
            })
            .catch((err) => next(err));
    });

module.exports = trainingSessionRouter;
