from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import create_table, get_connection


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_table()
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://task-flow-full-stack-nine.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    CORSMiddleware,
    #allow_origins=["http://localhost:5173"],
    allow_origins=["https://taskflow-fullstack-n12b.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request models
class TaskCreate(BaseModel):
    title: str


class TaskUpdate(BaseModel):
    title: str


class TaskStatus(BaseModel):
    completed: bool


# Helper function
def get_task_or_404(connection, task_id):
    cursor = connection.execute(
        "SELECT * FROM tasks WHERE id = ?",
        (task_id,)
    )

    task = cursor.fetchone()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return task


def format_task(task):
    return {
        "id": task["id"],
        "title": task["title"],
        "completed": bool(task["completed"])
    }


# Home API
@app.get("/")
def home():
    return {"message": "Welcome to TaskFlow Backend"}


# GET all tasks
@app.get("/tasks")
def get_tasks():
    connection = get_connection()

    try:
        cursor = connection.execute(
            "SELECT * FROM tasks ORDER BY id DESC"
        )

        tasks = [
            format_task(row)
            for row in cursor.fetchall()
        ]

        return {"tasks": tasks}

    finally:
        connection.close()


# POST: Add task
@app.post("/tasks", status_code=201)
def add_task(task: TaskCreate):
    title = task.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Task title cannot be empty"
        )

    connection = get_connection()

    try:
        cursor = connection.execute(
            "INSERT INTO tasks (title, completed) VALUES (?, ?)",
            (title, 0)
        )

        connection.commit()

        return {
            "id": cursor.lastrowid,
            "title": title,
            "completed": False
        }

    finally:
        connection.close()


# PUT: Edit task
@app.put("/tasks/{task_id}")
def update_task(task_id: int, task: TaskUpdate):
    title = task.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Task title cannot be empty"
        )

    connection = get_connection()

    try:
        existing_task = get_task_or_404(
            connection,
            task_id
        )

        connection.execute(
            "UPDATE tasks SET title = ? WHERE id = ?",
            (title, task_id)
        )

        connection.commit()

        return {
            "id": task_id,
            "title": title,
            "completed": bool(existing_task["completed"])
        }

    finally:
        connection.close()


# PATCH: Complete or undo task
@app.patch("/tasks/{task_id}")
def update_task_status(task_id: int, status: TaskStatus):
    connection = get_connection()

    try:
        task = get_task_or_404(
            connection,
            task_id
        )

        connection.execute(
            "UPDATE tasks SET completed = ? WHERE id = ?",
            (int(status.completed), task_id)
        )

        connection.commit()

        return {
            "id": task_id,
            "title": task["title"],
            "completed": status.completed
        }

    finally:
        connection.close()


# DELETE: Remove task
@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    connection = get_connection()

    try:
        get_task_or_404(connection, task_id)

        connection.execute(
            "DELETE FROM tasks WHERE id = ?",
            (task_id,)
        )

        connection.commit()

        return {"message": "Task deleted successfully"}

    finally:
        connection.close()