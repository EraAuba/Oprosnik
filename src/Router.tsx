
import { useEffect, useState } from "react";

export const useRoute = () => {
    const [path, setPath] = useState(window.location.pathname);

    useEffect(() => {
        const onLocationChange = () => {
            setPath(window.location.pathname);
        };

        window.addEventListener("popstate", onLocationChange);

        return () => {
            window.removeEventListener("popstate", onLocationChange);
        };
    }, []);

    return path;
};

const Router = (props: {
    routes: Record<string, React.ComponentType<any>>;
}) => {
    const { routes } = props;
    const path = useRoute();

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (path === "/" && !token) {
            window.history.replaceState({}, "", "/login");
            window.dispatchEvent(new PopStateEvent("popstate"));
        }

        if (path === "/login" && token) {
            window.history.replaceState({}, "", "/");
            window.dispatchEvent(new PopStateEvent("popstate"));
        }
    }, [path]);

    let Page = routes[path];
    let routeParams: Record<string, string> = {};

    if (!Page) {
        const formMatch = path.match(/^\/form\/([^/]+)$/);
        const answerMatch = path.match(/^\/answer\/([^/]+)$/);

        if (formMatch) {
            Page = routes["/form/:id"];
            routeParams.id = formMatch[1];
        }

        if (!Page && answerMatch) {
            Page = routes["/answer/:id"];
            routeParams.id = answerMatch[1];
        }
    }

    Page = Page ?? routes["*"];

    return <Page {...routeParams} />;
};

export default Router;
