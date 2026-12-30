import { useEffect, useState } from "react";
import "./App.css";

// Deployed FastAPI backend
const API_URL = "https://taskflow-fullstack-n12b.onrender.com";

function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Dashboard statistics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (item) => item.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const progress =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  // Filter tasks
  const filteredTasks = tasks.filter((item) => {
    if (filter === "completed") return item.completed;
    if (filter === "pending") return !item.completed;
    return true;
  });

  // Fetch tasks
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch(`${API_URL}/tasks`);

        if (!response.ok) {
          throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();
        setTasks(data.tasks);
      } catch (err) {
        setError("Cannot connect to backend");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Add task
  const addTask = async () => {
    if (!task.trim() || busy) return;

    setBusy(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: task.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      const newTask = await response.json();

      setTasks((prev) => [newTask, ...prev]);
      setTask("");
    } catch (err) {
      setError("Failed to add task");
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    setError("");

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      setTasks((prev) =>
        prev.filter((item) => item.id !== id)
      );
    } catch (err) {
      setError("Failed to delete task");
      console.error(err);
    }
  };

  // Complete or undo task
  const completeTask = async (item) => {
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/tasks/${item.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            completed: !item.completed,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      const updatedTask = await response.json();

      setTasks((prev) =>
        prev.map((task) =>
          task.id === item.id ? updatedTask : task
        )
      );
    } catch (err) {
      setError("Failed to update task");
      console.error(err);
    }
  };

  // Edit task
  const editTask = async (item) => {
    const newTitle = prompt("Edit task:", item.title);

    if (newTitle === null || !newTitle.trim()) return;

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/tasks/${item.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: newTitle.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to edit task");
      }

      const updatedTask = await response.json();

      setTasks((prev) =>
        prev.map((task) =>
          task.id === item.id ? updatedTask : task
        )
      );
    } catch (err) {
      setError("Failed to edit task");
      console.error(err);
    }
  };

  return (
    <div className="app">
      <div className="task-container">
        <h1>🚀 TaskFlow Dashboard</h1>
        <p>Organize your tasks and track your productivity</p>

        {/* Dashboard Cards */}
        <div className="dashboard">
          <div className="card">
            <h3>Total Tasks</h3>
            <h2>{totalTasks}</h2>
          </div>

          <div className="card completed-card">
            <h3>Completed</h3>
            <h2>{completedTasks}</h2>
          </div>

          <div className="card pending-card">
            <h3>Pending</h3>
            <h2>{pendingTasks}</h2>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-section">
          <div className="progress-header">
            <span>Task Completion</span>
            <strong>{progress}%</strong>
          </div>

          <div
            className="progress-bar"
            role="progressbar"
            aria-label="Task completion"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Add Task */}
        <div className="input-section">
          <input
            type="text"
            placeholder="Enter a new task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask();
            }}
          />

          <button onClick={addTask} disabled={busy}>
            {busy ? "Adding..." : "Add Task"}
          </button>
        </div>

        {/* Filters */}
        <div className="filters">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>

          <button
            className={filter === "pending" ? "active" : ""}
            onClick={() => setFilter("pending")}
          >
            Pending
          </button>

          <button
            className={filter === "completed" ? "active" : ""}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>

        {loading && <p>Loading tasks...</p>}

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        {/* Task List */}
        <div className="task-list">
          {!loading && filteredTasks.length === 0 ? (
            <p>No tasks found.</p>
          ) : (
            filteredTasks.map((item) => (
              <div className="task-item" key={item.id}>
                <span
                  className={item.completed ? "completed" : ""}
                >
                  {item.title}
                </span>

                <div className="task-actions">
                  <button
                    className="complete-btn"
                    onClick={() => completeTask(item)}
                  >
                    {item.completed ? "Undo" : "Complete"}
                  </button>

                  <button onClick={() => editTask(item)}>
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;