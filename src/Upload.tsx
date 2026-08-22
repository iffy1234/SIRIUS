import { useEffect, useRef, useState } from "react"

type UploadProp = {
    file: File | null
    onUpload: (file : File | null, storedName: string) => void
    onSelectStoredFile: (storedName: string) => void
    onDeleteStoredFile: (storedName: string) => void
    
    
}

export const Upload = ({file, onUpload, onSelectStoredFile, onDeleteStoredFile}: UploadProp) => {

    const fileInputRef = useRef<HTMLInputElement>(null)
    const [uploadMessage, setUploadMessage] = useState('Choose a file to store it in the app.')
    const [isUploading, setIsUploading] = useState(false)
    const [savedFiles, setSavedFiles] = useState<string[]>([])
    const [extractedText, setExtractedText] = useState('Pick a saved file to confirm text extraction.')
    const [activeFileName, setActiveFileName] = useState<string | null>(null)
    const [draggedFileName, setDraggedFileName] = useState<string | null>(null)
    const [isBinActive, setIsBinActive] = useState(false)

    const loadSavedFiles = async (): Promise<string[]> => {
        const response = await fetch('http://localhost:3001/api/files')
        const result = await response.json()

        if (!response.ok) {
            throw new Error(result.error || 'Could not load stored files.')
        }

        return result
    }

    useEffect(() => {
        let isMounted = true

        void loadSavedFiles()
            .then((files) => {
                if (isMounted) {
                    setSavedFiles(files)
                }
            })
            .catch((error) => {
                if (isMounted) {
                    setUploadMessage(
                        error instanceof Error ? error.message : 'Could not load stored files.'
                    )
                }
            })

        return () => {
            isMounted = false
        }
    }, [])

    const handleButtonClick = () => {
        fileInputRef.current?.click()
    }

    const handleFilePreview = async (fileName: string) => {
        setActiveFileName(fileName)
        onSelectStoredFile(fileName)
        setExtractedText('Loading extracted text...')

        try {
            const response = await fetch(
                `http://localhost:3001/api/files/${encodeURIComponent(fileName)}/text`
            )
            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Could not extract text from that file.')
            }

            setExtractedText(result.text ? 'Text has been extracted.' : 'No extractable text was found.')
        } catch (error) {
            setExtractedText(
                error instanceof Error ? error.message : 'Could not extract text from that file.'
            )
        }
    }

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedfile = event.target.files?.[0] ?? null

        if (!selectedfile) {
            setUploadMessage('No file selected.')
            return
        }

        const formData = new FormData()
        formData.append('document', selectedfile)

        setIsUploading(true)
        setUploadMessage('Uploading file...')

        try {
            const response = await fetch('http://localhost:3001/api/upload', {
                method: 'POST',
                body: formData,
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Upload failed.')
            }

            onUpload(selectedfile, result.storedName)
            onSelectStoredFile(result.storedName)
            setUploadMessage(`Stored as ${result.storedName}`)
            const files = await loadSavedFiles()
            setSavedFiles(files)
        } catch (error) {
            setUploadMessage(
                error instanceof Error ? error.message : 'Something went wrong during upload.'
            )
        } finally {
            setIsUploading(false)
        }
    }

    const handleDragStart = (fileName: string) => {
        setDraggedFileName(fileName)
    }

    const handleDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
        event.preventDefault()
    }

    const handleDrop = (targetFileName: string) => {
        if (!draggedFileName || draggedFileName === targetFileName) {
            return
        }

        setSavedFiles((currentFiles) => {
            const draggedIndex = currentFiles.indexOf(draggedFileName)
            const targetIndex = currentFiles.indexOf(targetFileName)

            if (draggedIndex === -1 || targetIndex === -1) {
                return currentFiles
            }

            const updatedFiles = [...currentFiles]
            updatedFiles.splice(draggedIndex, 1)
            updatedFiles.splice(targetIndex, 0, draggedFileName)
            return updatedFiles
        })

        setDraggedFileName(null)
    }

    const handleDragEnd = () => {
        setDraggedFileName(null)
    }

    const handleBinDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
        event.preventDefault()
        setIsBinActive(true)
    }

    const handleBinDragLeave = () => {
        setIsBinActive(false)
    }

    const handleBinDrop = async (event: React.DragEvent<HTMLButtonElement>) => {
        event.preventDefault()

        if (!draggedFileName) {
            setIsBinActive(false)
            return
        }

        try {
            const response = await fetch(
                `http://localhost:3001/api/files/${encodeURIComponent(draggedFileName)}`,
                {
                    method: 'DELETE',
                }
            )

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Could not delete file.')
            }

            setSavedFiles((currentFiles) =>
                currentFiles.filter((savedFile) => savedFile !== draggedFileName)
            )

            if (activeFileName === draggedFileName) {
                setActiveFileName(null)
                setExtractedText('Pick a saved file to confirm text extraction.')
                onSelectStoredFile('')
                onDeleteStoredFile(draggedFileName)
            }

            setUploadMessage(`${draggedFileName} deleted.`)
        } catch (error) {
            setUploadMessage(
                error instanceof Error ? error.message : 'Could not delete file.'
            )
        } finally {
            setDraggedFileName(null)
            setIsBinActive(false)
        }
    }

     return (
        <div className="upload-box">
            <div className="upload-content">
                <div className="upload-actions">
                    <h1 className = "upload-text">UPLOAD</h1>
                    <button
                        onClick={handleButtonClick}
                        className="upload-button"
                        disabled={isUploading}
                    >
                        <img src = "/uploadicon.png" alt="Upload file"/>
                    </button>
                </div>

                <p className="file-name">
                    {file ? file.name : 'No file selected'}
                </p>

                <p className="upload-message">{uploadMessage}</p>

                <div className="saved-files">
                    <h2 className="saved-files-title">Stored Files</h2>
                    {savedFiles.length === 0 ? (
                        <p className="upload-message">No stored files yet.</p>
                    ) : (
                        savedFiles.map((savedFile) => (
                            <button
                                key={savedFile}
                                className={
                                    savedFile === activeFileName
                                        ? 'saved-file-button active-file'
                                        : 'saved-file-button'
                                }
                                onClick={() => void handleFilePreview(savedFile)}
                                onDragStart={() => handleDragStart(savedFile)}
                                onDragOver={handleDragOver}
                                onDrop={() => handleDrop(savedFile)}
                                onDragEnd={handleDragEnd}
                                draggable
                                type="button"
                            >
                                {savedFile}
                            </button>
                        ))
                    )}
                </div>

                <div className="text-preview">
                    <h2 className="saved-files-title">Extracted Text</h2>
                    <p className="preview-text">{extractedText}</p>
                </div>
            </div>

            <div className="upload-trash-wrap">
                <button
                    className={isBinActive ? 'bin-dropzone bin-dropzone-active' : 'bin-dropzone'}
                    onDragOver={handleBinDragOver}
                    onDragLeave={handleBinDragLeave}
                    onDrop={(event) => void handleBinDrop(event)}
                    onDragEnd={handleDragEnd}
                    type="button"
                >
                    <img src="/BIN.png" alt="Delete stored file" className="bin-icon" />
                    <span className="bin-label">TRASH</span>
                </button>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />
        </div>
     )
}
