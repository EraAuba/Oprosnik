import Variation from "./variation";

const Question = (props: {id: number;
    title: string;
    onChange: (value: string) => void; 
    options: {id: string; text: string}[]; 
    onOptionChange: (optionId: string, value: string) => void;
    onAddOption: () => void;
    onRemoveOption: (optionId: string) => void;
    onRemoveQuestion: () => void;}) => {
        const {id, title, onChange, options, onOptionChange, onAddOption, onRemoveOption, onRemoveQuestion} = props

        console.log({id, title})

        return (
            <article className="question-card">
                <input className="question-title" 
                placeholder="Введите вопрос"
                value={title}
                onChange={(event) => onChange(event.target.value)}
                />
                <Variation options = {options}
                    onChange={onOptionChange}
                    questionId={id}
                    onAddOption = {onAddOption}
                    onRemoveOption = {onRemoveOption}/>
                <button className="add-question" onClick={onRemoveQuestion}>x
                </button>
            </article> 
        )
}

export default Question;