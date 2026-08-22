export const BackToSite = ({onExit} : {onExit: () => void}) => {
    return (
        <div>
            <button onClick = {onExit} className = "Home-button">BACK TO SITE</button>
        </div>
    )
}