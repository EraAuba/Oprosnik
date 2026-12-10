require("dotenv").config({
    path: require("node:path").resolve(__dirname, ".env")
});

const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Atlas подключена");
    } catch (error) {
        console.log("Ошибка подключения к MongoDB:", error);
    }
};

module.exports = connectDB;



