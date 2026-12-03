const express = require("express");
const connectToDatabase = require("../config/database");
const createError = require("http-errors");
const trainingSession = require("../models/trainingSession");

const trainingSessionRouter = express.Router();

function dateForInput(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return date.getFullYear() + "-" + month + "-" + day;
}

function dateTimeForInput(date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${dateForInput(date)}T${hours}:${minutes}`;
}

trainingSessionRouter.route("/").get((req, res, next) => {
  const now = new Date();

  connectToDatabase()
    .then(() =>
      trainingSession.find({
        sessionDate: { $gte: now },
      }),
    )
    .then((trainingSessionFound) => {
      res.render("currentorder", {
        trainingSessionList: trainingSessionFound,
        title: "Upcoming Training Sessions",
      });
    })
    .catch((err) => next(err));
});

trainingSessionRouter
  .route("/create")
  .get((req, res, next) => {
    res.render("newtrainingSession.ejs", {
      title: "RPA Training Sessions",
    });
  })

  .post((req, res, next) => {
    connectToDatabase()
      .then(() =>
        trainingSession.create({
          trainingTopic: req.body.trainingTopic,
          personName: req.body.personName,
          personId: req.body.personId,
          sessionDate: req.body.sessionDate,
          cardNumber: req.body.cardNumber,
          cardExpiry: `${req.body.expiryMonth}/${String(req.body.expiryYear).slice(-2)}`,
          securityCode: req.body.securityCode,
        }),
      )
      .then(() => res.redirect("/trainingSession"))
      .catch((err) => next(err));
  })

  .put((req, res, next) => {
    res.statusCode = 403;
    res.end("PUT operation not supported on /trainingSession/create");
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
      .then((sessionFound) => {
        if (!sessionFound) {
          throw createError(404, "Training session not found");
        }

        res.render("edittrainingSession", {
          title: "Edit Training Session",
          trainingSession: sessionFound,
          sessionDate: dateTimeForInput(sessionFound.sessionDate),
        });
      })
      .catch((err) => next(err));
  })
  .post((req, res, next) => {
    connectToDatabase()
      .then(() => trainingSession.findById(req.params.id))
      .then((sessionFound) => {
        if (!sessionFound) {
          throw createError(404, "Training session not found");
        }

        const update = {
          trainingTopic: req.body.trainingTopic,
          sessionDate: req.body.sessionDate,
        };

        return trainingSession.findByIdAndUpdate(req.params.id, update, {
          new: true,
          runValidators: true,
        });
      })
      .then((updatedSession) => {
        if (!updatedSession) {
          throw createError(404, "Training session not found");
        }

        res.redirect("/trainingSession");
      })
      .catch((err) => next(err));
  });

trainingSessionRouter.post("/:id/delete", (req, res, next) => {
  connectToDatabase()
    .then(() => trainingSession.findByIdAndDelete(req.params.id))
    .then((deletedSession) => {
      if (!deletedSession) {
        throw createError(404, "Training session not found");
      }
    })
    .then(() => res.redirect("/trainingSession"))
    .catch((err) => next(err));
});

trainingSessionRouter
  .route("/report")
  .get((req, res, next) => {
    const endDate = new Date();
    const startDate = new Date();

    startDate.setDate(startDate.getDate() - 30);

    res.render("trainingSessionReportForm", {
      title: "Training Session Report",
      startDate: dateForInput(startDate),
      endDate: dateForInput(endDate),
    });
  })
  .post((req, res, next) => {
    const personName = (req.body.personName || "").trim();
    const personId = (req.body.personId || "").trim();

    if (
      !personName ||
      !/^\d{10}$/.test(personId) ||
      !req.body.startDate ||
      !req.body.endDate
    ) {
      return next(
        createError(400, "Enter a name, a 10-digit participant ID, and both dates"),
      );
    }

    const startDate = new Date(req.body.startDate + "T00:00:00");
    const endDate = new Date(req.body.endDate + "T23:59:59.999");

    if (
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      startDate > endDate
    ) {
      return next(createError(400, "Enter a valid date range"));
    }

    connectToDatabase()
      .then(() =>
        trainingSession.find({
          personName,
          personId,
          sessionDate: {
            $gte: startDate,
            $lte: endDate,
          },
        }),
      )
      .then((trainingSessionFound) => {
        res.render("trainingSessionReport", {
          title: "Training Session Report",
          personName,
          personId,
          startDate: req.body.startDate,
          endDate: req.body.endDate,
          trainingSessionList: trainingSessionFound,
        });
      })
      .catch((err) => next(err));
  });

module.exports = trainingSessionRouter;
