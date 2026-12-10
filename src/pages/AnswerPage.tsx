import { useEffect, useState } from "react";

type Option = {
  id: string;
  text: string;
};

type QuestionData = {
  id: number;
  title: string;
  options: Option[];
};

type FormData = {
  _id: string;
  title: string;
  questions: QuestionData[];
  status: string;
};

function AnswerPage(props: { id?: string }) {
  const { id } = props;

  const [form, setForm] = useState<FormData | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const submitAnswers = async () => {
    if (Object.keys(answers).length !== form?.questions.length) {
        alert("Ответьте на все вопросы");
        return;
    }

    try {
        const response = await fetch("http://localhost:3001/api/answers", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            formId: form?._id,
            answers: Object.entries(answers).map(([questionId, optionId]) => ({
            questionId: Number(questionId),
            optionId
            }))
        })
        });

        if (!response.ok) {
        throw new Error("Ошибка отправки ответов");
        }

        alert("Ответы успешно отправлены!");
    } catch (error) {
        console.error(error);
        alert("Не удалось отправить ответы");
    }
    };

  useEffect(() => {
    const loadForm = async () => {
      try {
        const response = await fetch(
          `http://localhost:3001/api/public/forms/${id}`
        );

        if (!response.ok) {
          throw new Error("Опрос не найден или не опубликован");
        }

        const data = await response.json();
        setForm(data);
      } catch (error) {
        console.error(error);
        setError("Не удалось загрузить опрос");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadForm();
    }
  }, [id]);

  const selectAnswer = (questionId: number, optionId: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  if (loading) {
    return <main><p>Загрузка опроса...</p></main>;
  }

  if (error || !form) {
    return <main><p>{error || "Опрос не найден"}</p></main>;
  }

  return (
    <main className="main">
      <header>
        <h1>{form.title}</h1>
      </header>

      <section className="questions-area">
        {form.questions.map((question, index) => (
          <article className="question-card" key={question.id}>
            <h3>
              {index + 1}. {question.title}
            </h3>

            {question.options.map(option => (
              <label key={option.id}>
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option.id}
                  checked={answers[question.id] === option.id}
                  onChange={() =>
                    selectAnswer(question.id, option.id)
                  }
                />
                {option.text}
              </label>
            ))}
          </article>
        ))}
      </section>
      <button onClick={submitAnswers}>
        Отправить ответы
      </button>
    </main>
  );
}

export default AnswerPage;
