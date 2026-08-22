import {useRef} from "react"
type AskProp = {
    ask: string
    onAsk?: (ask: string) => void 
    onSubmit?: () => void
    onNewChat?: () => void

}

export const UserInput = ({ask, onAsk, onSubmit, onNewChat}: AskProp) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        onAsk?.(event.target.value)

        if (textareaRef.current) {

            const maxHeight = 180
            textareaRef.current.style.height = 'auto'
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`
        }
    }

    const handleClick = () => {
        onSubmit?.()
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            onSubmit?.()
        }
    }   

    return (
        <div className = "UserInput">
            <button className = "NewChat-button" onClick={onNewChat}>
                NEW CHAT
            </button>
            <textarea 
            placeholder = "Ask a question..." 
            value = {ask} 
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            className = "UserInput-textbox"
            ref = {textareaRef}
            />
            <button className = "UserInput-button" onClick={handleClick}>
                ASK
            </button>
        </div>
    )

}
