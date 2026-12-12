import { useEffect, useState } from "react";
import Card from "../components/Card";
import RecentForm from "../components/RecentForm";
import PreWindow from "../components/Preview_window/Preview_window";
import RouterLink from "../components/RouterLink.js";

type Form = {
  _id: string;
  title: string;
  questions: {
    id: number;
    title: string;
    options: {
      id: string;
      text: string;
    }[];
  }[];
  status: string;
};

type User = {
  name: string;
  email: string;
  role: string;
};

function MainPage() {
  const API_URL = import.meta.env.VITE_API_URL;

  const [forms, setForms] = useState<Form[]>([]);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          window.history.pushState({}, "", "/login");
          window.dispatchEvent(new PopStateEvent("popstate"));
          return;
        }

        const [formsResponse, userResponse] = await Promise.all([
          fetch(`${API_URL}/api/my/forms`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }),

          fetch(`${API_URL}/api/me`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })
        ]);

        if (!formsResponse.ok || !userResponse.ok) {
          throw new Error("Ошибка получения данных");
        }

        const formsData = await formsResponse.json();
        const userData = await userResponse.json();

        setForms(formsData);
        setUser(userData.user);
      } catch (error) {
        console.error(error);
      }
    };

    loadData();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.history.pushState({}, "", "/login");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <div className="App">
      <PreWindow />

      <header className="sidebar">
        <div className="logo">
          <img src="src/image/лого.png" width={40} />
        </div>

        <nav className="nav">
          <button>Главная страница</button>

          <button>
            <RouterLink to={"/create"}>Создать опрос</RouterLink>
          </button>
        </nav>
      </header>

      <main className="main">
        <div>
          <h1>Главная страница</h1>

          {user && (
            <div>
              <p>Пользователь: {user.name}</p>
              <p>Email: {user.email}</p>

              <button onClick={logout}>
                Выйти
              </button>
            </div>
          )}
        </div>

        <section className="section1">
          <h4>Создать форму</h4>
          <Card />
        </section>

        <section className="second">
          <h4>Недавние формы</h4>

          {forms.length === 0 ? (
            <p>Пока нет сохранённых опросов</p>
          ) : (
            forms.map((form) => (
              <RecentForm
                key={form._id}
                id={form._id}
                title={form.title}
                questionCount={form.questions.length}
                status={form.status}
              />
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default MainPage;
