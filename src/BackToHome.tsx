type BackToHomeProp = {
    onExit: () => void
    
}
export const BackToHome = ({onExit} : BackToHomeProp) => {
    return (
        <div>
            <button onClick = {onExit} className = "Home-button">
                <img src="/Home.png" alt="Back to home" className="home-icon" />
                <span className="home-label">HOME</span>
            </button>
        </div>
    )
}
