<script setup lang="ts">
import Reader from "./Reader.vue";
import { computed, ref, watchEffect } from "vue";
import { useRoute } from "vue-router";
import episodes from "./index.json";
const route = useRoute();
const months = [...new Set(episodes.map((e) => e.month))];
const month = computed(() => String(route.params.month || months[0]));
const list = computed(() => episodes.filter((e) => e.month === month.value));
const current = computed(() =>
  list.value.find((e) => String(e.episode) === route.params.id),
);
const menu = ref(false),
  toc = ref(false);
const size = ref(Number(localStorage.size) || 18),
  dark = ref(localStorage.theme === "dark");
watchEffect(() => {
  document.documentElement.style.fontSize = size.value + "px";
  document.documentElement.classList.toggle("night", dark.value);
  localStorage.size = String(size.value);
  localStorage.theme = dark.value ? "dark" : "light";
  document.title = (current.value?.title || month.value) + "｜股癌筆記";
});
function jump(i: number) {
  toc.value = false;
  requestAnimationFrame(() =>
    document.getElementById("section" + i)?.scrollIntoView(),
  );
}
function top() {
  window.scrollTo({ top: 0 });
}
</script>
<template>
  <header>
    <div class="flex items-center gap-2 mx-auto">
      <button
        class="mobile"
        aria-label="月份選單"
        :aria-expanded="menu"
        @click="menu = !menu"
      >
        ☰
      </button>
      <RouterLink
        to="/"
        class="brand flex items-center gap-2"
        @click="menu = false"
      >
        <svg viewBox="0 0 36 36" width="34" fill="none">
          <rect width="36" height="36" rx="10" fill="#126551" />
          <path
            stroke="#f0d38b"
            stroke-linecap="round"
            stroke-width="3"
            d="M8 16v5m5-10v14m5-18v22m5-16v10m5-8v4"
          /></svg
        >股癌筆記</RouterLink
      >
      <div class="ml-auto flex controls">
        <button
          v-for="(s, i) in [16, 18, 22]"
          :key="s"
          :aria-pressed="size === s"
          @click="size = s"
        >
          {{ "小中大"[i] }}
        </button>
      </div>
      <button aria-label="切換深色模式" class="theme" @click="dark = !dark">
        {{ dark ? "☀" : "☾" }}
      </button>
    </div>
  </header>
  <div class="layout mx-auto" @keydown.esc="menu = false">
    <button
      v-if="menu"
      class="shade mobile"
      aria-label="關閉選單"
      @click="menu = false"
    ></button>
    <nav :class="{ open: menu }">
      <small>月份索引</small>
      <RouterLink
        v-for="m in months"
        :key="m"
        :to="'/' + m"
        :class="{ selected: m === month }"
        @click="menu = false"
        >{{ m }} <span>›</span></RouterLink
      >
    </nav>
    <main v-if="current">
      <RouterLink class="back" :to="'/' + month"
        >← {{ month }} 集數列表</RouterLink
      >
      <h1>
        {{ current.title }}<small>{{ current.date }}</small>
      </h1>
      <p class="intro">{{ current.summary }}</p>
      <aside :class="{ expanded: toc }">
        <small>本集目錄</small
        ><button class="toggle" @click="toc = !toc">
          本集目錄 {{ toc ? "−" : "＋" }}
        </button>
        <button
          v-for="(item, i) in current.toc"
          :key="item"
          class="section"
          @click="jump(i)"
        >
          {{ String(i + 1).padStart(2, "0") }}　{{ item }}
        </button>
      </aside>
      <Reader :key="current.episode" :episode="current" />
      <button class="up" aria-label="返回頂端" @click="top">↑</button>
    </main>
    <main v-else-if="list.length && !route.params.id" class="archive">
      <small>節目索引　/　{{ list.length }} 集</small>
      <h1>{{ month.slice(0, 4) }} 年 {{ Number(month.slice(4)) }} 月</h1>
      <RouterLink
        v-for="e in list"
        :key="e.episode"
        :to="'/' + month + '/' + e.episode"
        class="card"
      >
        <div class="art">
          <svg
            preserveAspectRatio="xMidYMid slice"
            viewBox="0 0 200 160"
            aria-hidden="true"
          >
            <circle cx="100" cy="80" r="56" fill="#f3ce87" />
            <path
              v-for="i in 16"
              :key="i"
              :d="
                'M-5 ' +
                (62 + i * 6) +
                ' Q40 ' +
                (20 + i * 9) +
                ' 100 ' +
                (82 + i * 6) +
                ' T210 ' +
                (62 + i * 5)
              "
              fill="none"
              stroke="#c9e7d6"
              stroke-width="2"
            />
          </svg>
        </div>
        <div class="copy">
          <h2>{{ e.title }}<wbr />｜{{ e.date }}</h2>
          <p>{{ e.summary }}</p>
          <b>閱讀筆記　→</b>
        </div>
      </RouterLink>
      <footer>股癌筆記　／　非官方節目整理</footer>
    </main>
    <main v-else><RouterLink to="/">查無這集，返回首頁</RouterLink></main>
  </div>
</template>
