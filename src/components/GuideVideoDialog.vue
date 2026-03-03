<template>
  <v-dialog v-model="dialogVisible" max-width="400px">
    <v-card>
      <v-card-title>{{ $t('app.pages.timeline.guide_video_title') }}</v-card-title>
      <v-card-text>
        <div class="mb-4">{{ $t('app.pages.timeline.guide_video_desc') }}</div>

        <!-- 默认显示的主要按钮 -->
        <div class="primary-button">
          <v-btn v-if="isChineseLocale" color="pink-lighten-2" block @click="openBilibili"
            prepend-icon="mdi-television-classic" class="mb-2">
            {{ $t('app.pages.timeline.bilibili') }}
          </v-btn>
          <v-btn v-else color="red" block @click="openYouTube" prepend-icon="mdi-youtube" class="mb-2">
            {{ $t('app.pages.timeline.youtube') }}
          </v-btn>
        </div>

        <!-- 折叠的次要按钮 -->
        <v-expansion-panels class="mt-2">
          <v-expansion-panel>
            <v-expansion-panel-title>{{ $t('app.pages.timeline.other_options') }}</v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-btn v-if="isChineseLocale" color="red" block @click="openYouTube" prepend-icon="mdi-youtube">
                {{ $t('app.pages.timeline.youtube') }}
              </v-btn>
              <v-btn v-else color="pink-lighten-2" block @click="openBilibili" prepend-icon="mdi-television-classic">
                {{ $t('app.pages.timeline.bilibili') }}
              </v-btn>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="accent" @click="closeDialog">{{ $t('app.common.close') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { i18n } from '@/i18n';
import { extractTitle } from "@/utils/activityTitleFormatter";

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  activityTitle: {
    type: String,
    required: true
  },
  gameId: {
    type: String,
    required: true
  }
});

// Emits
const emit = defineEmits(['update:modelValue']);

// Refs
const dialogVisible = ref(props.modelValue);

// Composables
const { locale } = useI18n();

// 计算属性 - 判断是否为中文语言环境
const isChineseLocale = computed(() => {
  const currentLocale = locale.value || i18n.global.locale.value;
  return currentLocale.startsWith('zh');
});

// 监听modelValue变化
watch(() => props.modelValue, (newVal) => {
  dialogVisible.value = newVal;
});

// 监听dialogVisible变化，通知父组件
watch(dialogVisible, (newVal) => {
  emit('update:modelValue', newVal);
});

// 生成搜索关键词
function generateSearchKeywords() {
  // 从语言文件中获取游戏名称
  const gameName = i18n.global.t(`app.games.${props.gameId}.title`) || props.gameId;
  return `${gameName} ${extractTitle(props.activityTitle, props.gameId)}`;
}

// 打开B站搜索
function openBilibili() {
  const keywords = encodeURIComponent(generateSearchKeywords());
  const url = `https://search.bilibili.com/all?keyword=${keywords}`;
  window.open(url, '_blank');
  closeDialog();
}

// 打开YouTube搜索
function openYouTube() {
  // 从语言文件中获取游戏名称
  const gameName = i18n.global.t(`app.games.${props.gameId}.title`) || props.gameId;

  const keywords = encodeURIComponent(`${gameName} ${extractTitle(props.activityTitle, props.gameId)}`);
  const url = `https://www.youtube.com/results?search_query=${keywords}`;
  window.open(url, '_blank');
  closeDialog();
}

// 关闭对话框
function closeDialog() {
  dialogVisible.value = false;
}
</script>

<style scoped>
.primary-button {
  margin-bottom: 8px;
}

v-expansion-panel {
  box-shadow: none;
}

.v-expansion-panel-title {
  padding: 8px 16px !important;
}

.v-expansion-panel-text {
  padding: 0 16px 8px !important;
}
</style>