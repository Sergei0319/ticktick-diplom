// Строка события в списке календаря.

import { Button, Card } from "antd";

// Строка события в календаре
export function EventItem({ event, onDelete, overdue }) {
  const borderColor = overdue ? "#cf1322" : event.color;
  return (
    <Card
      size="small"
      style={{ marginBottom: 12, borderLeft: `4px solid ${borderColor}` }}
      title={
        overdue ? (
          <>
            {event.title} <span style={{ color: "#cf1322", fontWeight: "normal", fontSize: 13 }}>· просрочено</span>
          </>
        ) : (
          event.title
        )
      }
    >
      <EventDates start={event.startAt} end={event.endAt} overdue={overdue} />
      {event.description && <p>{event.description}</p>}
      <Button size="small" danger onClick={() => onDelete(event.id)}>
        Удалить
      </Button>
    </Card>
  );
}

const dateTimeFmt = new Intl.DateTimeFormat("ru", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// Форматирует даты события для отображения
function EventDates({ start, end, overdue }) {
  return (
    <div style={{ color: overdue ? "#cf1322" : "#666", marginBottom: 8 }}>
      {dateTimeFmt.format(new Date(start))} — {dateTimeFmt.format(new Date(end))}
    </div>
  );
}
