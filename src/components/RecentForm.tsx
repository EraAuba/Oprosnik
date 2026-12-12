import RouterLink from "./RouterLink";
import "../css/RecentForm.css";

type RecentFormProps = {
  id: string;
  title: string;
  questionCount: number;
  status: string;
};

const RecentForm = ({
  id,
  title,
  questionCount,
  status
}: RecentFormProps) => {
  const statusText =
    status === "draft"
      ? "Черновик"
      : status === "published"
        ? "Опубликован"
        : status;

  return (
    <RouterLink to={`/form/${id}`}>
      <article className="recent-form">
        <div className="recent-form-icon">
          <span>▤</span>
        </div>

        <div className="recent-form-info">
          <h3>{title || "Без названия"}</h3>
          <p>{questionCount} вопросов</p>
        </div>

        <div className={`recent-form-status ${status}`}>
          {statusText}
        </div>

        <div className="recent-form-action">
          Редактировать →
        </div>
      </article>
    </RouterLink>
  );
};

export default RecentForm;
