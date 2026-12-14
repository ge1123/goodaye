import { transcript } from "./transcript.mjs";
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
    const { episode, title, date, summary } = parse(header);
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
        if (name === "完整逐字稿") {
          const [intro, ...examples] = text.split(/^### /m);
          text = intro;
          details.push(...examples.map((e) => render("### " + e)));
        }
        return render(text);
      });
    return {
      episode,
      title,
      date: date.replaceAll("-", "/"),
      month,
      summary,
      toc,
      sections,
      ...transcript(file, details.length),
      details,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || b.episode - a.episode);
writeFileSync("src/index.json", JSON.stringify(episodes));
