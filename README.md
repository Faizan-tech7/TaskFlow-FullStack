# TaskFlow | Full-Stack Task Management Application

TaskFlow is a responsive task management application built with React, Python FastAPI, and SQLite. It supports creating, viewing, editing, completing, and deleting tasks, with changes stored in a local database.

## Features

- Create, view, edit, and delete tasks
- Mark tasks complete or undo completion
- Filter tasks by All, Pending, or Completed
- Track total, completed, and pending tasks
- Visualize completion progress
- Persist tasks in SQLite across restarts
- Responsive dashboard interface

## Tech Stack

- **Frontend:** React, JavaScript, HTML, CSS, Vite, Fetch API
- **Backend:** Python, FastAPI, Pydantic, REST APIs
- **Database:** SQLite, SQL

## Project Structure

```text
taskflow/
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── index.css
├── backend/
│   ├── main.py
│   ├── database.py
│   └── requirements.txt
├── .gitignore
└── README.md
```

## Run Locally

### Prerequisites

Install Python, Node.js, and npm.

### Backend

From the project root:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows PowerShell**

```powershell
.\venv\Scripts\Activate.ps1
```

**macOS/Linux**

```bash
source venv/bin/activate
```

Install dependencies and start the server:

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000  
Interactive API docs: http://127.0.0.1:8000/docs

The SQLite database (`tasks.db`) is created automatically when the backend starts.

### Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

> Keep both servers running. The current frontend uses `http://127.0.0.1:8000` for API requests, and the backend permits the development origin `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/` | Backend welcome message |
| GET | `/tasks` | List tasks |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/{task_id}` | Edit a task title |
| PATCH | `/tasks/{task_id}` | Set completion status |
| DELETE | `/tasks/{task_id}` | Delete a task |

Example request body for `POST /tasks`:

```json
{"title": "Learn FastAPI"}
```

## Test Checklist

1. Add a task and refresh to confirm it persists.
2. Edit its title and refresh.
3. Mark it complete and check the dashboard progress.
4. Filter by Completed and Pending.
5. Undo completion, then delete the task.
6. Restart the backend and confirm the remaining tasks persist.

## Future Improvements

- User accounts and authentication
- Due dates and priorities
- Task search
- Deployment with hosted database and configurable API URL

## Author

**Md Faizan**  
[LinkedIn](https://www.linkedin.com/in/md-faizan-871940208/)
