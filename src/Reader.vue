<script setup lang="ts">
import { ref, computed, nextTick } from "vue";
import type episodes from "./index.json";
import data from "../content/cards.json";
type Episode = (typeof episodes)[number];

type Card = {
  title: string;
  description: string;
  group: string;
  ticker?: string;
  company?: boolean;
  example?: string;
  related?: string[];
};
const cards: Record<string, Card> = data;
const props = defineProps<{ episode: Episode }>();
const groups = computed(() => [
  ...new Set(
    props.episode.terms
      .filter((k) => !cards[k].company)
      .map((k) => cards[k].group),
  ),
]);
const expanded = ref<Record<number, boolean>>({});
const modal = ref<HTMLDialogElement>(),
  history = ref<string[]>([]);
const card = computed(() => cards[history.value.at(-1) ?? ""]);
async function show(item?: string) {
  if (item) history.value.push(item);
  else history.value.pop();
  await nextTick();
  const d = modal.value!;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  d.querySelector("h2")?.focus({ preventScroll: true });
}
let y = 0;
function swipe(e: TouchEvent) {
  if (e.changedTouches[0].clientY - y > 65) modal.value?.close();
}
</script>
<template>
  <article>
    <section v-for="(name, i) in episode.toc" :key="name">
      <h2 :id="'section' + i">{{ name }}</h2>
      <div v-html="episode.sections[i]"></div>
      <template v-if="name === '逐字稿節錄'">
        <template v-if="episode.transcript">
          <a
            class="full-text"
            :href="episode.transcript"
            target="_blank"
            rel="noopener"
            >閱讀整集逐字稿 ↗</a
          >
          <details class="guide" v-if="episode.guide.length">
            <summary>
              全集時間導覽 · AI 摘要（{{ episode.guide.length }} 段）
            </summary>
            <small
              >點時間開啟站外原文。若瀏覽器未定位，請在來源頁搜尋該時間。</small
            >
            <p v-for="row in episode.guide" :key="row.time">
              <a
                :href="
                  episode.transcript +
                  '#:~:text=' +
                  encodeURIComponent(row.time.replace(/^0/, ''))
                "
                target="_blank"
                rel="noopener"
                >{{ row.time }}</a
              ><span>{{ row.text }}</span>
            </p>
          </details>
        </template>
        <small class="hint">點擊時間查看解說，點擊畫線詞彙查看字卡。</small>
        <div
          v-for="(c, index) in episode.clips"
          :key="index"
          class="passage"
          :class="c.importance"
        >
          <p>
            <button
              v-if="c.meaning"
              class="stamp"
              type="button"
              :aria-expanded="!!expanded[index]"
              :aria-controls="'note-' + index"
              :aria-label="
                c.time + (expanded[index] ? ' 收合解說' : ' 展開解說')
              "
              @click="expanded[index] = !expanded[index]"
            >
              {{ c.time }}</button><span v-else class="stamp passive">{{
              c.time
            }}</span
            ><span class="verbatim"
              ><template v-if="c.mark"
                >{{ c.quote.slice(0, c.quote.indexOf(c.mark))
                }}<button
                  type="button"
                  class="inlineTerm"
                  aria-haspopup="dialog"
                  @click="show(c.keys[0])"
                >
                  {{ c.mark }}</button
                >{{
                  c.quote.slice(c.quote.indexOf(c.mark) + c.mark.length)
                }}</template
              ><template v-else>{{ c.quote }}</template></span
            >
          </p>
          <div
            v-if="c.meaning"
            v-show="expanded[index]"
            class="note"
            :id="'note-' + index"
          >
            <small>💡 AI 解說</small>
            <div class="explanation">
              <h3 v-if="c.title">{{ c.title }}</h3>
              <p>{{ c.meaning }}</p>
              <template v-if="c.flow.length"
                ><h4>可能的影響</h4>
                <p>{{ c.flow.join(" → ") }}</p></template
              >
              <div v-if="c.detail" v-html="episode.details[c.detail - 1]"></div>
              <template v-if="c.question"
                ><h4>可以觀察什麼？</h4>
                <p>{{ c.question }}</p></template
              >
              <div v-if="c.keys.length" class="chips">
                <button
                  v-for="k in c.keys"
                  :key="k"
                  :class="cards[k].company ? 'company' : 'term'"
                  aria-haspopup="dialog"
                  @click="show(k)"
                >
                  {{ cards[k].title }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
      <div v-if="name === '提及的產業與標的'" class="chips">
        <button
          v-for="k in episode.terms.filter((k) => cards[k].company)"
          :key="k"
          class="company"
          @click="show(k)"
        >
          {{ k }} {{ cards[k].ticker }} ↗
        </button>
      </div>
      <template v-if="name === '專有名詞索引'">
        <div v-for="g in groups" :key="g">
          <h3>{{ g }}</h3>
          <div class="chips">
            <button
              v-for="k in episode.terms.filter(
                (k) => cards[k].group === g && !cards[k].company,
              )"
              :key="k"
              class="term"
              @click="show(k)"
            >
              {{ cards[k].title }}
            </button>
          </div>
        </div></template
      >
    </section>
  </article>
  <dialog
    ref="modal"
    aria-labelledby="cardheading"
    @close="history = []"
    @click.self="modal?.close()"
  >
    <div class="sheet">
      <div
        class="bar"
        @touchstart="y = $event.touches[0].clientY"
        @touchend="swipe"
      >
        <button v-if="history.length > 1" @click="show()">← 返回</button>
        <small v-else>{{ card?.company ? "公司字卡" : "名詞字卡" }}</small>
        <button aria-label="關閉字卡" @click="modal?.close()">✕</button>
      </div>
      <div class="body">
        <h2 tabindex="-1" id="cardheading">
          {{ card?.title }} {{ card?.ticker }}
        </h2>
        <template v-if="card">
          <small>{{ card.company ? "公司業務與本集脈絡" : card.group }}</small>
          <p>{{ card.description }}</p>
          <template v-if="card.example"
            ><h3>舉例</h3>
            <p>{{ card.example }}</p></template
          >
        </template>
        <div class="chips">
          <button
            v-for="k in card?.related"
            :key="k"
            :class="cards[k].company ? 'company' : 'term'"
            @click="show(k)"
          >
            {{ k }}
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>
