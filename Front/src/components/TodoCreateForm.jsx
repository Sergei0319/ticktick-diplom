// Форма создания новой задачи.

import { Button, DatePicker, Input, Select, Space } from "antd";
import dayjs from "dayjs";

// Форма создания задачи
export function TodoCreateForm({ title, priority, dueAt, onTitle, onPriority, onDueAt, onSubmit }) {
  const addDisabled = !title?.trim();
  return (
    <Space direction="vertical" style={{ width: "100%", marginBottom: 16 }}>
      <Space.Compact style={{ width: "100%" }}>
        <Input placeholder="Новая задача" value={title} onChange={(e) => onTitle(e.target.value)} />
        <Select
          value={priority}
          onChange={onPriority}
          options={[
            { value: 1, label: "Высокий" },
            { value: 2, label: "Средний" },
            { value: 3, label: "Низкий" },
          ]}
          style={{ width: 120 }}
        />
        <Button type="primary" onClick={onSubmit} disabled={addDisabled}>
          Добавить
        </Button>
      </Space.Compact>
      <DatePicker
        showTime={{ format: "HH:mm" }}
        style={{ width: "100%" }}
        placeholder="Срок (необязательно)"
        value={dueAt}
        onChange={(v) => onDueAt(v ? v.second(0).millisecond(0) : null)}
        format="DD.MM.YYYY HH:mm"
        allowClear
      />
    </Space>
  );
}

// Преобразует срок задачи в ISO для API
export function dueAtToIso(dueAt) {
  if (!dueAt) return undefined;
  return dayjs(dueAt).second(0).millisecond(0).toISOString();
}
