const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const trainingTopics = [
    "UiPath Fundamentals",
    "Process Analysis and Automation Design",
    "Working with Queues and Orchestrator",
    "Exception Handling and Troubleshooting"
];

var trainingSessionSchema = new Schema(
{
    trainingTopic: {
		type: String,
		required: true,
		enum: trainingTopics,
    },
    personName: {
		type: String,
		required: true,
    },
    personId: {
		type: String,
		required: true,
            minlength: 10,
            maxlength: 10
    },
    sessionDate: {
		type: Date,
		required: true,
    },
    cardNumber: {
		type: String,
		required: true,
    },
    cardExpiry: {
		type: String,
		required: true,
    },
    securityCode: {
		type: String,
		required: true,
    },
},
{
    timestamps: true,
},
);
var trainingSessions = mongoose.model("TrainingSession", trainingSessionSchema);

module.exports = trainingSessions;
