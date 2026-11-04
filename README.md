SIRIUS
An AI-powered study assistant that helps students learn from their own notes and documents.

SIRIUS is a full-stack web application where students can upload course materials and ask questions about them in a chat interface. Instead of searching through a long set of notes, users can select a document and get an AI-generated response informed by the text extracted from that file.
Project status: In development. The current implementation runs locally and processes one selected document per question. AI responses are generated with the OpenAI API and may need to be checked against the original material.

Features
- Document uploads: Upload PDF (.pdf), Word (.docx), and plain text (.txt) files.
- Text extraction: Read document contents on the backend using format-specific parsers.
- Ask your notes: Submit a question about the selected document and receive an AI-generated answer.
- File management: See previously uploaded documents, select an existing file, and delete files.
- Chat interface: View questions and answers in a conversation-style layout.
- Chat history: Save a conversation when starting a new chat, then revisit saved conversations from the sidebar.
Tech stack
Layer	Technologies
Frontend	React, TypeScript, Vite, CSS
Backend	Node.js, Express
AI	OpenAI API (gpt-4.1-mini in the current server code)
Uploads	Multer
Document extraction	pdf-parse, mammoth (Word), Node.js filesystem API (text)
Configuration	dotenv, CORS
Persistence	Local filesystem for uploaded documents and JSON file for chat history


How it works
1. The user uploads or selects a document in the React interface.
2. The Express backend stores uploads in a local uploads/ directory.
3. When the user submits a question, the backend reads and extracts text from the selected document.
4. The backend sends the extracted text and question to the OpenAI API.
5. SIRIUS displays the returned answer in the chat interface.
Note: The current version sends the extracted document text with each question. It does not yet implement vector search, embeddings, or retrieval across multiple documents.
Getting started
Prerequisites
- Node.js and npm (use a Node.js version supported by the project's Vite version)
- An OpenAI API key with API access and available billing/credits
Installation
Clone the repository:
git clone https://github.com/iffy1234/SIRIUS.git
cd SIRIUS
Install dependencies:
npm install
The backend imports mammoth for Word document parsing, but it is not currently listed in package.json. Install and save it as a dependency before running the server:
npm install mammoth
Environment setup
Create a .env file in the project root:
OPENAI_API_KEY=your_openai_api_key_here
PORT=3001
Keep this file private. Never commit real API keys to GitHub.
Run the app
Start the backend in one terminal:
npm run server
In a second terminal, start the frontend:
npm run dev
Open the local URL printed by Vite (typically http://localhost:5173). The frontend currently sends requests to http://localhost:3001, so leave the backend on port 3001 unless you also update the frontend API URLs.

To check whether the backend is running, visit http://localhost:3001/api/health.
Using SIRIUS
1. Open SIRIUS and enter the study workspace.
2. Upload a PDF, DOCX, or TXT file, or select an existing uploaded file.
3. Type a question about the document and submit it.
4. Read the AI-generated answer and ask more questions.
5. Use New Chat to begin another conversation; existing messages can then be saved in chat history.
Project structure
SIRIUS/
├── public/                 # Public frontend assets
├── server/
│   └── server.js           # Express routes, document parsing, AI requests, history
├── src/
│   ├── App.tsx             # Main application state and interactions
│   ├── Upload.tsx          # Upload and stored-file interface
│   └── ...                 # Other React components and styling
├── package.json           # Scripts and dependencies
├── vite.config.ts         # Vite configuration
└── README.md
The app creates local runtime data, including uploads/ and server/chatHistory.json, as needed.
API overview
Method	Endpoint	Purpose
GET	/api/health	Check backend status
POST	/api/upload	Upload a document using the document form field
GET	/api/files	List uploaded files
GET	/api/files/:fileName/text	Extract text from a stored document
DELETE	/api/files/:fileName	Delete a stored document
POST	/api/ask	Ask a question using fileName and question
GET	/api/history	Retrieve saved conversations
POST	/api/history	Save a conversation using question and messages


Current limitations and next steps
SIRIUS is a local development project rather than a production-ready multi-user service. Potential improvements include:
- Moving the frontend API URL into an environment variable so it is easier to deploy.
- Validating upload extensions, sizes, and stored filenames on the server.
- Adding authentication and user-specific document storage before public deployment.
- Improving handling for large files by splitting long documents into manageable chunks.
- Adding source references or citations to help users verify AI-generated answers.
- Expanding automated testing and error handling.
For now, avoid uploading sensitive or private material to a publicly hosted version. The backend stores files locally and sends extracted document text to the OpenAI API when a question is asked.
