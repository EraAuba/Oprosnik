import "../../css/CreatePage/Create.css"

const Variation = (props: {options: {id: string; text: string}[];
onChange: (optionId: string, value: string) => void;
questionId:number;
onAddOption: () => void;
onRemoveOption: (optionId: string) => void}) => {
    const { options, onChange, questionId, onAddOption, onRemoveOption } = props
    
    return (
        <>
            {options.map((option) => (
                <div className="answer-option" key={option.id} >
                    <input type="radio" name={`${questionId}`} />
                    <input type="text" value={option.text} 
                        onChange={(event) => onChange(option.id, event.target.value)}
                    />
                    <button onClick={() => onRemoveOption(option.id)}>x</button>
                </div>
            ))}
            <button style={{marginTop:"25px"}} onClick={onAddOption}>+</button>
        </>
    )
}

export default Variation;