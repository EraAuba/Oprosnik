const http = require("node:http");
const connectDB = require("./db.cjs");
const Form = require("../models/form.cjs")
const Answer = require("../models/answer.cjs");
const User = require("../models/user.cjs");
const crypto = require("node:crypto");
const sessions = new Map();

function getUserFromToken(req) {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return null;
    }

    const token = authorization.split(" ")[1];

    if (!token) {
        return null;
    }

    const session = sessions.get(token);

    if (!session) {
        return null;
    }

    return session;
}

const server = http.createServer(async (req, res) => {
    res.setHeader(
        "Access-Control-Allow-Origin",
        process.env.FRONTEND_URL || "http://localhost:5173"
        );
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
    }

    if (req.method === "POST" && req.url === "/api/register") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {
            try {
                const data = JSON.parse(body);

                const { name, email, password } = data;

                if (!name || !email || !password) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({
                        message: "Заполните все поля"
                    }));
                    return;
                }

                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailRegex.test(email)) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({
                        message: "Некорректный email"
                    }));
                    return;
                }

                if (password.length < 6) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({
                        message: "Пароль должен содержать минимум 6 символов"
                    }));
                    return;
                }

                const existingUser = await User.findOne({
                    email: email.toLowerCase()
                });

                if (existingUser) {
                    res.statusCode = 409;
                    res.end(JSON.stringify({
                        message: "Пользователь с таким email уже существует"
                    }));
                    return;
                }

                const user = new User({
                    name,
                    email,
                    password,
                    role: "user"
                });

                await user.save();

                res.statusCode = 201;
                res.end(JSON.stringify({
                    message: "Регистрация прошла успешно",
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                }));

            } catch (error) {
                console.log(error);

                res.statusCode = 500;
                res.end(JSON.stringify({
                    message: "Ошибка при регистрации"
                }));
            }
        });

        return;
    }

    if (req.method === "POST" && req.url === "/api/login") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {
            try {
                const data = JSON.parse(body);

                const { email, password } = data;

                if (!email || !password) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({
                        message: "Введите email и пароль"
                    }));
                    return;
                }

                const user = await User.findOne({
                    email: email.toLowerCase()
                }).select("+password");

                if (!user || user.password !== password) {
                    res.statusCode = 401;
                    res.end(JSON.stringify({
                        message: "Неверный email или пароль"
                    }));
                    return;
                }

                const token = crypto.randomBytes(32).toString("hex");

                sessions.set(token, {
                    userId: user._id.toString(),
                    role: user.role
                });

                res.statusCode = 200;
                res.end(JSON.stringify({
                    message: "Вход выполнен успешно",
                    token,
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                }));

            } catch (error) {
                console.log(error);

                res.statusCode = 500;
                res.end(JSON.stringify({
                    message: "Ошибка при входе"
                }));
            }
        });

        return;
    }

    if (req.method === "POST" && req.url === "/api/forms") {
        const session = getUserFromToken(req);

        if (!session) {
            res.statusCode = 401;
            res.end(JSON.stringify({
                message: "Необходимо войти в аккаунт"
            }));
            return;
        }

        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async function() {
            try {
                const data = JSON.parse(body);

                const form = new Form({
                    title: data.title,
                    questions: data.questions,
                    status: "draft",
                    userId: session.userId
                });

                await form.save();

                res.statusCode = 201;
                res.end(JSON.stringify({
                    message: "Опрос сохранен",
                    form
                }));
            }
            catch (error) {
                console.log(error);

                res.statusCode = 500;
                res.end(JSON.stringify({
                    message: "Ошибка при сохранении опроса"
                }));
            }
        });

        return;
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
        const session = getUserFromToken(req);

        if (!session) {
            res.statusCode = 401;
            res.end(JSON.stringify({
                message: "Необходимо войти в аккаунт"
            }));
            return;
        }

        const id = req.url.split("/")[3];

        if (!id || !require("mongoose").isValidObjectId(id)) {
            res.statusCode = 400;
            res.end(JSON.stringify({
                message: "Некорректный ID опроса"
            }));
            return;
        }

        try {
            const form = await Form.findOneAndUpdate(
                {
                    _id: id,
                    userId: session.userId
                },
                { status: "published" },
                { returnDocument: "after" }
            );

            if (!form) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    message: "Опрос не найден или у вас нет доступа"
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
        const session = getUserFromToken(req);

        if (!session) {
            res.statusCode = 401;
            res.end(JSON.stringify({
                message: "Необходимо войти в аккаунт"
            }));
            return;
        }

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

                const form = await Form.findOneAndUpdate(
                    {
                        _id: id,
                        userId: session.userId
                    },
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
                        message: "Опрос не найден или у вас нет доступа"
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

    if (req.method === "GET" && req.url === "/api/me") {
        try {
            const session = getUserFromToken(req);

            if (!session) {
                res.statusCode = 401;
                res.end(JSON.stringify({
                    message: "Необходимо войти в аккаунт"
                }));
                return;
            }

            const user = await User.findById(session.userId);

            if (!user) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    message: "Пользователь не найден"
                }));
                return;
            }

            res.statusCode = 200;
            res.end(JSON.stringify({
                message: "Пользователь авторизован",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            }));

        } catch (error) {
            console.log(error);

            res.statusCode = 500;
            res.end(JSON.stringify({
                message: "Ошибка проверки пользователя"
            }));
        }

        return;
    }

    if (req.method === "GET" && req.url.startsWith("/api/forms/") &&
    req.url.endsWith("/results")) {

        const id = req.url.split("/")[3];
        const session = getUserFromToken(req);

        if (!session) {
            res.statusCode = 401;
            res.end(JSON.stringify({
                message: "Необходимо войти в аккаунт"
            }));
            return;
        }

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
                userId: session.userId
            });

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

    if (req.method === "GET" && req.url === "/api/my/forms") {
        const session = getUserFromToken(req);

        if (!session) {
            res.statusCode = 401;
            res.end(JSON.stringify({
                message: "Необходимо войти в аккаунт"
            }));
            return;
        }

        try {
            const forms = await Form.find({
                userId: session.userId
            });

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

        return;
    }

    
    if (req.method === "GET" && req.url.startsWith("/api/forms/")) {
        const session = getUserFromToken(req);

        if (!session) {
            res.statusCode = 401;
            res.end(JSON.stringify({
                message: "Необходимо войти в аккаунт"
            }));
            return;
        }

        try {
            const id = req.url.split("/")[3];

            if (!id || !require("mongoose").isValidObjectId(id)) {
                res.statusCode = 400;
                res.end(JSON.stringify({
                    message: "Некорректный ID опроса"
                }));
                return;
            }

            const form = await Form.findOne({
                _id: id,
                userId: session.userId
            });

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
        const session = getUserFromToken(req);

        if (!session) {
            res.statusCode = 401;
            res.end(JSON.stringify({
                message: "Необходимо войти в аккаунт"
            }));
            return;
        }

        try {
            const forms = await Form.find({
                userId: session.userId
            });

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

        return;
    }

    else if (!res.writableEnded) {
        res.statusCode = 404;
        res.end(JSON.stringify({
            message: "Маршрут не найден"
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

