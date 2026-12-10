import RouterLink from "./RouterLink.js"

const Card = () => {
    return(
        <article>
            <button className="create-card"><RouterLink to={"/create"}><img src='src/image/иконка.png' width={180}/></RouterLink></button>
            <p>пустая форма</p>
        </article>
    )
}

export default Card;