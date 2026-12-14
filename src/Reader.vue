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
const selected = ref<Episode["blocks"][number]>();
const rangeDialog = ref<HTMLDialogElement>();
const uncertain = ref("");
function explain(block: Episode["blocks"][number]) {
  selected.value = block;
  nextTick(() => {
    rangeDialog.value!.showModal();
    rangeDialog.value!.scrollTop = 0;
  });
}
function jump(time: string) {
  modal.value?.close();
  rangeDialog.value?.close();
  nextTick(() => document.getElementById("at-" + time)?.scrollIntoView());
}
const positions = computed(() =>
  props.episode.blocks
    .flatMap((b) => b.rows)
    .filter((row) => row.parts.some((p) => p.key === history.value.at(-1))),
);
const modal = ref<HTMLDialogElement>(),
  history = ref<string[]>([]);
const card = computed(() => cards[history.value.at(-1) ?? ""]);
async function show(item?: string, possible = "") {
  if (!history.value.length) uncertain.value = possible;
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
      <template v-if="name === '完整逐字稿'">
        <small>點綠點或細線查看整組解說，點畫線詞彙查字卡。</small>
        <div class="chapters">
          <button
            v-for="ch in episode.chapters"
            :key="ch.target"
            @click="jump(ch.target)"
          >
            {{ ch.time }} {{ ch.title }}
          </button>
        </div>
        <template v-for="block in episode.blocks" :key="block.start">
          <h3 v-if="block.chapter.length" class="chapter">
            <span>{{ block.chapter[0] }}</span> {{ block.chapter[1] }}
          </h3>
          <div class="range" :class="{ annotated: block.notes.length }">
            <button
              v-if="block.notes.length"
              class="rail"
              aria-haspopup="dialog"
              :aria-label="
                '查看 ' + block.start + ' 至 ' + block.end + ' 的解說'
              "
              @click="explain(block)"
            ></button>
            <p
              v-for="row in block.rows"
              :key="row.time"
              :id="'at-' + row.time"
              class="passage"
            >
              <span class="stamp">{{ row.time }}</span
              ><span class="verbatim"
                ><template v-for="(part, i) in row.parts" :key="i"
                  ><button
                    v-if="part.key"
                    type="button"
                    aria-haspopup="dialog"
                    :class="
                      cards[part.key].company
                        ? 'inlineTerm company'
                        : 'inlineTerm'
                    "
                    @click="show(part.key, part.uncertain ? part.text : '')"
                  >
                    {{ part.text }}</button
                  ><template v-else>{{ part.text }}</template></template
                ></span
              >
            </p>
          </div>
        </template>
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
    ref="rangeDialog"
    class="rangeDialog"
    aria-labelledby="rangeHeading"
    @click.self="rangeDialog?.close()"
    @close="selected = undefined"
  >
    <div v-if="selected" class="sheet">
      <div
        class="bar"
        @touchstart="y = $event.touches[0].clientY"
        @touchend="
          if ($event.changedTouches[0].clientY - y > 65) rangeDialog?.close();
        "
      >
        <strong id="rangeHeading"
          >AI 解說　{{ selected.start }} – {{ selected.end }}</strong
        ><button aria-label="關閉解說" @click="rangeDialog?.close()">✕</button>
      </div>
      <div class="body">
        <div class="explanation" v-for="c in selected.notes" :key="c.title">
          <h3>{{ c.title }}</h3>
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
          <div class="chips">
            <button
              v-for="k in c.keys"
              :key="k"
              :class="cards[k].company ? 'company' : 'term'"
              @click="show(k)"
            >
              {{ cards[k].title }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </dialog>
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
          <p v-if="uncertain && history.length === 1">
            原文「{{ uncertain }}」可能是語音辨識誤差，此對應為推測。
          </p>
          <p>{{ card.description }}</p>
          <template v-if="positions.length"
            ><h3>本集出現位置</h3>
            <div class="chips">
              <button
                v-for="r in positions"
                :key="r.time"
                class="term"
                @click="jump(r.time)"
              >
                {{ r.time }}
              </button>
            </div></template
          >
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
