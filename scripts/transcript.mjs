import { readFileSync } from "node:fs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const dictionary = read("content/cards.json");
const aliases = new Map();
for (const [key, card] of Object.entries(dictionary)) {
  for (const name of [key, ...(card.aliases ?? []), ...(card.possible ?? [])]) {
    aliases.set(name.toLowerCase(), {
      key,
      uncertain: card.possible?.includes(name) ?? false,
    });
  }
}
const patterns = [...aliases.keys()]
  .sort((a, b) => b.length - a.length)
  .map((name) => {
    const literal = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return (
      (/^[a-z]/i.test(name) ? "(?<![a-z])" : "") +
      literal +
      (/[a-z]$/i.test(name) ? "(?![a-z])" : "")
    );
  });
const matcher = new RegExp(patterns.join("|"), "gi");
function tokenize(text) {
  const parts = [],
    seen = new Set();
  let start = 0;
  for (const m of text.matchAll(matcher)) {
    const term = aliases.get(m[0].toLowerCase());
    if (seen.has(term.key)) continue;
    seen.add(term.key);
    if (m.index > start)
      parts.push({
        text: text.slice(start, m.index),
        key: "",
        uncertain: false,
      });
    parts.push({ text: m[0], ...term });
    start = m.index + m[0].length;
  }
  if (start < text.length)
    parts.push({ text: text.slice(start), key: "", uncertain: false });
  if (parts.map((t) => t.text).join("") !== text) throw Error("原文比對失敗");
  return parts;
}
export function transcript(file, count) {
  const base = file.slice(0, -3);
  const rows = read(base + ".transcript.json"),
    notes = read(base + ".explanations.json");
  const blocks = [],
    terms = new Set(),
    chapters = [];
  let previous = -1;
  for (const row of rows) {
    const seconds = row.time.split(":").reduce((n, v) => n * 60 + Number(v), 0);
    if (!/^\d+:[0-5]\d$/.test(row.time) || seconds <= previous || !row.text)
      throw Error(row.time);
    previous = seconds;
    row.parts = tokenize(row.text);
    delete row.text;
    for (const part of row.parts) if (part.key) terms.add(part.key);
    if (row.chapter)
      chapters.push({
        time: row.chapter[0],
        title: row.chapter[1],
        target: row.time,
      });
  }
  for (let i = 0; i < rows.length;) {
    const first = rows[i],
      group = notes.find((n) => n.start === first.time);
    const end = group ? rows.findIndex((r) => r.time === group.end) : i;
    if (end < i || rows.slice(i + 1, end + 1).some((r) => r.chapter))
      throw Error(first.time);
    for (const note of group?.notes ?? []) {
      if (note.detail > count) throw Error(note.title);
      for (const k of note.keys) {
        if (!Object.hasOwn(dictionary, k)) throw Error(k);
        terms.add(k);
      }
    }
    blocks.push({
      start: first.time,
      end: rows[end].time,
      chapter: first.chapter ?? [],
      notes: group?.notes ?? [],
      rows: rows.slice(i, end + 1),
    });
    i = end + 1;
  }
  if (blocks.filter((b) => b.notes.length).length !== notes.length)
    throw Error("解說範圍重疊或時間不存在");
  return { blocks, chapters, terms: [...terms] };
}
