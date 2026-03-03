<template>
  <v-dialog v-model="dialog" max-width="400">
    <v-card>
      <v-card-title>
        <v-icon>mdi-television-play</v-icon>
        {{ $t("app.pages.timeline.launch_game") }} -
        {{ $t(`app.games.${gameId}.title`) }}
      </v-card-title>

      <v-card-text class="pt-1 pb-1">
        <!-- 使用折叠面板显示服务器选项 -->
        <v-expansion-panels v-model="expandedPanels" multiple>
          <!-- 中国服区域 -->
          <v-expansion-panel v-if="gameLinksData?.cn" value="china">
            <v-expansion-panel-title>
              <v-icon left class="mr-2">mdi-chess-rook</v-icon>
              {{ $t("app.pages.timeline.china_server") }}
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-btn
                v-if="gameLinksData.cn.pc"
                block
                variant="elevated"
                class="mb-2"
                color="blue"
                @click="launch('cn', 'pc')"
              >
                <v-icon start icon="mdi-laptop"></v-icon>
                {{ $t("app.pages.timeline.launch_pc") }}
              </v-btn>
              <v-btn
                v-if="gameLinksData.cn.mobile"
                block
                variant="elevated"
                class="mb-2"
                color="green"
                @click="launch('cn', 'mobile')"
              >
                <v-icon start icon="mdi-cellphone"></v-icon>
                {{ $t("app.pages.timeline.launch_mobile") }}
              </v-btn>
              <v-btn
                v-if="gameLinksData.cn.cloud_mobile"
                block
                variant="elevated"
                class="mb-2"
                color="purple"
                @click="launch('cn', 'cloud_mobile')"
              >
                <v-icon start icon="mdi-cloud"></v-icon>
                {{ $t("app.pages.timeline.launch_cloud_mobile") }}
              </v-btn>
              <v-btn
                v-if="gameLinksData.cn.cloud_url"
                block
                variant="elevated"
                color="indigo"
                @click="launch('cn', 'cloud_url')"
              >
                <v-icon start icon="mdi-web"></v-icon>
                {{ $t("app.pages.timeline.launch_cloud_web") }}
              </v-btn>
            </v-expansion-panel-text>
          </v-expansion-panel>

          <!-- 国际服区域 -->
          <v-expansion-panel v-if="gameLinksData?.global" value="global">
            <v-expansion-panel-title>
              <v-icon left class="mr-2">mdi-earth</v-icon>
              {{ $t("app.pages.timeline.global_server") }}
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-btn
                v-if="gameLinksData.global.pc"
                block
                variant="elevated"
                class="mb-2"
                color="blue"
                @click="launch('global', 'pc')"
              >
                <v-icon start icon="mdi-laptop"></v-icon>
                {{ $t("app.pages.timeline.launch_pc") }}
              </v-btn>
              <v-btn
                v-if="gameLinksData.global.mobile"
                block
                variant="elevated"
                class="mb-2"
                color="green"
                @click="launch('global', 'mobile')"
              >
                <v-icon start icon="mdi-cellphone"></v-icon>
                {{ $t("app.pages.timeline.launch_mobile") }}
              </v-btn>
              <v-btn
                v-if="gameLinksData.global.cloud_mobile"
                block
                variant="elevated"
                class="mb-2"
                color="purple"
                @click="launch('global', 'cloud_mobile')"
              >
                <v-icon start icon="mdi-cloud"></v-icon>
                {{ $t("app.pages.timeline.launch_cloud_mobile") }}
              </v-btn>
              <v-btn
                v-if="gameLinksData.global.cloud_url"
                block
                variant="elevated"
                color="indigo"
                @click="launch('global', 'cloud_url')"
              >
                <v-icon start icon="mdi-web"></v-icon>
                {{ $t("app.pages.timeline.launch_cloud_web") }}
              </v-btn>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="accent" @click="close">
          {{ $t("app.common.close") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
  
  <script setup>
import { ref, watch, computed } from "vue";
import { useI18n } from "vue-i18n";
import { getAllGameLinks, getGameLink } from "@/utils/gameStartLinks";

const { locale } = useI18n();

const props = defineProps({
  gameId: {
    type: String,
    required: true,
  },
  modelValue: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue"]);

const dialog = ref(props.modelValue);
const gameLinksData = ref(null);
const expandedPanels = ref([]);

// 根据语言设置默认展开的面板
const setDefaultExpandedPanels = () => {
  const panels = [];
  
  // 检查是否有中国服数据
  const hasChinaServer = gameLinksData.value?.cn;
  // 检查是否有国际服数据
  const hasGlobalServer = gameLinksData.value?.global;
  
  // 如果有中国服数据且当前语言是简体中文，或者没有国际服数据，则默认展开中国服
  if (hasChinaServer && (locale.value === 'zh-Hans' || !hasGlobalServer)) {
    panels.push('china');
  }
  
  // 如果有国际服数据且当前语言不是简体中文，或者没有中国服数据，则默认展开国际服
  if (hasGlobalServer && (locale.value !== 'zh-Hans' || !hasChinaServer)) {
    panels.push('global');
  }
  
  expandedPanels.value = panels;
};

watch(
  () => props.modelValue,
  (val) => {
    dialog.value = val;
    if (val) {
      gameLinksData.value = getAllGameLinks(props.gameId);
      // 设置默认展开的面板
      setDefaultExpandedPanels();
    }
  }
);

// 监听语言变化，更新默认展开的面板
watch(locale, () => {
  if (dialog.value) {
    setDefaultExpandedPanels();
  }
});

watch(dialog, (val) => {
  emit("update:modelValue", val);
});

const launch = (region, platform) => {
  const link = getGameLink(props.gameId, region, platform);
  if (link) {
    if (link.startsWith("http")) {
      window.open(link, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = link;
      const iframe = document.createElement("iframe");
      iframe.src = link;
      iframe.style.display = "none";
      document.body.appendChild(iframe);
      setTimeout(() => document.body.removeChild(iframe), 100);
    }
  }
};

const close = () => {
  dialog.value = false;
};
</script>