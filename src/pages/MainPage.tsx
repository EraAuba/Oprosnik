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

function MainPage() {
  const API_URL = import.meta.env.VITE_API_URL;
  const [forms, setForms] = useState<Form[]>([]);

  useEffect(() => {
    const loadForms = async () => {
      try {
        const response = await fetch(`${API_URL}/api/forms`);

        if (!response.ok) {
          throw new Error("Ошибка загрузки опросов");
        }

        const data = await response.json();
        setForms(data);
      } catch (error) {
        console.error(error);
      }
    };

    loadForms();
  }, []);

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
        <h1>Главная страница</h1>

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