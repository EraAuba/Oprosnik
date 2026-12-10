const mongoose = require("mongoose")

const formSchema = new mongoose.Schema({
    title: String,
    questions: Array,
    status: {
        type: String,
        enum: ["draft", "published", "closed"]
        },
    createdAt: Date,
    updatedAt: Date
});

const Form = mongoose.model("Form", formSchema, "surveys");

module.exports = Form;