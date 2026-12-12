import Nav from "../components/Nav";
import Question from "../components/questions/question";
import "../css/CreatePage/Create.css";
import { useState, useEffect } from "react";

function CreatePage(props: { id?: string }) {
  const { id } = props;
  const API_URL = import.meta.env.VITE_API_URL;

  const [formTitle, setFormTitle] = useState("");
  const [status, setStatus] = useState("draft");

  const [questions, setQuestions] = useState([
    {
      id: Date.now(),
      title: "",
      options: [
        { id: crypto.randomUUID(), text: "" }
      ]
    }
  ]);

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token")}`
  });

  const updateQuestion = (id: number, value: string) => {
    setQuestions(prev =>
      prev.map(question =>
        question.id === id
          ? { ...question, title: value }
          : question
      )
    );
  };

  const updateOption = (
    questionId: number,
    optionId: string,
    value: string
  ) => {
    setQuestions(prev =>
      prev.map(question =>
        question.id === questionId
          ? {
              ...question,
              options: question.options.map(option =>
                option.id === optionId
                  ? { ...option, text: value }
                  : option
              )
            }
          : question
      )
    );
  };

  const addOption = (questionId: number) => {
    setQuestions(prev =>
      prev.map(question =>
        question.id === questionId
          ? {
              ...question,
              options: [
                ...question.options,
                { id: crypto.randomUUID(), text: "" }
              ]
            }
          : question
      )
    );
  };

  const removeOption = (questionId: number, optionId: string) => {
    setQuestions(prev =>
      prev.map(question =>
        question.id === questionId
          ? {
              ...question,
              options: question.options.filter(option => option.id !== optionId)
            }
          : question
      )
    );
  };

  const removeQuestion = (questionId: number) => {
    setQuestions(prev => prev.filter(question => question.id !== questionId));
  };

  const saveForm = async () => {
    const formData = {
      title: formTitle,
      questions: questions,
      status: "draft"
    };

    const response = await fetch(
      id
        ? `${API_URL}/api/forms/${id}`
        : `${API_URL}/api/forms`,
      {
        method: id ? "PUT" : "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      }
    );

    if (!response.ok) {
      throw new Error("Ошибка сохранения");
    }

    alert(id ? "Опрос обновлён!" : "Опрос сохранён!");
  };

  const publishForm = async () => {
    if (!id) {
      alert("Сначала сохраните опрос");
      return;
    }

    const response = await fetch(
      `${API_URL}/api/forms/${id}/publish`,
      {
        method: "PUT",
        headers: getAuthHeaders()
      }
    );

    if (!response.ok) {
      alert("Ошибка публикации");
      return;
    }

    setStatus("published");
    alert("Опрос опубликован!");
  };

  const shareForm = async () => {
    if (!id) {
      alert("Сначала сохраните опрос");
      return;
    }

    const link = `${window.location.origin}/answer/${id}`;

    try {
      await navigator.clipboard.writeText(link);
      alert("Ссылка скопирована!");
    } catch (error) {
      console.error(error);
      alert("Не удалось скопировать ссылку");
    }
  };

  useEffect(() => {
    if (!id) return;

    const loadForm = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/forms/${id}`,
          {
            headers: getAuthHeaders()
          }
        );

        if (!response.ok) {
          throw new Error("Не удалось загрузить опрос");
        }

        const data = await response.json();

        setFormTitle(data.title);
        setStatus(data.status);
        setQuestions(data.questions);
      } catch (error) {
        console.error(error);
        alert("Ошибка при загрузке опроса");
      }
    };

    loadForm();
  }, [id]);

  const [activeTab, setActiveTab] = useState("form");

  const [reportData, setReportData] = useState<{
    totalResponses: number;
    results: {
      _id: {
        questionId: number;
        optionId: string;
      };
      count: number;
    }[];
  } | null>(null);

  const loadReports = async () => {
    if (!id) return;

    try {
      const response = await fetch(
        `${API_URL}/api/forms/${id}/results`,
        {
          headers: getAuthHeaders()
        }
      );

      if (!response.ok) {
        throw new Error("Ошибка загрузки отчётов");
      }

      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error(error);
      alert("Не удалось загрузить отчёты");
    }
  };

  return (
    <div className='App'>
      <Nav />

      <main className='main'>
        <header className="editor-header">
          <input
            type="text"
            placeholder="Название опроса"
            value={formTitle}
            onChange={(event) => setFormTitle(event.target.value)}
          />

          <span className={`recent-form-status ${status}`}>
            {status === "draft" ? "Черновик" : "Опубликован"}
          </span>

          <button onClick={saveForm}>Сохранить</button>
          <button onClick={publishForm}>Опубликовать</button>
          <button onClick={shareForm}>Поделиться</button>
        </header>

        <nav className="editor-tabs">
          <button
            className={activeTab === "form" ? "tab active-tab" : "tab"}
            onClick={() => setActiveTab("form")}
          >
            Форма
          </button>

          <button
            className={activeTab === "reports" ? "tab active-tab" : "tab"}
            onClick={() => {
              setActiveTab("reports");
              loadReports();
            }}
          >
            Отчёты
          </button>
        </nav>

        <section className="questions-area">
          {activeTab === "form" ? (
            <section className="questions-area">
              {questions.map((question) => (
                <Question
                  key={question.id}
                  id={question.id}
                  title={question.title}
                  onChange={(value) => updateQuestion(question.id, value)}
                  options={question.options}
                  onOptionChange={(optionId, value) =>
                    updateOption(question.id, optionId, value)
                  }
                  onAddOption={() => addOption(question.id)}
                  onRemoveOption={(optionId) =>
                    removeOption(question.id, optionId)
                  }
                  onRemoveQuestion={() => removeQuestion(question.id)}
                />
              ))}

              <button
                className="add-question"
                onClick={() => {
                  setQuestions(prev => [
                    ...prev,
                    {
                      id: Date.now(),
                      title: "",
                      options: [
                        { id: crypto.randomUUID(), text: "" }
                      ]
                    }
                  ]);
                }}
              >
                +
              </button>
            </section>
          ) : (
            <section className="questions-area">
              <h2>Результаты опроса</h2>

              {!reportData ? (
                <p>Загрузка отчётов...</p>
              ) : (
                <>
                  <h3>
                    Всего ответов: {reportData.totalResponses}
                  </h3>

                  {questions.map((question, index) => {
                    const questionResults = reportData.results.filter(
                      result => result._id.questionId === question.id
                    );

                    const totalVotes = questionResults.reduce(
                      (sum, result) => sum + result.count,
                      0
                    );

                    return (
                      <article key={question.id}>
                        <h3>
                          {index + 1}. {question.title}
                        </h3>

                        {question.options.map(option => {
                          const result = questionResults.find(
                            item => item._id.optionId === option.id
                          );

                          const count = result?.count || 0;

                          const percentage = totalVotes > 0
                            ? Math.round((count / totalVotes) * 100)
                            : 0;

                          return (
                            <div key={option.id}>
                              <p>
                                {option.text} — {count} голосов ({percentage}%)
                              </p>

                              <progress
                                value={percentage}
                                max="100"
                                style={{ width: "100%" }}
                              />
                            </div>
                          );
                        })}
                      </article>
                    );
                  })}
                </>
              )}
            </section>
          )}
        </section>
      </main>
    </div>
  );
}

export default CreatePage;
