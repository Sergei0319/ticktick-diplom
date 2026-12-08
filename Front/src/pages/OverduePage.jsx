// Страница просроченных задач и событий календаря.

import { Typography } from "antd";
import { useEffect, useState } from "react";
import { apiGet, apiSend } from "../api/client";
import { EmptyPlaceholder } from "../components/EmptyPlaceholder";
import { ErrorMessage } from "../components/ErrorMessage";
import { EventItem } from "../components/EventItem";
import { Loader } from "../components/Loader";
import { PageTitle } from "../components/PageTitle";
import { TodoItem } from "../components/TodoItem";

// Список просроченных задач и событий
export function OverduePage() {
  const [todos, setTodos] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const [todoList, eventList] = await Promise.all([
        apiGet("/api/todos/overdue"),
        apiGet("/api/calendar/overdue"),
      ]);
      setTodos(todoList);
      setEvents(eventList);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Loader />;

  const empty = todos.length === 0 && events.length === 0;

  return (
    <div>
      <PageTitle title="Просрочено" />
      <ErrorMessage message={error} onClose={() => setError(null)} />
      {empty ? (
        <EmptyPlaceholder description="Нет просроченных задач и событий" />
      ) : (
        <>
          <Typography.Title level={5} style={{ marginTop: 0 }}>
            Задачи ({todos.length})
          </Typography.Title>
          {todos.length === 0 ? (
            <EmptyPlaceholder description="Просроченных задач нет" />
          ) : (
            todos.map((t) => (
              <TodoItem
                key={t.id}
                todo={t}
                overdue
                onToggle={async (id) => {
                  await apiSend("PATCH", `/api/todos/${id}/toggle`);
                  load();
                }}
                onDelete={async (id) => {
                  await apiSend("DELETE", `/api/todos/${id}`);
                  load();
                }}
              />
            ))
          )}
          <Typography.Title level={5}>События календаря ({events.length})</Typography.Title>
          {events.length === 0 ? (
            <EmptyPlaceholder description="Просроченных событий нет" />
          ) : (
            events.map((e) => (
              <EventItem
                key={e.id}
                event={e}
                overdue
                onDelete={async (eventId) => {
                  await apiSend("DELETE", `/api/calendar/${eventId}`);
                  load();
                }}
              />
            ))
          )}
        </>
      )}
    </div>
  );
}