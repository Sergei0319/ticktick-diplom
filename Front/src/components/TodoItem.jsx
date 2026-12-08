// Одна строка задачи в списке с переключателем выполнения.

import { Button, Card, Checkbox, Tag } from "antd";

const pri = { 1: "Высокий", 2: "Средний", 3: "Низкий" };
const colors = { 1: "red", 2: "orange", 3: "default" };

function isOverdueTodo(todo) {
  if (todo.isDone || !todo.dueAt) return false;
  return new Date(todo.dueAt) < new Date();
}

// Строка одной задачи
export function TodoItem({ todo, onToggle, onDelete, overdue: forceOverdue }) {
  const overdue = forceOverdue || isOverdueTodo(todo);
  return (
    <Card
      size="small"
      style={{
        marginBottom: 12,
        opacity: todo.isDone ? 0.65 : 1,
        borderLeft: overdue ? "4px solid #cf1322" : undefined,
      }}
    >
      <Checkbox checked={todo.isDone} onChange={() => onToggle(todo.id)}>
        <span style={{ textDecoration: todo.isDone ? "line-through" : "none" }}>{todo.title}</span>
      </Checkbox>
      <div style={{ marginTop: 8 }}>
        <Tag color={colors[todo.priority]}>{pri[todo.priority]}</Tag>
        {todo.dueAt && (
          <Tag color={overdue ? "error" : undefined}>
            {overdue ? "Просрочено: " : "Срок: "}
            {new Date(todo.dueAt).toLocaleString("ru")}
          </Tag>
        )}
      </div>
      <Button danger size="small" style={{ marginTop: 8 }} onClick={() => onDelete(todo.id)}>
        Удалить
      </Button>
    </Card>
  );
}
