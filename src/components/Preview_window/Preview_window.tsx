import { useState } from "react";
import RouterLink from "../RouterLink.js"

function PreWindow() {
    const [isOpen, setIsOpen] = useState(true);

    return (
    <>
        {isOpen && (
                <div className="modal-overlay">
                    <div className="modal-window">
                        <button onClick={() => setIsOpen(false)}>
                            ✕
                        </button>

                        <h2>Добро пожаловать!</h2>
                        <p>Что вы хотите сделать?</p>

                        <button>
                            <RouterLink to={"/create"}>Создать опрос</RouterLink>
                        </button>
                    </div>
                </div>
    )}
    </>
    )
}

export default PreWindow;