import { useState } from "react";
import RouterLink from "../components/RouterLink.js";

const API_URL = import.meta.env.VITE_API_URL;

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    async function handleLogin() {
        try {
            const response = await fetch(`${API_URL}/api/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));

                window.history.pushState({}, "", "/");
                window.dispatchEvent(new PopStateEvent("popstate"));
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error("Ошибка входа:", error);
            alert("Не удалось подключиться к серверу");
        }
    }

    return (
        <div>
            <h1>Вход в аккаунт</h1>

            <input
                type="email"
                placeholder="Электронная почта"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

            <input
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <button onClick={handleLogin}>
                Войти
            </button>

            <p>
                Нет аккаунта? <RouterLink to="/register">Зарегистрироваться</RouterLink>
            </p>
        </div>
    );
}

export default LoginPage;

