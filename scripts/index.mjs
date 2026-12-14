import { globSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";
import MarkdownIt from "markdown-it";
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
    const md = new MarkdownIt();
    const toc = [];
    const tokens = md.parse(body, {});
    for (const [i, t] of tokens.entries()) {
      if (t.type === "heading_open" && t.tag === "h2") {
        t.attrSet("id", "section" + toc.length);
        toc.push(tokens[i + 1].content);
      }
      if (t.type === "table_open" && tokens[i + 4]?.content === "名詞")
        t.attrSet("class", "terms");
    }
    const html = md.renderer
      .render(tokens, md.options, {})
      .replaceAll("<table", '<div class="scroll"><table')
      .replaceAll("</table>", "</table></div>");
    return {
      episode,
      title,
      date: date.replaceAll("-", "/"),
      month,
      summary,
      toc,
      html,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || b.episode - a.episode);
writeFileSync("src/index.json", JSON.stringify(episodes));
