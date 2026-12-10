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
  return (
    <RouterLink to={`/form/${id}`}>
      <article className="recent-form">
        <div className="recent-form-icon">
          <span>▤</span>
        </div>

        <div className="recent-form-info">
          <h3>{title}</h3>
          <p>{questionCount} вопросов</p>
        </div>

        <div className="recent-form-status">
          {status === "draft" ? "Черновик" : status}
        </div>
      </article>
    </RouterLink>
  );
};

export default RecentForm;

