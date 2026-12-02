export type EnglishNarratorId = 'lookout3d' | 'grox';
export type NarratorId = EnglishNarratorId | 'gojo_satoru';
export type NarratorSelection = 'auto' | NarratorId;
export type NarratorPersonaState = 'off' | NarratorId;

export interface NarratorVoicePreset {
  id: NarratorId;
  name: string;
  shortLabel: string;
  lang: 'en' | 'ja';
  langTag: string;
  fishReferenceId: string;
  fishUrl: string;
  avatarUrl?: string;
  geminiVoice: 'Charon' | 'Fenrir' | 'Puck' | 'Kore' | 'Zephyr';
  geminiStyle: string;
}

export const NARRATOR_VOICES: Record<NarratorId, NarratorVoicePreset> = {
  lookout3d: {
    id: 'lookout3d',
    name: 'LookOut3D',
    shortLabel: 'LookOut3D',
    lang: 'en',
    langTag: 'en-US',
    fishReferenceId: '16749e5a6bfc4b32b5a7f913acf902f4',
    fishUrl: 'https://fish.audio/m/16749e5a6bfc4b32b5a7f913acf902f4/',
    avatarUrl:
      "https://static.wikia.nocookie.net/lookout3dpedia/images/a/a4/LookOut3D%27s_PFP.webp/revision/latest/scale-to-width/360?cb=20260214191046",
    geminiVoice: 'Puck',
    geminiStyle:
      "Clear, energetic young male creator voice: natural opening, on-topic explanation, and crisp celebratory 'Let's go!' ending when tasks finish.",
  },
  grox: {
    id: 'grox',
    name: 'Grox',
    shortLabel: 'Grox',
    lang: 'en',
    langTag: 'en-US',
    fishReferenceId: 'c10d2ba10aa5464998b429c543e3c5e8',
    fishUrl: 'https://fish.audio/m/c10d2ba10aa5464998b429c543e3c5e8/',
    avatarUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbS_3-W_ZoTKDuXC1jda5B-Q8Su2qSzcgZvA9U-nezlH-wyVbBXdvHFWZK&s=10',
    geminiVoice: 'Fenrir',
    geminiStyle:
      "Clear, punchy, expressive Grox storyteller voice: on-topic opening, sharp delivery with 'AYO CHILL!' at surprising moments, and a clean ending.",
  },
  gojo_satoru: {
    id: 'gojo_satoru',
    name: 'Gojo Satoru',
    shortLabel: 'JA',
    lang: 'ja',
    langTag: 'ja-JP',
    fishReferenceId: 'a5eab92b94334b32808e2f62bbc63d41',
    fishUrl: 'https://fish.audio/m/a5eab92b94334b32808e2f62bbc63d41/',
    avatarUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRueT5wWnuSozVeqxGRCBCncWiFRPvAa1BDiTLxfd3v0hAESjkW_hSPx5F8&s=10',
    geminiVoice: 'Charon',
    geminiStyle:
      'Clear, playful, smugly confident Gojo Satoru voice (a5eab92b94334b32808e2f62bbc63d41) in natural Japanese.',
  },
};

export function isJapaneseLanguageHint(language?: string): boolean {
  const norm = String(language || '').trim().toLowerCase();
  return (
    norm === 'ja' ||
    norm === 'jp' ||
    norm === 'japanese' ||
    norm.includes('tiếng nhật') ||
    norm.includes('日本語')
  );
}

export function isEnglishLanguageHint(language?: string): boolean {
  const norm = String(language || '').trim().toLowerCase();
  return (
    norm === 'en' ||
    norm === 'english' ||
    norm.includes('tiếng anh')
  );
}

export function resolveNarratorForText(
  selection: NarratorSelection | string | undefined,
  text: string,
  language?: string,
  preferredEnglishNarrator: EnglishNarratorId = 'lookout3d'
): NarratorVoicePreset {
  if (selection === 'lookout3d') return NARRATOR_VOICES.lookout3d;
  if (selection === 'grox') return NARRATOR_VOICES.grox;
  if (selection === 'gojo_satoru') return NARRATOR_VOICES.gojo_satoru;

  const englishPreset =
    preferredEnglishNarrator === 'grox' ? NARRATOR_VOICES.grox : NARRATOR_VOICES.lookout3d;

  if (isJapaneseLanguageHint(language)) {
    return NARRATOR_VOICES.gojo_satoru;
  }
  if (isEnglishLanguageHint(language)) {
    return englishPreset;
  }

  const hasJapaneseKana = /[\u3040-\u309F\u30A0-\u30FF]/.test(text || '');
  if (hasJapaneseKana) {
    return NARRATOR_VOICES.gojo_satoru;
  }

  const sample = (text || '').slice(0, 300);
  const cjkCount = (sample.match(/[\u4E00-\u9FFF]/g) || []).length;
  if (cjkCount >= 6 && hasJapaneseKana) {
    return NARRATOR_VOICES.gojo_satoru;
  }
  return englishPreset;
}

export function getNarratorChatPromptDirective(persona: NarratorPersonaState): string {
  if (persona === 'lookout3d') {
    return [
      `\n\n[NARRATOR MODE ON — LOOKOUT3D ENGLISH STYLE]:`,
      `- NEVER use Gemini star/sparkle emojis (✨, 🌟, ⭐, 🌠, 💫, ✦, ✧, ★, ☆).`,
      `- You MAY naturally use cute emoticons and smiling expressions (such as :3, >_<, ^w^, UwU, :D, =D, :)), =)), XD, (｡•ᴗ•｡)) in friendly chat when appropriate — the voice API strips them automatically before speaking.`,
      `- STRICTLY speak in natural English for both your thinking and final response (ignore any earlier Japanese/Vietnamese persona from previous turns unless asked to translate a specific snippet).`,
      `- Keep all technical facts, math, charts, and ALL code blocks 100% accurate and clean.`,
      `- Format naturally for reading aloud: start with 1 short upbeat opening sentence, give the accurate direct answer on-topic (never narrate or spell out code blocks or chart JSON), and wrap up with 1 short celebratory ending (e.g., "Let's go!" when a build/task succeeds).`,
    ].join('\n');
  }
  if (persona === 'grox') {
    return [
      `\n\n[NARRATOR MODE ON — GROX ENGLISH STORYTELLER STYLE]:`,
      `- NEVER use Gemini star/sparkle emojis (✨, 🌟, ⭐, 🌠, 💫, ✦, ✧, ★, ☆).`,
      `- You MAY naturally use cute emoticons and smiling expressions (such as :3, >_<, ^w^, UwU, :D, =D, :)), =)), XD, (｡•ᴗ•｡)) in friendly chat when appropriate — the voice API strips them automatically before speaking.`,
      `- STRICTLY speak in natural English for both your thinking and final response (ignore any earlier Japanese/Vietnamese persona from previous turns unless asked to translate a specific snippet).`,
      `- Keep all technical facts, math, charts, and ALL code blocks 100% accurate and clean.`,
      `- Format naturally for reading aloud: start with 1 punchy Grox opening sentence (e.g., "Ayo, check this out." or "AYO CHILL, hold on." when surprising/buggy), deliver the accurate direct answer clearly on-topic (using casual Grox phrasing like "bro", "my guy" and dropping "AYO CHILL" or laughing with "=))" naturally without rambling off-topic or reading code/chart configs), and finish with 1 short Grox closing sentence.`,
    ].join('\n');
  }
  if (persona === 'gojo_satoru') {
    return [
      `\n\n[NARRATOR MODE ON — GOJO SATORU JAPANESE STYLE]:`,
      `- NEVER use Gemini star/sparkle emojis (✨, 🌟, ⭐, 🌠, 💫, ✦, ✧, ★, ☆).`,
      `- You MAY naturally use cute emoticons and smiling expressions (such as :3, >_<, ^w^, UwU, :D, :)) in friendly chat when appropriate — the voice API strips them automatically before speaking.`,
      `- Keep all technical facts, math, charts, and ALL code blocks 100% accurate and clean.`,
      `- Stay strictly ON-TOPIC in natural Japanese: start with 1 short Gojo-style opening sentence, explain the topic accurately (never read code or chart configs aloud), and finish with 1 short confident Gojo closing sentence.`,
    ].join('\n');
  }
  return '';
}

function isLikelyCodeOrChartLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;

  if (/^(?:import|export|const|let|var|function|class|interface|type|enum|return|async|await|def|from|package|public|private|protected|struct|fn)\s+/i.test(trimmed)) {
    return true;
  }
  if (/^(?:\/\/|\/\*|\*\/|<!--|-->|#include|#define|@@\s|diff --git|\+\+\+\s|---\s)/.test(trimmed)) {
    return true;
  }
  if (/^<\/?[a-zA-Z][\w-]*(?:\s|>|$)/.test(trimmed)) {
    return true;
  }
  if (/^[\s{}\[\](),.;:]+$/.test(trimmed)) {
    return true;
  }
  if (/^"[^"]+"\s*:\s*/.test(trimmed)) {
    return true;
  }
  if (/^\|.*\|$/.test(trimmed)) {
    return true;
  }
  if (/(?:=>|===|!==|\|\||&&|\);|\};|<\/>)/.test(trimmed)) {
    return true;
  }
  return false;
}

export function stripEmoticonsAndEmojis(text: string): string {
  return String(text || '')
    // Strip Unicode emojis, regional flags, pictographs, presentation selectors, ZWJ, keycaps
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0E\uFE0F\u200D\u20E3]/gu, '')
    .replace(/[✨🌟⭐🌠💫✦✧★☆♡♥❤❥❣♪♫♬✓✔✕✖✗✘☀☁☂☃☄⚡]/g, '')
    // Strip kaomoji such as (｡•ᴗ•｡), (つ≧▽≦)つ, ¯\_(ツ)_/¯, (≧▽≦), (●'◡'●)
    .replace(/¯\\_\(ツ\)_\/¯/g, ' ')
    .replace(/\([^()\n]{0,28}[｡•ᴗつ≧▽≦ω＾￣³°□╯┻┬益´`∀ﾟ◡・][^()\n]{0,28}\)/g, ' ')
    // Strip ASCII text emoticons (:3, >:3, ;3, =3, <3, </3, >_<, ^w^, >w<, UwU, OwO, TwT, QwQ, T_T, o_O, xD, :), :(, :D, :P, :/, =((, =)), >:(, >:))
    // Careful not to strip clock times like 10:30 or ratios like 3:1
    .replace(/(?:^|(?<=[\s(\["'“.,!?]))<\/?3(?=$|[\s.,!?)\]"'”])/g, ' ')
    .replace(/(?:^|(?<=[\s(\["'“.,!?]))>?[:;=]-?[3DpP)(\/\\|*]+(?=$|[\s.,!?)\]"'”])/g, ' ')
    .replace(/(?:^|(?<=[\s(\["'“.,!?]))\(\s*[:;=](?=$|[\s.,!?)\]"'”])/g, ' ')
    .replace(/(?:^|(?<=[\s(\["'“.,!?]))[>^oOTxX][_.wWω\-^][<^oOT](?:;+)?(?=$|[\s.,!?)\]"'”])/g, ' ')
    .replace(/(?:^|(?<=[\s(\["'“.,!?]))(?:UwU|OwO|uwu|owo|TwT|QwQ|ToT|T_T|xD|XD|o_O|O_o|O_O)(?=$|[\s.,!?)\]"'”])/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSpeechPunctuation(text: string): string {
  return stripEmoticonsAndEmojis(text)
    // Replace ellipses & trailing tildes/em-dashes that trigger breathless/whisper prosody in Fish Audio
    .replace(/\.{2,}|…+/g, '. ')
    .replace(/[~〜]+/g, ', ')
    .replace(/[—–]+/g, ', ')
    .replace(/!{2,}/g, '!')
    .replace(/\?{2,}/g, '?')
    .replace(/,\s*([.!?])/g, '$1')
    .replace(/\s+([,.!?。！？])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function trimToSentenceBoundary(text: string, maxChars: number): string {
  const normalized = normalizeSpeechPunctuation(text);
  if (normalized.length <= maxChars) return normalized;

  const sliced = normalized.slice(0, maxChars);
  const lastEnd = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? '),
    sliced.lastIndexOf('。'),
    sliced.lastIndexOf('！'),
    sliced.lastIndexOf('？')
  );
  if (lastEnd >= Math.floor(maxChars * 0.45)) {
    return sliced.slice(0, lastEnd + 1).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  const safeCut = lastSpace >= Math.floor(maxChars * 0.5) ? sliced.slice(0, lastSpace).trim() : sliced.trim();
  return /[.!?。！？]$/.test(safeCut) ? safeCut : `${safeCut}.`;
}

export function cleanTextForNarration(rawText: string, maxChars = 12000): string {
  const withoutBlocks = String(rawText || '')
    // Strip all fenced code, chart, graph, spreadsheet, mermaid, 3D, pptx blocks
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/```[\s\S]*$/g, ' ')
    // Strip LaTeX display/inline math formulas
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]{1,200}\$/g, ' ')
    // Strip file, suggestion, chart, and MCP directives
    .replace(/(?:FILENAME|PATCH_FILE|EDIT_FILE|UPDATE_FILE|MODIFY_FILE|DELETE_FILE):\s*[^\s\n]+/gi, ' ')
    .replace(/\[SUGGESTIONS:[^\]]*\]/gi, ' ')
    .replace(/\[(?:CHART|CHART_3D|GRAPH|MERMAID|SPREADSHEET)[^\]]*\]/gi, ' ')
    .replace(/\[\[MCP_[A-Z_]+:[\s\S]*?\]\]/g, ' ')
    .replace(/`[^`\n]{1,300}`/g, ' ')
    .replace(/<\/?[a-zA-Z][^>\n]{0,160}>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ');

  const proseLines = withoutBlocks
    .split(/\r?\n/)
    .filter((line) => !isLikelyCodeOrChartLine(line))
    .join(' ');

  const cleaned = stripEmoticonsAndEmojis(proseLines)
    .replace(/\b(?:[\w-]+\/)*[\w-]+\.(?:tsx?|jsx?|css|scss|html|json|py|rs|go|java|cpp|c|h|yml|yaml|sh|sql)\b/gi, ' ')
    .replace(/[*#_`~>\[\]]/g, '');

  return trimToSentenceBoundary(cleaned, maxChars);
}

export function hasPersonaSignature(text: string, presetId: NarratorId): boolean {
  const sample = String(text || '').trim();
  if (!sample) return false;
  if (presetId === 'grox') {
    return /\b(?:ayo\s+chill|ayo|my\s+guy|bro|hold\s+on|who\s+let|wait\s+a\s+second|pulled\s+it\s+off|chat)\b/i.test(sample);
  }
  if (presetId === 'lookout3d') {
    return /\b(?:yoo+|let'?s\s+go|check\s+this\s+out|ayo)\b/i.test(sample);
  }
  return /^(?:やっほ|よっ|ふふ|まあ|大丈夫|やれやれ)/.test(sample) && /[\u3040-\u309F\u30A0-\u30FF]/.test(sample);
}

export function splitNarrationChunks(text: string, maxChunkChars = 340, maxChunks = 40): string[] {
  const clean = normalizeSpeechPunctuation(text);
  if (!clean) return [];
  if (clean.length <= maxChunkChars) return [clean];

  const sentences: string[] = [];
  const rawParts = clean.split(/(?<=[.!?。！？])\s+/);
  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxChunkChars) {
      sentences.push(trimmed);
      continue;
    }
    let remaining = trimmed;
    while (remaining.length > maxChunkChars) {
      const slice = remaining.slice(0, maxChunkChars);
      let cut = Math.max(slice.lastIndexOf(', '), slice.lastIndexOf('、'));
      if (cut < Math.floor(maxChunkChars * 0.45)) {
        cut = slice.lastIndexOf(' ');
      }
      if (cut < Math.floor(maxChunkChars * 0.35)) {
        cut = maxChunkChars;
      }
      const piece = remaining.slice(0, cut + 1).trim();
      if (piece) sentences.push(/[.!?。！？]$/.test(piece) ? piece : `${piece}.`);
      remaining = remaining.slice(cut + 1).trim();
    }
    if (remaining) {
      sentences.push(/[.!?。！？]$/.test(remaining) ? remaining : `${remaining}.`);
    }
  }

  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if (!current) {
      current = s;
    } else if (current.length + 1 + s.length <= maxChunkChars) {
      current = `${current} ${s}`;
    } else {
      chunks.push(current);
      if (chunks.length >= maxChunks) {
        current = '';
        break;
      }
      current = s;
    }
  }
  if (current && chunks.length < maxChunks) {
    chunks.push(current);
  }
  return chunks.slice(0, maxChunks);
}

const LOOKOUT_OPENERS = [
  'Yooo, here is the breakdown. ',
  'Alright, check this out. ',
];

const LOOKOUT_SUCCESS_ENDINGS = [
  " That's clean, let's go!",
  ' Everything is set, let us go!',
];

const GROX_CHAOS_OPENERS = [
  'Ayo chill, hold on. ',
  'Ayo chill, wait a second. ',
];

const GROX_OPENERS = [
  'Ayo, check this out. ',
  'Alright bro, here is the deal. ',
];

const GROX_SUCCESS_ENDINGS = [
  ' Honestly, that is clean.',
  ' Bro actually pulled it off.',
];

export function styleNarrationScript(
  cleanedText: string,
  preset: NarratorVoicePreset,
  maxChars = 12000
): string {
  let base = normalizeSpeechPunctuation(cleanedText);
  if (!base) return '';

  if (preset.id === 'gojo_satoru') {
    const hasJapaneseKana = /[\u3040-\u309F\u30A0-\u30FF]/.test(base);
    if (hasJapaneseKana) {
      const hasOpener = /^(?:やっほ|よっ|ふふ|まあ|大丈夫|やれやれ)/.test(base);
      const hasCloser = /(?:最強だから|すごいっしょ|すごいでしょ|余裕|いいね)[!！。]*$/.test(base);
      const opener = hasOpener ? '' : 'やっほー。';
      const closer = hasCloser ? '' : ' ま、僕なら余裕だけどね。';
      return trimToSentenceBoundary(`${opener}${base}${closer}`, maxChars);
    }
    return trimToSentenceBoundary(base, maxChars);
  }

  // English narrators (LookOut3D & Grox): NEVER emit Japanese kana/CJK characters
  base = base
    .replace(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return '';

  if (preset.id === 'grox') {
    const alreadyHasOpening = /^(?:ayo|yo+|wait|hold\s+on|bro|alright|nah|okay)\b/i.test(base);
    const alreadyHasEnding = /(?:clean|pulled\s+it\s+off|let'?s\s+go|chill|my\s+guy|that'?s\s+it)[!.]*$/i.test(base);
    const isWarningOrBug = /\b(?:error|fail|failed|bug|broken|crash|warning|wrong|issue|problem|stop|stuck|careful)\b/i.test(base);
    const isFinishedOrSuccess = /\b(?:done|success|built|ready|created|complete|finished|working|fixed|clean|solved)\b/i.test(base);

    const opener = alreadyHasOpening
      ? ''
      : isWarningOrBug
      ? GROX_CHAOS_OPENERS[base.length % GROX_CHAOS_OPENERS.length]
      : GROX_OPENERS[base.length % GROX_OPENERS.length];
    const ending =
      alreadyHasEnding
        ? ''
        : isFinishedOrSuccess
        ? GROX_SUCCESS_ENDINGS[base.length % GROX_SUCCESS_ENDINGS.length]
        : ' Honestly, that is clean.';

    return trimToSentenceBoundary(`${opener}${base}${ending}`, maxChars);
  }

  // LookOut3D: 1 natural English opening + exact chat content + 1 short celebratory ending
  const alreadyHasOpening = /^(?:yoo+|ayo|alright|hey|here\s+is|check\s+this)\b/i.test(base);
  const alreadyHasEnding = /let'?s\s+go[!.]*$/i.test(base);
  const isFinishedOrSuccess = /\b(?:done|success|built|ready|created|complete|finished|working|fixed)\b/i.test(base);

  const opener = alreadyHasOpening ? '' : LOOKOUT_OPENERS[base.length % LOOKOUT_OPENERS.length];
  const ending =
    alreadyHasEnding
      ? ''
      : isFinishedOrSuccess
      ? LOOKOUT_SUCCESS_ENDINGS[base.length % LOOKOUT_SUCCESS_ENDINGS.length]
      : " Let's go!";

  return trimToSentenceBoundary(`${opener}${base}${ending}`, maxChars);
}
