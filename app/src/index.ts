import express from "express";

const app = express();
app.use(express.json());

const AGENT_ID = process.env.AGENT_ID || "unknown";
const PORT = parseInt(process.env.PORT || "8080", 10);

interface Todo {
  id: number;
  title: string;
  done: boolean;
  created: string;
}

// In-memory store (swap for DB later)
const todos: Todo[] = [];
let nextId = 1;

app.get("/", (_req, res) => {
  const todoHtml = todos.length
    ? todos
        .map(
          (t) =>
            `<li>${t.done ? "&#9745;" : "&#9744;"} <strong>${t.title}</strong> <small>(#${t.id})</small> <form method="POST" action="/todos/${t.id}/delete" style="display:inline"><button type="submit">Delete</button></form></li>`
        )
        .join("")
    : "<li>No todos yet. POST /todos to add one.</li>";

  res.send(`<!DOCTYPE html>
<html>
<head><title>Todo — ${AGENT_ID}</title></head>
<body>
  <h1>Todo App</h1>
  <p>Served by agent: <strong>${AGENT_ID}</strong></p>
  <h2>Todos</h2>
  <ul>${todoHtml}</ul>
</body>
</html>`);
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", agent: AGENT_ID });
});

app.post("/todos", (req, res) => {
  const todo: Todo = {
    id: nextId++,
    title: req.body.title || "Untitled",
    done: false,
    created: new Date().toISOString(),
  };
  todos.push(todo);
  res.status(201).json(todo);
});

app.get("/todos", (_req, res) => {
  res.json(todos);
});

app.patch("/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === parseInt(req.params.id, 10));
  if (!todo) {
    res.status(404).json({ error: "not found" });
    return;
  }
  if (req.body.title !== undefined) todo.title = req.body.title;
  if (req.body.done !== undefined) todo.done = req.body.done;
  res.json(todo);
});

app.delete("/todos/:id", (req, res) => {
  const idx = todos.findIndex((t) => t.id === parseInt(req.params.id, 10));
  if (idx === -1) {
    res.status(404).json({ error: "not found" });
    return;
  }
  todos.splice(idx, 1);
  res.status(204).send();
});

// Browser forms only support GET/POST, so provide a POST alias for delete
app.post("/todos/:id/delete", (req, res) => {
  const idx = todos.findIndex((t) => t.id === parseInt(req.params.id, 10));
  if (idx !== -1) todos.splice(idx, 1);
  res.redirect("/");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Todo app (${AGENT_ID}) listening on port ${PORT}`);
});
