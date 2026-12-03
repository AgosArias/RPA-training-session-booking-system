const express = require("express");
const connectToDatabase = require("../config/database");
const createError = require("http-errors");
const trainingSession = require("../models/trainingSession");

const trainingSessionRouter = express.Router();

trainingSessionRouter.use((req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
});

trainingSessionRouter.route('/')
.get((req,res,next) => {
    connectToDatabase()
      .then(() => trainingSession.find())
      .then((trainingSessionfound) => {
            res.render('currentorder', {
          trainingSessionList: trainingSessionfound,
                title: 'All Training Sessions'
        });
      })
      .catch((err) => next(err));
  })
.post((req, res, next) => {
})
.put((req, res, next) => {
})
.delete((req, res, next) => {
});


trainingSessionRouter.route('/create')
.get((req,res,next) => {
    res.render('newtrainingSession.ejs', { title: 'RPA Training Sessions' });   
  })

  .post((req, res, next) => {
    connectToDatabase()
      .then(() => trainingSession.create(req.body))
      .then(() => trainingSession.find())
      .then((trainingSessionfound) => {
            res.render('currentorder', {
          trainingSessionList: trainingSessionfound,
                title: 'All Training Sessions'
        });
      })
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

trainingSessionRouter
  .route("/:id/edit")
  .get((req, res, next) => {
    connectToDatabase()
      .then(() => trainingSession.findById(req.params.id))
      .then((trainingSessionFound) => {
        if (!trainingSessionFound) {
          return next(createError(404, "Training session not found"));
        }

        res.render("edittrainingSession", {
          title: "Edit Training Session",
          trainingSession: trainingSessionFound,
        });
      })
      .catch((err) => next(err));
  })
  .post((req, res, next) => {
    connectToDatabase()
      .then(() =>
        trainingSession.findByIdAndUpdate(req.params.id, req.body,
            {
                new: true, 
                runValidators: true
            }
        ),
      )
      .then((updatedSession) => {
        if (!updatedSession) {
          return next(createError(404, "Training session not found"));
        }

        return trainingSession.find();
      })
      .then((trainingSessionFound) => {
        if (!trainingSessionFound) {
          return;
        }

        res.render("currentorder", {
          trainingSessionList: trainingSessionFound,
          title: "All Training Sessions",
        });
      })
      .catch((err) => next(err));
  });


trainingSessionRouter.post('/:id/delete', (req, res, next) => {
    connectToDatabase()
        .then(() => trainingSession.findByIdAndDelete(req.params.id))
        .then((deletedSession) => {
            if (!deletedSession) {
                return next(createError(404, 'Training session not found'));
            }

            return trainingSession.find();
        })
        .then((trainingSessionFound) => {
            if (!trainingSessionFound) {
                return;
            }

            res.render('currentorder', {
                trainingSessionList: trainingSessionFound,
                title: 'All Training Sessions'
            });
        })
        .catch((err) => next(err));
});

module.exports = trainingSessionRouter;