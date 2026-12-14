import { globSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";
import MarkdownIt from "markdown-it";
const md = new MarkdownIt();
const render = (text) =>
  md
    .render(text)
    .replaceAll("<table>", '<div class="scroll"><table>')
    .replaceAll("</table>", "</table></div>");
const cards = JSON.parse(readFileSync("content/cards.json", "utf8"));
for (const c of Object.values(cards))
  for (const k of c.related ?? []) if (!Object.hasOwn(cards, k)) throw Error(k);
const episodes = globSync("content/*/ep*.md")
  .map((file) => {
    const [, header, body] = readFileSync(file, "utf8")
      .replaceAll("\r", "")
      .split(/^---$/m);
    const {
      episode,
      title,
      date,
      summary,
      transcript = "",
      guide = {},
      clips = [],
      terms = Object.keys(cards),
    } = parse(header);
    const month = date.slice(0, 7).replace("-", "");
    if (
      file.replaceAll("\\", "/") !==
        "content/" + month + "/ep" + episode + ".md" ||
      !title ||
      !body
    )
      throw Error(file);
    const toc = [],
      details = [];
    const sections = body
      .trim()
      .split(/^## /m)
      .slice(1)
      .map((part) => {
        const end = part.indexOf("\n");
        const name = part.slice(0, end);
        toc.push(name);
        let text = part.slice(end);
        if (name === "逐字稿節錄") {
          const [intro, ...examples] = text.split(/^### /m);
          text = intro;
          details.push(...examples.map((e) => render("### " + e)));
        }
        return render(text);
      });
    const seconds = (time) =>
      time.split(":").reduce((n, v) => n * 60 + Number(v), 0);
    clips.sort((a, b) => seconds(a.time) - seconds(b.time));
    for (const c of clips) {
      c.mark ??= "";
      c.keys ??= [];
      c.detail ??= 0;
      c.flow ??= [];
      c.importance ??= "normal";
      if (
        !/^\d+:[0-5]\d$/.test(c.time) ||
        !c.quote.includes(c.mark) ||
        c.detail > details.length ||
        !c.quote.trim() ||
        (c.mark && !c.keys.length)
      )
        throw Error(c.title);
      for (const key of c.keys)
        if (!terms.includes(key) || !Object.hasOwn(cards, key))
          throw Error(key);
    }
    for (const key of terms) if (!Object.hasOwn(cards, key)) throw Error(key);
    return {
      episode,
      title,
      date: date.replaceAll("-", "/"),
      month,
      summary,
      toc,
      sections,
      transcript,
      guide: Object.entries(guide).map(([time, text]) => ({ time, text })),
      clips,
      details,
      terms,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || b.episode - a.episode);
writeFileSync("src/index.json", JSON.stringify(episodes));
