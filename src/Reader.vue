<script setup lang="ts">
import { ref, computed, nextTick } from "vue";
import type episodes from "./index.json";
import data from "../content/cards.json";
type Episode = (typeof episodes)[number];
type Clip = Episode["clips"][number];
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
const modal = ref<HTMLDialogElement>(),
  history = ref<(Clip | string)[]>([]);
const active = computed(() => history.value.at(-1));
const clip = computed(() =>
  typeof active.value === "object" ? active.value : undefined,
);
const card = computed(() =>
  typeof active.value === "string" ? cards[active.value] : undefined,
);
const player = ref<HTMLAudioElement[]>([]),
  playing = ref(""),
  failed = ref(false);
function seconds(time: string) {
  const [m, s] = time.split(":").map(Number);
  return m * 60 + s;
}
async function listen(time: string) {
  const audio = player.value[0];
  failed.value = false;
  if (playing.value === time && !audio.paused) {
    audio.pause();
    return;
  }
  playing.value = time;
  try {
    if (!audio.src || audio.error) audio.src = props.episode.audio;
    audio.currentTime = seconds(time);
    await audio.play();
  } catch {
    failed.value = true;
  }
}
async function show(item?: Clip | string) {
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
      <template v-if="name === '重要時間片段'">
        <div class="player" v-show="playing">
          <div class="line">
            <small>從 {{ playing }} 收聽</small
            ><button
              aria-label="關閉播放器"
              class="ml-auto"
              @click="
                player[0].pause();
                playing = '';
              "
            >
              ✕
            </button>
          </div>
          <audio
            ref="player"
            controls
            preload="none"
            @error="failed = true"
          ></audio>
          <a
            v-if="playing"
            :href="episode.audio + '#t=' + seconds(playing)"
            target="_blank"
            rel="noopener"
            >{{ failed ? "播放失敗，開啟原始音檔" : "另開音檔" }} ↗</a
          >
        </div>
        <div v-for="c in episode.clips" :key="c.time" class="clip">
          <div class="line">
            <button
              class="play"
              :aria-label="'從 ' + c.time + ' 收聽'"
              @click="listen(c.time)"
            >
              ▶ {{ c.time }}</button
            ><strong>{{ c.title }}</strong>
          </div>
          <small>逐字稿節錄</small>
          <p class="quote" v-if="c.mark">
            {{ c.quote.split(c.mark)[0]
            }}<button class="inlineTerm" @click="show(c.keys[0])">
              {{ c.mark }}</button
            >{{ c.quote.slice(c.quote.indexOf(c.mark) + c.mark.length) }}
          </p>
          <p class="quote" v-else>{{ c.quote }}</p>
          <div class="chips">
            <button
              v-for="k in c.keys"
              :key="k"
              :class="cards[k].company ? 'company' : 'term'"
              @click="show(k)"
            >
              {{ k }}
            </button>
          </div>
          <button class="explain" @click="show(c)">
            這段話是什麼意思？ <span>＋</span>
          </button>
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
      <a
        v-if="name === '參考資料'"
        :href="episode.audio"
        target="_blank"
        rel="noopener"
        >SoundOn・本集完整音檔 ↗</a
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
        <small v-else>{{
          clip
            ? "AI 段落解說　" + clip.time
            : card?.company
              ? "公司字卡"
              : "名詞字卡"
        }}</small>
        <button aria-label="關閉字卡" @click="modal?.close()">✕</button>
      </div>
      <div class="body">
        <h2 tabindex="-1" id="cardheading">
          {{ clip?.title || card?.title }} {{ card?.ticker }}
        </h2>
        <template v-if="clip">
          <p>{{ clip.meaning }}</p>
          <h3>可能的影響</h3>
          <ol>
            <li v-for="s in clip.flow" :key="s">{{ s }}</li>
          </ol>
          <div
            v-if="clip.detail"
            v-html="episode.details[clip.detail - 1]"
          ></div>
          <h3>可以觀察什麼？</h3>
          <p>{{ clip.question }}</p>
        </template>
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
            v-for="k in clip?.keys || card?.related"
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
