import Router from "../Router.tsx";
import CreatePage from "../pages/CreatePage.tsx";
import MainPage from "../pages/MainPage";
import AnswerPage from "../pages/AnswerPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";

function App() {
  const routes = {
    '/': MainPage,
    '/create': CreatePage,
    '*': () => <div>404 Page not found</div>,
    '/form/:id': CreatePage,
    "/answer/:id": AnswerPage,
    '/login': LoginPage,
    '/register': RegisterPage,
  }

  return (
    <Router routes={routes} />
)}

export default App;
