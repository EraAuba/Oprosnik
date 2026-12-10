const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema({
    formId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Form",
        required: true
    },
    answers: [
        {
            questionId: Number,
            optionId: String
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Answer = mongoose.model("Answer", answerSchema);

module.exports = Answer;