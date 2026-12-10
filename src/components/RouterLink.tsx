import type { ReactNode } from "react";

const RouterLink = (props: {to: string; children: ReactNode}) => {
    const {
        to,
        children,
        ...rest
    } = props

    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        window.history.pushState({}, '', to)
        window.dispatchEvent(new PopStateEvent('popstate'))
    }

    return(
        <a href={to} onClick={handleClick} {...rest}>
            {children}
        </a>
    )
}

export default RouterLink;