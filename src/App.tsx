
import './App.css'
import {useEffect, useState} from 'react'
import {FrontPage} from './FrontPage'
import { BackToHome } from './BackToHome'
import { About } from './About'
import { Upload } from './Upload'
import {UserInput} from './UserInput'
import { Temp } from './Temp'

type HistoryItem = {
  question: string
  messages: MessageItem[]
}

type MessageItem = {
  role: 'user' | 'assistant'
  text: string
}



function App() {
  const [page, setPage] = useState("home")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [ask, setAsk] = useState("")
  const [storedFileName, setStoredFileName] = useState("")
  const [messages, setMessages] = useState<MessageItem[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const loadHistory = async (): Promise<HistoryItem[]> => {
    const response = await fetch('http://localhost:3001/api/history')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || 'Could not load history.')
    }

    return result.map((item: HistoryItem & { messages?: MessageItem[]; answer?: string }) => {
      if (Array.isArray(item.messages)) {
        return {
          question: item.question,
          messages: item.messages,
        }
      }

      if (typeof item.answer === 'string' && item.answer.trim() !== '') {
        return {
          question: item.question,
          messages: [
            { role: 'user', text: item.question },
            { role: 'assistant', text: item.answer },
          ],
        }
      }

      return {
        question: item.question,
        messages: [],
      }
    })
  }

  useEffect(() => {
    let isMounted = true

    void loadHistory()
      .then((loadedHistory) => {
        if (isMounted) {
          setHistory(loadedHistory)
        }
      })
      .catch((error) => {
        console.error('Error loading history:', error)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleNewChat = async () => {
    const firstQuestion = messages.find((message) => message.role === 'user')?.text ?? ask.trim()

    if (firstQuestion !== '' && messages.length > 0) {
      const newHistoryItem = {
        question: firstQuestion || 'Untitled chat',
        messages,
      }

      setHistory((currentHistory) => [
        newHistoryItem,
        ...currentHistory,
      ])

      try {
        const response = await fetch('http://localhost:3001/api/history', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newHistoryItem),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Could not save history.')
        }
      } catch (error) {
        console.error('Error saving history:', error)
      }
    }

    setAsk("")
    setMessages([])
    setErrorMessage("")
    setIsLoading(false)
  }

  const handleHistorySelect = (chat: HistoryItem) => {
    setMessages(chat.messages)
    setAsk("")
    setErrorMessage("")
    setIsLoading(false)
  }

  const handleAskSubmit = async () => {
    const questionText = ask.trim()

    if (questionText === '') {
      setErrorMessage('Type a question first.')
      return
    }
    if (storedFileName === '') {
      setErrorMessage('Upload or select a file first.')
      return
    }
    setErrorMessage('')
    setIsLoading(true)
    setAsk('')
    setMessages((currentMessages) => [
      ...currentMessages,
      { role: 'user', text: questionText },
    ])
    try{
      const response = await fetch('http://localhost:3001/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: storedFileName,
          question: questionText,
        }),
      })

      const result = await response.json()

      if (!response.ok){
        throw new Error(result.error || 'Failed to get answer')
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        { role: 'assistant', text: result.answer },
      ])
      setIsLoading(false)
    }
    catch (error) {
      console.error('Error:', error)
      setErrorMessage('Something went wrong while asking the document.')
      setIsLoading(false)
    }
  }

return (
  <>
    {page === 'home' && (
      <div className="home-page">
        <FrontPage
          title="SIRIUS"
          onEnter={() => setPage('site')}
          onAbout={() => setPage('about')}
          onTemp={() => setPage('temp')}
        />
      </div>
    )}

    {page === 'about' && (
      <div className="about-page">
        <About />
        <BackToHome onExit={() => setPage('home')} />
      </div>
    )}

    {page === 'temp' && (
      <div className="temp-page">
        <Temp />
        <BackToHome onExit={() => setPage('home')} />
      </div>
    )}

    {page === 'site' && (
      <div className = "Site-page">
        <aside className="history-sidebar">
          <h2 className="history-title">HISTORY</h2>
          <div className="history-list">
            {history.length === 0 ? (
              <p className="history-item">No history yet.</p>
            ) : (
              history.map((chat, index) => (
                <button
                  className="history-entry"
                  key={`${chat.question}-${index}`}
                  onClick={() => handleHistorySelect(chat)}
                  type="button"
                >
                  <p className="history-item">{chat.question}</p>
                </button>
              ))
            )}
          </div>
          <div className="history-home-button">
            <BackToHome onExit={() => setPage('home')} />
          </div>
        </aside>

        <main className = "site-main">
          <div className = "right-panel">
            <div className = "upload-wrap">
              <Upload 
                file = {selectedFile}
                onUpload = {(file, storedName) => {
                  setSelectedFile(file)
                  setStoredFileName(storedName)
                }}
                onSelectStoredFile = {setStoredFileName}
                onDeleteStoredFile={(deletedFileName) => {
                  if (storedFileName === deletedFileName) {
                    setStoredFileName("")
                    setSelectedFile(null)
                  }
                }}
              />
            </div>
          </div>


          <div className = "UserInput-wrap">
            <div className="chat-thread">
              {messages.map((message, index) => (
                <div
                  className={message.role === 'user' ? 'chat-bubble chat-bubble-user' : 'chat-bubble chat-bubble-assistant'}
                  key={`${message.role}-${index}`}
                >
                  {message.text}
                </div>
              ))}
            </div>
            <UserInput
              ask={ask}
              onAsk={(newAsk) => setAsk(newAsk)}
              onSubmit={handleAskSubmit}
              onNewChat={handleNewChat}
            />
            {isLoading && <p>Loading...</p>}
            {errorMessage && <p>{errorMessage}</p>}
          </div>
          
        </main>
        
      </div>
    )}


  </>
  )
}

export default App
