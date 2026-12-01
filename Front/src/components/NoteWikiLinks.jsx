// Блок вики-ссылок: исходящие/входящие, превью [[...]] и подсветка несуществующих целей.

import { Card, Tag, Typography } from "antd";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

const WIKI_RE = /\[\[(.+?)\]\]/g;

function uniqueWikiTitles(content) {
  const seen = new Set();
  const titles = [];
  if (!content) return titles;
  for (const m of content.matchAll(WIKI_RE)) {
    const t = m[1].trim();
    const key = t.toLowerCase();
    if (t && !seen.has(key)) {
      seen.add(key);
      titles.push(t);
    }
  }
  return titles;
}

function titleToNoteIdMap(outgoingLinks, noteTitles) {
  const map = new Map();
  for (const l of outgoingLinks || []) {
    if (l.title) map.set(l.title.toLowerCase(), l.noteId);
  }
  for (const n of noteTitles || []) {
    if (n.title && !map.has(n.title.toLowerCase())) map.set(n.title.toLowerCase(), n.id);
  }
  return map;
}

// Разбивает текст на фрагменты с кликабельными [[ссылками]]
function WikiContentPreview({ content, outgoingLinks, noteTitles }) {
  const nav = useNavigate();
  const idByTitle = useMemo(() => titleToNoteIdMap(outgoingLinks, noteTitles), [outgoingLinks, noteTitles]);

  const parts = useMemo(() => {
    if (!content) return [{ kind: "text", value: "" }];
    const out = [];
    let last = 0;
    for (const m of content.matchAll(WIKI_RE)) {
      const start = m.index ?? 0;
      if (start > last) out.push({ kind: "text", value: content.slice(last, start) });
      const label = m[1].trim();
      const noteId = idByTitle.get(label.toLowerCase());
      out.push({ kind: "wiki", label, noteId: noteId || null });
      last = start + m[0].length;
    }
    if (last < content.length) out.push({ kind: "text", value: content.slice(last) });
    return out.length ? out : [{ kind: "text", value: content }];
  }, [content, idByTitle]);

  return (
    <div
      style={{
        marginTop: 8,
        padding: 12,
        background: "#fafafa",
        borderRadius: 8,
        fontFamily: "monospace",
        whiteSpace: "pre-wrap",
        fontSize: 13,
        lineHeight: 1.6,
      }}
    >
      {parts.map((p, i) => {
        if (p.kind === "text") return <span key={i}>{p.value}</span>;
        if (p.noteId) {
          return (
            <Typography.Link
              key={i}
              onClick={() => nav(`/notes/${p.noteId}`)}
              style={{ fontFamily: "inherit" }}
            >
              [[{p.label}]]
            </Typography.Link>
          );
        }
        return (
          <span key={i} style={{ color: "#cf1322" }} title="Заметка с таким названием не найдена">
            [[{p.label}]]
          </span>
        );
      })}
    </div>
  );
}

function LinkList({ title, emptyHint, links, onOpen }) {
  if (!links?.length) {
    return (
      <div style={{ marginTop: 8 }}>
        <Typography.Text type="secondary">{title}</Typography.Text>
        <div style={{ color: "#999", fontSize: 13 }}>{emptyHint}</div>
      </div>
    );
  }
  return (
    <div style={{ marginTop: 8 }}>
      <Typography.Text type="secondary">{title}</Typography.Text>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {links.map((l) => (
          <Tag
            key={l.noteId}
            color="blue"
            style={{ cursor: "pointer", marginTop: 6 }}
            onClick={() => onOpen(l.noteId)}
          >
            {l.title || "Без названия"}
          </Tag>
        ))}
      </div>
    </div>
  );
}

// Панель связей и превью под полем редактирования
export function NoteWikiLinks({ content, outgoingLinks, incomingLinks, noteTitles = [] }) {
  const nav = useNavigate();
  const knownTitles = useMemo(() => {
    const set = new Set((noteTitles || []).map((n) => n.title.toLowerCase()));
    for (const l of outgoingLinks || []) {
      if (l.title) set.add(l.title.toLowerCase());
    }
    return set;
  }, [outgoingLinks, noteTitles]);
  const broken = useMemo(
    () => uniqueWikiTitles(content).filter((t) => !knownTitles.has(t.toLowerCase())),
    [content, knownTitles]
  );

  return (
    <Card size="small" style={{ marginTop: 12 }} title="Вики-ссылки [[название]]">
      <LinkList
        title="Ссылается на"
        emptyHint="В тексте нет распознанных ссылок — введите [[название существующей заметки]] и сохраните"
        links={outgoingLinks}
        onOpen={(noteId) => nav(`/notes/${noteId}`)}
      />
      <LinkList
        title="Ссылаются сюда"
        emptyHint="Пока ни одна заметка не ссылается на эту"
        links={incomingLinks}
        onOpen={(noteId) => nav(`/notes/${noteId}`)}
      />
      {broken.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <Typography.Text type="secondary">Не найдены заметки</Typography.Text>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
            {broken.map((t) => (
              <Tag key={t} color="error">
                [[{t}]]
              </Tag>
            ))}
          </div>
        </div>
      )}
      <Typography.Text type="secondary" style={{ display: "block", marginTop: 16 }}>
        Превью
      </Typography.Text>
      <WikiContentPreview content={content} outgoingLinks={outgoingLinks} noteTitles={noteTitles} />
    </Card>
  );
}