import { i18n } from '@/i18n';
import StorageManager from '@/utils/StorageManager'

// ============ 常量定义 ============
const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const CHINESE_NUMBERS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const KOREAN_NUMBERS = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];

// ============ 语言判断工具函数 ============
function isLanguage(language, prefix) {
  return language.startsWith(prefix);
}

function isCJK(language) {
  return isLanguage(language, 'zh') ||
         isLanguage(language, 'ja') ||
         isLanguage(language, 'ko');
}

// ============ 标题提取 ============
export function extractTitle(title, game_id = "") {
  let formattedTitle = title;

  // 对于 "wuthering" 游戏，只匹配方括号
  if (game_id === "wuthering") {
    const squareBracketMatch = /\[([^\]]+)\]/.exec(title);
    if (squareBracketMatch) {
      formattedTitle = squareBracketMatch[1];
    }
    formattedTitle = title;
  }

  // 匹配各种引号格式
  const patterns = [
    { regex: /[「\[]([^「\]」]+)[」\]]/ },           // 中文直角括号 [内容] 「内容」
    { regex: /"([^"]+)"/ },                          // 英文双引号 "内容"
    { regex: /«\s*([^»]+)\s*»/ },                     // 法文引号 «内容»
    { regex: /„([^"]+)"/ },                          // 德文引号 „内容"
  ];

  for (const { regex } of patterns) {
    const match = regex.exec(title);
    if (match) {
      formattedTitle = match[1].trim();
      break;
    }
  }

  // 统一替换全角直角括号
  return formattedTitle.replace(/『/g, '「').replace(/』/g, '」');
}

// ============ 祈愿名称获取 ============
export function getGachaName(activity) {
  try {
    const gameList = StorageManager.get("gameList") || [];
    const game = gameList.find((g) => g.game_id === activity.game_id);

    if (!game?.activities?.gacha?.name) return "";

    const language = StorageManager.get("userLanguage");
    return game.activities.gacha.name[language] || "";
  } catch (error) {
    console.error("Failed to get gacha name:", error);
    return "";
  }
}

// ============ 版本号格式化 ============
function formatGameVersion(version) {
  return i18n.global.t(`app.version_with_number`, { version });
}

// ============ 数字版本号格式化 ============
function formatNumericVersion(gameName, versionNumber, language) {
  // 检查是否为原神6.x版本活动
  const isGenshin6x = versionNumber.startsWith('6.');

  if (isGenshin6x) {
    return formatGenshin6xVersion(gameName, versionNumber, language);
  }

  // 普通数字版本号
  return isCJK(language)
    ? `${gameName} ${formatGameVersion(versionNumber)}`
    : `${gameName} - ${formatGameVersion(versionNumber)}`;
}

// ============ 原神6.x版本特殊格式化 ============
function formatGenshin6xVersion(gameName, versionNumber, language) {
  const minorVersion = parseInt(versionNumber.split('.')[1], 10);
  const romanNumeral = ROMAN_NUMERALS[minorVersion] || minorVersion.toString();

  // 中文
  if (isLanguage(language, 'zh')) {
    const chineseNumber = CHINESE_NUMBERS[minorVersion] || minorVersion.toString();
    return `${gameName}「月之${chineseNumber}」版本`;
  }

  // 英文/法文
  if (isLanguage(language, 'en') || isLanguage(language, 'fr')) {
    return `${gameName} - Version Luna ${romanNumeral}`;
  }

  // 日文
  if (isLanguage(language, 'ja')) {
    return `${gameName}「Luna ${romanNumeral}」`;
  }

  // 韩文
  if (isLanguage(language, 'ko')) {
    const koreanNumber = KOREAN_NUMBERS[minorVersion] || minorVersion.toString();
    return `${gameName}「${koreanNumber} 번째 달」버전`;
  }

  // 默认
  return `${gameName} - Version Luna ${romanNumeral}`;
}

// ============ 文字版本名称格式化 ============
function formatNamedVersion(gameName, versionName, language) {
  // 中文
  if (isLanguage(language, 'zh')) {
    return `${gameName}「${versionName}」版本`;
  }

  // 英文/法文
  if (isLanguage(language, 'en') || isLanguage(language, 'fr')) {
    return `${gameName} - Version ${versionName}`;
  }

  // 日文
  if (isLanguage(language, 'ja')) {
    return `${gameName}「${versionName}」`;
  }

  // 韩文
  if (isLanguage(language, 'ko')) {
    return `${gameName}「${versionName}」버전`;
  }

  // 默认
  return `${gameName} - Version ${versionName}`;
}

// ============ 版本活动格式化（主入口） ============
export function formatVersionActivity(activity) {
  try {
    const gameName = i18n.global.t(`app.games.${activity.game_id}.title`);
    const language = StorageManager.get("userLanguage");

    // 尝试匹配数字版本号 (如 6.0, 5.3)
    const versionMatch = activity.title.match(/(\d+\.\d+)/);

    if (versionMatch) {
      // 数字版本号格式
      const versionNumber = versionMatch[0];

      // 原神6.x版本特殊处理
      if (activity.game_id === "genshin" && versionNumber.startsWith('6.')) {
        return formatGenshin6xVersion(gameName, versionNumber, language);
      }

      // 普通数字版本号
      return isCJK(language)
        ? `${gameName} ${formatGameVersion(versionNumber)}`
        : `${gameName} - ${formatGameVersion(versionNumber)}`;
    }

    // 非数字版本号格式，提取版本名称
    const versionName = extractTitle(activity.title, activity.game_id);
    return formatNamedVersion(gameName, versionName, language);

  } catch (e) {
    return activity.title;
  }
}

// ============ 主格式化函数 ============
export function formatActivityTitle(activity) {
  const language = StorageManager.get("userLanguage");

  // 版本类型活动
  if (activity.type === "version") {
    return formatVersionActivity(activity);
  }

  // 事件类型活动
  if (activity.type === "event") {
    // 英文/法文/西班牙文特殊处理
    if (isLanguage(language, 'en') || isLanguage(language, 'fr') || isLanguage(language, 'es')) {
      if (activity.game_id === "genshin" && activity.title.includes(":") && !activity.title.includes('"')) {
        return activity.title.split(":")[0];
      }
    }
    return extractTitle(activity.title, activity.game_id);
  }

  // 祈愿类型活动
  if (activity.type === "gacha") {
    const isZhHans = language === "zh-Hans";
    const isJaWuthering = language === "ja" && activity.game_id === "wuthering";

    if (!isZhHans && !isJaWuthering) {
      return `${getGachaName(activity)} - ${extractTitle(activity.title, activity.game_id)}`;
    }
  }

  return activity.title;
}
