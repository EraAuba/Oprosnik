import RouterLink from "./RouterLink.js"

const Nav = () => {
    return(
        <header className='sidebar'>
            <div className="logo">
                <img src='src/image/лого.png' width={40}/>  
            </div>
            <nav className='nav'>
                <button><RouterLink to={"/"}>Главная страница</RouterLink></button>
            </nav>
        </header>
    )
}

export default Nav