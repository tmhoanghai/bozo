import { describe, it, expect } from 'vitest';
import {
  NARRATOR_VOICES,
  resolveNarratorForText,
  cleanTextForNarration,
  splitNarrationChunks,
  styleNarrationScript,
  getNarratorChatPromptDirective,
} from '../src/lib/narratorVoices';

describe('narratorVoices', () => {
  it('registers correct Fish Audio reference IDs and avatars for Gojo, LookOut3D, and Grox', () => {
    expect(NARRATOR_VOICES.lookout3d.fishReferenceId).toBe('16749e5a6bfc4b32b5a7f913acf902f4');
    expect(NARRATOR_VOICES.grox.fishReferenceId).toBe('c10d2ba10aa5464998b429c543e3c5e8');
    expect(NARRATOR_VOICES.gojo_satoru.fishReferenceId).toBe('a5eab92b94334b32808e2f62bbc63d41');
    expect(NARRATOR_VOICES.gojo_satoru.avatarUrl).toContain('RueT5wWnuSozVeqxGRCBCncWiFRPvAa1BDiTLxfd3v0hAESjkW_hSPx5F8');
    expect(getNarratorChatPromptDirective('grox')).toContain('AYO CHILL');
  });

  it('resolves explicit narrator selection and preferred English narrator', () => {
    expect(resolveNarratorForText('lookout3d', 'こんにちは', 'ja').id).toBe('lookout3d');
    expect(resolveNarratorForText('grox', 'Hello world', 'en').id).toBe('grox');
    expect(resolveNarratorForText('gojo_satoru', 'Hello world', 'en').id).toBe('gojo_satoru');
    expect(resolveNarratorForText('auto', 'Hello world', 'en', 'grox').id).toBe('grox');
    expect(resolveNarratorForText('auto', 'In Japanese people say ありがとう.', 'English', 'grox').id).toBe('grox');
    expect(resolveNarratorForText('auto', 'こんにちは', 'ja', 'grox').id).toBe('gojo_satoru');
  });

  it('strips code blocks, chart blocks, inline code, math, :3/emoticons, star emojis, and breathless punctuation', () => {
    const raw =
      'Meeting at 10:30 is ready :3 >_< ^w^ UwU <3 (｡•ᴗ•｡) 🥺🔥✨... ```ts\nconst x = 1;\n``` ```chart\n{"type":"bar"}\n``` Done building =))~!';
    const cleaned = cleanTextForNarration(raw);
    expect(cleaned).toContain('10:30');
    expect(cleaned).not.toMatch(/(?<!\d):3(?!\d)/);
    expect(cleaned).not.toContain('>_<');
    expect(cleaned).not.toContain('<3');
    expect(cleaned).not.toContain('<');
    expect(cleaned).not.toContain('^w^');
    expect(cleaned).not.toContain('UwU');
    expect(cleaned).not.toContain('(｡•ᴗ•｡)');
    expect(cleaned).not.toContain('=))');
    expect(cleaned).not.toContain('🥺');
    expect(cleaned).not.toContain('🔥');
    expect(cleaned).not.toContain('const x');
    expect(cleaned).not.toContain('bar');
    expect(cleaned).not.toContain('✨');
    expect(cleaned).not.toContain('...');
    expect(cleaned).not.toContain('~');
    expect(cleaned).toContain('Meeting at 10:30 is ready');
    expect(cleaned).toContain('Done building');
  });

  it('keeps English narrators strictly English without Japanese leaks and adds 1 opening and 1 closing line', () => {
    const styledLookout = styleNarrationScript('The model is built and ready.', NARRATOR_VOICES.lookout3d);
    expect(styledLookout).toContain('The model is built and ready.');
    expect(styledLookout.toLowerCase()).toContain('go');

    const styledGroxChaos = styleNarrationScript(
      'There is a bug crashing the server. こんにちは',
      NARRATOR_VOICES.grox
    );
    expect(styledGroxChaos.toUpperCase()).toContain('AYO CHILL');
    expect(styledGroxChaos).not.toContain('こんにちは');

    const styledGroxPlain = styleNarrationScript(
      'Here is a summary of your notes.',
      NARRATOR_VOICES.grox
    );
    expect(styledGroxPlain).toContain('Here is a summary of your notes.');
    expect(styledGroxPlain).toContain('Honestly, that is clean.');
  });

  it('preserves full long chat content and splits into all required chunks for one continuous read', () => {
    const paragraphs = Array.from({ length: 10 }, (_, idx) =>
      `Point number ${idx + 1} explains an important detail accurately so nothing in the response is ever omitted or cut off.`
    ).join(' ');
    const styledFull = styleNarrationScript(paragraphs, NARRATOR_VOICES.grox);
    expect(styledFull).toContain('Point number 1');
    expect(styledFull).toContain('Point number 10');

    const allChunks = splitNarrationChunks(styledFull, 340, 40);
    expect(allChunks.length).toBeGreaterThanOrEqual(4);
    expect(allChunks.join(' ')).toContain('Point number 10');
    for (const chunk of allChunks) {
      expect(chunk.length).toBeLessThanOrEqual(340);
    }
  });
});
