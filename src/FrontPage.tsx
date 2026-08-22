
type FrontPageProp = {
    title : string
    onEnter: () => void
    onAbout: () => void
    onTemp: () => void
    

}
export const FrontPage = ({title, onEnter, onAbout, onTemp}: FrontPageProp) => {
    //const [about, setAbout] = useState(false)
    
    return (
        <header className="site-header">
            
            <div className = "title-stack">
                <h1 className = "site-title1 shadow-text">{title}</h1>
                <h1 className="site-title front-text">{title}</h1> 
            </div>
                
            
            <button onClick = {onEnter} className = "start-button">ENTER</button>
            <button onClick = {onAbout} className = "About-button">ABOUT</button>
            <button onClick = {onTemp} className = "Temp-button">TEMP CONV</button>
            <a
                className="github-link"
                href="https://github.com/iffy1234"
                target="_blank"
                rel="noreferrer"
                aria-label="Open GitHub profile"
            >
                <svg
                    viewBox="0 0 24 24"
                    className="github-icon"
                    aria-hidden="true"
                >
                    <path
                        d="M12 2C6.48 2 2 6.58 2 12.22c0 4.5 2.87 8.32 6.84 9.67.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.91-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.09 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.37 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.96-2.34 4.82-4.57 5.08.36.32.68.95.68 1.92 0 1.39-.01 2.5-.01 2.84 0 .27.18.59.69.49A10.23 10.23 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z"
                    />
                </svg>
            </a>
        </header>
    )
}
