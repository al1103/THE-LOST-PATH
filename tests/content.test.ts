import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CHAPTERS } from '../src/content/chapters';
import { getExitPosition } from '../src/contracts';

const titles = ['The City Without People', 'The Train Without a Destination', 'The House Beneath the Water', 'Floor Zero', 'The Park of Smiles', 'Experiment Twelve', 'The Temple Above', 'The Heart of the Machine', 'The Man in the Mirror', 'The First Apocalypse', 'The Creator of Twelve Worlds', 'The Final Door'];


describe('V2 canon and production dossier integration', () => {
  it('provides every chapter in progression order with its distinct contracted mechanic', () => {
    expect(CHAPTERS.map(chapter => chapter.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(CHAPTERS.map(chapter => chapter.title)).toEqual(titles);
    expect(new Set(CHAPTERS.map(chapter => chapter.theme)).size).toBe(12);
    expect(new Set(CHAPTERS.map(chapter => chapter.mechanic)).size).toBe(12);
    expect(new Set(CHAPTERS.map(chapter => chapter.title)).size).toBe(12);
  });

  it('keeps collected document identifiers globally unambiguous', () => {
    const ids = CHAPTERS.flatMap(chapter => chapter.documents.map(document => document.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (let id = 1; id <= 12; id++) {
    it(`chapter ${id} supplies playable anchors, readable evidence and three cinematics`, () => {
      const chapter = CHAPTERS.find(item => item.id === id)!;
      expect(chapter).toBeDefined();
      for (const field of ['roman', 'title', 'subtitle', 'emotion', 'objective', 'hint', 'secret', 'cliffhanger', 'color', 'fog'] as const) {
        expect(chapter[field].trim(), field).not.toBe('');
      }
      for (const lines of [chapter.intro, chapter.midpoint, chapter.outro]) {
        expect(lines.length).toBeGreaterThan(0);
        for (const line of lines) {
          expect(line.speaker.trim()).not.toBe('');
          expect(line.text.trim(), 'Dialogue may intentionally be as short as the canonical “No.”').not.toBe('');
          if (line.duration !== undefined) expect(line.duration).toBeGreaterThan(0);
        }
      }
      for (const document of chapter.documents) {
        expect(document.id.trim()).not.toBe('');
        expect(document.title.trim()).not.toBe('');
        expect(document.text.trim().length).toBeGreaterThan(40);
        expect(document.position).toHaveLength(3);
        expect(document.position!.every(Number.isFinite)).toBe(true);
      }
      expect(new Set(chapter.interactables.map(target => target.id)).size).toBe(chapter.interactables.length);
      expect(chapter.interactables.length).toBeGreaterThan(0);
      for (const target of chapter.interactables) {
        expect(target.id.trim()).not.toBe('');
        expect(target.label.trim()).not.toBe('');
        expect(target.kind.trim()).not.toBe('');
        expect(target.position).toHaveLength(3);
        expect(target.position.every(Number.isFinite)).toBe(true);
      }
      expect(chapter.interactables.find(target => target.kind === 'exit')?.position).toEqual(getExitPosition(id));
      for (const step of chapter.steps) {
        const target = chapter.interactables.find(target => target.id === step.id);
        expect(target, `Interactive object for ${step.id}`).toBeDefined();
        expect(target?.position).toEqual(step.position);
      }
      for (const shot of Object.values(chapter.cinematics).flat()) {
        expect(shot.id.trim()).not.toBe('');
        expect(Number.isFinite(shot.duration) && shot.duration > 0).toBe(true);
        for (const point of [shot.from, shot.to, shot.lookAt]) expect(point.length === 3 && point.every(Number.isFinite)).toBe(true);
      }
    });

    it(`chapter ${id} has substantial production sections A–H and cinematic/gameplay details`, () => {
      const dir = resolve('docs/chapters');
      const files = readdirSync(dir).filter(file => file.startsWith(`${String(id).padStart(2, '0')}-`) && file.endsWith('.md'));
      expect(files).toHaveLength(1);
      const text = readFileSync(resolve(dir, files[0]), 'utf8');
      const sections = [...text.matchAll(/^#{1,4}\s+([A-H])[.\s:—–-]+([^\n]*)/gm)];
      expect(sections.map(section => section[1])).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
      const body = (index: number) => text.slice(sections[index].index! + sections[index][0].length, sections[index + 1]?.index ?? text.length);
      for (let index = 0; index < 8; index++) expect(body(index).trim().length, `section ${sections[index][1]}`).toBeGreaterThan(120);
      for (const phase of ['Exploration', 'Puzzle', 'Discovery', 'Threat', 'Escape', 'Final reveal']) {
        expect(body(2).toLowerCase()).toContain(phase.toLowerCase());
      }
      expect(body(1).match(/(?:shot\s*0?[1-9]|\|\s*0?[1-9]\s*\|)/gi)?.length ?? 0).toBeGreaterThanOrEqual(4);
      for (const field of ['camera', 'environment', 'animation', 'lighting', 'sound', 'dialogue', 'duration']) expect(body(1).toLowerCase()).toContain(field);
      const tableRows = (section: string) => section.split('\n').filter(line => line.trim().startsWith('|') && !/^[\s|:\-]+$/.test(line))
        .slice(1).map(line => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim()));
      const shots = tableRows(body(1));
      expect(shots.length).toBeGreaterThanOrEqual(4);
      for (const shot of shots) {
        expect(shot).toHaveLength(9);
        expect(shot.every(Boolean)).toBe(true);
        expect(shot[8]).toMatch(/[1-9]/);
      }
      const events = tableRows(body(4));
      expect(events.length).toBeGreaterThanOrEqual(3);
      for (const event of events) { expect(event).toHaveLength(6); expect(event.every(Boolean)).toBe(true); }
      const chapter = CHAPTERS.find(chapter => chapter.id === id)!;
      for (const document of chapter.documents) expect(body(3)).toContain(document.text);
      for (const line of [...chapter.intro, ...chapter.midpoint, ...chapter.outro]) expect(body(5)).toContain(line.text);
      expect(text).not.toMatch(/TODO|TBD|lorem ipsum|thêm sau/i);
    });
  }
  it('authors optional city evidence and cinematic beats without imposing evidence count gates', () => {
    expect(CHAPTERS[0].documents.map(document => document.id)).toEqual(expect.arrayContaining(['c01-doc-1', 'c01-doc-2']));
    const events = [
      ['awake', 'phone', 'tower-corridor', 'roof-double'], ['train-power', 'passenger-turn', 'ghost-train', 'train-mask'],
      ['album-memory', 'house-collapse', 'child-accuse'], ['office-loop', 'empty-chair'], ['mascot-wave', 'park-theater'],
      ['pods-awaken', 'pods-open'], ['temple-bell'], ['machine-overload'], ['mirror-shatter'], ['apocalypse-wave'], ['first-reveal'], ['white-room'],
    ];
    for (let index = 0; index < events.length; index++) {
      const cuts = Object.values(CHAPTERS[index].cinematics).flat();
      expect(cuts.map(shot => shot.event), `Authored events for chapter ${index + 1}; runtime action checked separately`).toEqual(expect.arrayContaining(events[index]));
    }
  });
});

