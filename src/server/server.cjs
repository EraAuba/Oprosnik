const http = require("node:http");
const connectDB = require("./db.cjs");
const Form = require("../models/form.cjs")
const Answer = require("../models/answer.cjs");
 
const server = http.createServer(async (req, res) => {
    res.setHeader(
        "Access-Control-Allow-Origin",
        process.env.FRONTEND_URL || "http://localhost:5173"
        );
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
    }

    if (req.method === "POST" && req.url === "/api/forms") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });
        req.on("end", async function() {
            try {
                const data = JSON.parse(body);
                console.log(data.title);
                const form = new Form({
                    title: data.title,
                    questions: data.questions,
                    status: "draft"
                });

                await form.save();
                res.statusCode = 201;
                res.end(JSON.stringify({
                    message: "Опрос сохранен"
            }));
            }
            catch (error) {
                console.log(error)

                res.statusCode = 500;
                res.end(JSON.stringify({
                    message: "Ошибка при сохранении опроса"
            }));
            }
        });
    }

    if (req.method === "POST" && req.url === "/api/answers") {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", async () => {
            try {
                const data = JSON.parse(body);

                const form = await Form.findOne({
                    _id: data.formId,
                    status: "published"
                });

                if (!form) {
                    res.statusCode = 404;
                    res.end(JSON.stringify({
                        message: "Опубликованный опрос не найден"
                    }));
                    return;
                }

                const answer = new Answer({
                    formId: data.formId,
                    answers: data.answers
                });

                await answer.save();

                res.statusCode = 201;
                res.end(JSON.stringify({
                    message: "Ответы успешно сохранены"
                }));
            } catch (error) {
                console.log(error);

                res.statusCode = 500;
                res.end(JSON.stringify({
                    message: "Ошибка сохранения ответов"
                }));
            }
        });

        return;
    }

    if (req.method === "PUT" && req.url.endsWith("/publish")) {
        const id = req.url.split("/")[3];

        if (!id || !require("mongoose").isValidObjectId(id)) {
            res.statusCode = 400;
            res.end(JSON.stringify({
                message: "Некорректный ID опроса"
            }));
            return;
        }

        try {
            const form = await Form.findByIdAndUpdate(
                id,
                { status: "published" },
                {
                    returnDocument: "after"
                }
            );

            if (!form) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    message: "Опрос не найден"
                }));
                return;
            }

            res.statusCode = 200;
            res.end(JSON.stringify({
                message: "Опрос опубликован",
                form
            }));
        } catch (error) {
            console.log(error);

            res.statusCode = 500;
            res.end(JSON.stringify({
                message: "Ошибка публикации опроса"
            }));
        }

        return;
    }

    if (req.method === "PUT" && req.url.startsWith("/api/forms/")) {
        const id = req.url.split("/")[3];

        if (!id || !require("mongoose").isValidObjectId(id)) {
            res.statusCode = 400;
            res.end(JSON.stringify({
                message: "Некорректный ID опроса"
            }));
            return;
        }

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", async () => {
            try {
                const data = JSON.parse(body);

                const form = await Form.findByIdAndUpdate(
                    id,
                    {
                        title: data.title,
                        questions: data.questions
                    },
                    {
                        returnDocument: "after",
                        runValidators: true
                    }
                );

                if (!form) {
                    res.statusCode = 404;
                    res.end(JSON.stringify({
                        message: "Опрос не найден"
                    }));
                    return;
                }

                res.statusCode = 200;
                res.end(JSON.stringify({
                    message: "Опрос обновлён",
                    form
                }));
            } catch (error) {
                console.log(error);

                res.statusCode = 500;
                res.end(JSON.stringify({
                    message: "Ошибка обновления опроса"
                }));
            }
        });

        return;
    }

    if (req.method === "GET" && req.url.startsWith("/api/forms/") &&
    req.url.endsWith("/results")) {

        const id = req.url.split("/")[3];

        if (!id || !require("mongoose").isValidObjectId(id)) {
            res.statusCode = 400;
            res.end(JSON.stringify({
                message: "Некорректный ID опроса"
            }));
            return;
        }

        try {
            const form = await Form.findById(id);

            if (!form) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    message: "Опрос не найден"
                }));
                return;
            }

            const results = await Answer.aggregate([
                {
                    $match: {
                        formId: new (require("mongoose").Types.ObjectId)(id)
                    }
                },
                {
                    $unwind: "$answers"
                },
                {
                    $group: {
                        _id: {
                            questionId: "$answers.questionId",
                            optionId: "$answers.optionId"
                        },
                        count: { $sum: 1 }
                    }
                }
            ]);

            res.statusCode = 200;
            res.end(JSON.stringify({
                form,
                totalResponses: await Answer.countDocuments({ formId: id }),
                results
            }));

        } catch (error) {
            console.log(error);

            res.statusCode = 500;
            res.end(JSON.stringify({
                message: "Ошибка получения статистики"
            }));
        }

        return;
    }

    if (req.method === "GET" && req.url.startsWith("/api/public/forms/")) {
        const id = req.url.split("/")[4];

        if (!id || !require("mongoose").isValidObjectId(id)) {
            res.statusCode = 400;
            res.end(JSON.stringify({
                message: "Некорректный ID опроса"
            }));
            return;
        }

        try {
            const form = await Form.findOne({
                _id: id,
                status: "published"
            });

            if (!form) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    message: "Опубликованный опрос не найден"
                }));
                return;
            }

            res.statusCode = 200;
            res.end(JSON.stringify(form));
        } catch (error) {
            console.log(error);

            res.statusCode = 500;
            res.end(JSON.stringify({
                message: "Ошибка получения опроса"
            }));
        }

        return;
    }

    if (req.method === "GET" && req.url.startsWith("/api/forms/")) {
        try {
            const id = req.url.split("/")[3];

            if (!id || !require("mongoose").isValidObjectId(id)) {
                res.statusCode = 400;
                res.end(JSON.stringify({
                    message: "Некорректный ID опроса"
                }));
                return;
            }

            const form = await Form.findById(id);

            if (!form) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    message: "Опрос не найден"
                }));
                return;
            }

            res.statusCode = 200;
            res.end(JSON.stringify(form));
        }
        catch (error) {
            console.log(error);

            res.statusCode = 500;
            res.end(JSON.stringify({
                message: "Ошибка при получении опроса"
            }));
        }

        return;
    }

    if (req.method === "GET" && req.url === "/api/forms") {
        try {
            const forms = await Form.find();

            res.statusCode = 200;
            res.end(JSON.stringify(forms));
        }
        catch (error) {
            console.log(error);
            res.statusCode = 500;
            res.end(JSON.stringify({
            message: "Ошибка при получении опросов"
            }));
        }
    }

    else {
        res.end(JSON.stringify({
            message: "Server is running"
        }));
    }
});
 
async function startServer() {
    try {
        await connectDB();

        server.listen(process.env.PORT || 3001, "0.0.0.0", () => {
            console.log("Server started on port " + (process.env.PORT || 3001));
        });
    }
    catch (error) {
        console.log("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();

