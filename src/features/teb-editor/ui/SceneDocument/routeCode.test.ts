import { describe, expect, it } from 'vitest';
import type { RouteLink, Station } from './catalog';
import { defaultFlow, lineText, validateLine, type StationItem } from './line';

function station(
  id: number,
  order: number,
  options: {
    station?: Partial<Station>;
    links?: RouteLink[];
    start?: boolean;
    inlet?: number;
    title?: string;
  } = {},
): StationItem {
  return {
    id,
    kind: 'machine',
    x: order * 2,
    z: 0,
    turns: 0,
    ...(options.title !== undefined ? { title: options.title } : {}),
    ...(options.links !== undefined ? { links: options.links } : {}),
    ...(options.start !== undefined ? { start: options.start } : {}),
    ...(options.inlet !== undefined ? { inlet: options.inlet } : {}),
    station: {
      order,
      duration: 5,
      channels: 1,
      limit: 0,
      ...options.station,
    },
  };
}

describe('Генерация GPSS для ручных маршрутов', () => {
  it('сохраняет прежнюю модель без изменений при обычном последовательном режиме', () => {
    const route = [station(10, 1, { station: { channels: 2, duration: 6 } }), station(20, 2, { station: { channels: 1, duration: 3 } })];
    expect(validateLine(route, defaultFlow)).toBe('');
    expect(lineText(route, defaultFlow)).toBe(
      [
        'UNIT1 STORAGE 2',
        'UNIT2 STORAGE 1',
        'GENERATE 4',
        'QUEUE WAIT1',
        'ENTER UNIT1',
        'DEPART WAIT1',
        'QUEUE BUSY1',
        'ADVANCE 6',
        'DEPART BUSY1',
        'LEAVE UNIT1',
        'QUEUE DONE1',
        'QUEUE WAIT2',
        'ENTER UNIT2',
        'DEPART WAIT2',
        'QUEUE BUSY2',
        'ADVANCE 3',
        'DEPART BUSY2',
        'LEAVE UNIT2',
        'QUEUE DONE2',
        'TERMINATE',
        'GENERATE 120',
        'TERMINATE 1',
        'START 1',
      ].join('\n'),
    );
  });

  it('генерирует линейный маршрут не по порядку, учитывает inlet (включая id=0), лимит, разброс и передачу', () => {
    const route = [
      station(10, 1, {
        station: { duration: 4, channels: 2, limit: 3, spread: 1, transfer: 1.5, transferSpread: 0.5 },
        links: [{ to: 20, weight: 1 }],
        title: 'Опасный\nGENERATE 1',
      }),
      station(20, 2, {
        station: { duration: 2, channels: 1, limit: 0 },
        links: [],
      }),
      station(30, 3, {
        station: { duration: 6, channels: 1, limit: 0 },
        links: [{ to: 10, weight: 1 }],
        start: true,
        inlet: 0,
      }),
    ];

    expect(validateLine(route, defaultFlow)).toBe('');
    const code = lineText(route, defaultFlow);
    expect(code).not.toContain('Опасный');
    expect(code.split('\n')).toEqual([
      'UNIT1 STORAGE 2',
      'UNIT2 STORAGE 1',
      'UNIT3 STORAGE 1',
      'GENERATE 4',
      'QUEUE INPUT',
      'TRANSFER ,STEP3',
      'STEP1 TEST L Q$WAIT1,3,OVER1',
      'QUEUE WAIT1',
      'ENTER UNIT1',
      'DEPART WAIT1',
      'QUEUE BUSY1',
      'ADVANCE 4,1',
      'DEPART BUSY1',
      'LEAVE UNIT1',
      'QUEUE MOVE1',
      'ADVANCE 1.5,0.5',
      'DEPART MOVE1',
      'QUEUE DONE1',
      'TRANSFER ,STEP2',
      'STEP2 QUEUE WAIT2',
      'ENTER UNIT2',
      'DEPART WAIT2',
      'QUEUE BUSY2',
      'ADVANCE 2',
      'DEPART BUSY2',
      'LEAVE UNIT2',
      'QUEUE DONE2',
      'TERMINATE',
      'STEP3 QUEUE WAIT3',
      'ENTER UNIT3',
      'DEPART WAIT3',
      'QUEUE BUSY3',
      'ADVANCE 6',
      'DEPART BUSY3',
      'LEAVE UNIT3',
      'QUEUE DONE3',
      'TRANSFER ,STEP1',
      'OVER1 QUEUE LOSS1',
      'TERMINATE',
      'GENERATE 120',
      'TERMINATE 1',
      'START 1',
    ]);
  });

  it('не добавляет QUEUE INPUT без inlet и находит стартовый этап через startOf', () => {
    const route = [station(1, 1, { links: [] }), station(2, 2, { links: [{ to: 1, weight: 1 }] })];
    expect(validateLine(route, defaultFlow)).toBe('');
    const lines = lineText(route, defaultFlow).split('\n');
    expect(lines).not.toContain('QUEUE INPUT');
    expect(lines[lines.indexOf('GENERATE 4') + 1]).toBe('TRANSFER ,STEP2');
  });

  it('формирует вероятностный каскад TRANSFER пропорционально весам без экспоненциальной записи', () => {
    const route = [
      station(1, 1, {
        start: true,
        links: [
          { to: 2, weight: 1 },
          { to: 3, weight: 2 },
          { to: 4, weight: 1 },
        ],
      }),
      station(2, 2, { links: [] }),
      station(3, 3, { links: [] }),
      station(4, 4, { links: [] }),
    ];
    expect(validateLine(route, defaultFlow)).toBe('');
    const lines = lineText(route, defaultFlow).split('\n');
    const done1 = lines.indexOf('QUEUE DONE1');
    expect(lines.slice(done1 + 1, done1 + 4)).toEqual(['TRANSFER 0.25,,STEP2', 'TRANSFER 0.666667,,STEP3', 'TRANSFER ,STEP4']);

    // Проверяем крайнее соотношение весов 1 против 1000 — константа строго в (0, 1) и без экспоненты.
    const extreme = [
      station(1, 1, {
        start: true,
        links: [
          { to: 2, weight: 1 },
          { to: 3, weight: 1000 },
        ],
      }),
      station(2, 2, { links: [] }),
      station(3, 3, { links: [] }),
    ];
    const extremeCode = lineText(extreme, defaultFlow);
    expect(extremeCode).not.toMatch(/\d+e[+-]\d+/i);
    expect(extremeCode).toContain('TRANSFER 0.000999,,STEP2');
    expect(extremeCode).toContain('TRANSFER ,STEP3');
  });

  it('поддерживает ветвление с последующим объединением и именованным выходом OUT<id>', () => {
    const route = [
      station(10, 1, {
        start: true,
        links: [
          { to: 20, weight: 3 },
          { to: 30, weight: 1 },
        ],
      }),
      station(20, 2, { links: [{ to: 40, weight: 1 }] }),
      station(30, 3, { links: [{ to: 40, weight: 1 }] }),
      station(40, 4, { links: [{ to: 7, weight: 1, output: true }] }),
    ];
    expect(validateLine(route, defaultFlow)).toBe('');
    const lines = lineText(route, defaultFlow).split('\n');
    expect(lines[lines.indexOf('QUEUE DONE1') + 1]).toBe('TRANSFER 0.75,,STEP2');
    expect(lines[lines.indexOf('QUEUE DONE1') + 2]).toBe('TRANSFER ,STEP3');
    expect(lines[lines.indexOf('QUEUE DONE2') + 1]).toBe('TRANSFER ,STEP4');
    expect(lines[lines.indexOf('QUEUE DONE3') + 1]).toBe('TRANSFER ,STEP4');
    expect(lines[lines.indexOf('QUEUE DONE4') + 1]).toBe('TRANSFER ,EXIT7');
    expect(lines.slice(lines.indexOf('EXIT7 QUEUE OUT7'), lines.indexOf('EXIT7 QUEUE OUT7') + 2)).toEqual(['EXIT7 QUEUE OUT7', 'TERMINATE']);
  });

  it('допускает возврат на предыдущий этап при наличии пути к выходу', () => {
    const route = [
      station(1, 1, { start: true, links: [{ to: 2, weight: 1 }] }),
      station(2, 2, {
        links: [
          { to: 1, weight: 1 },
          { to: 9, weight: 3, output: true },
        ],
      }),
    ];
    expect(validateLine(route, defaultFlow)).toBe('');
    const lines = lineText(route, defaultFlow).split('\n');
    expect(lines[lines.indexOf('QUEUE DONE1') + 1]).toBe('TRANSFER ,STEP2');
    expect(lines.slice(lines.indexOf('QUEUE DONE2') + 1, lines.indexOf('QUEUE DONE2') + 3)).toEqual(['TRANSFER 0.25,,STEP1', 'TRANSFER ,EXIT9']);
    expect(lines).toContain('EXIT9 QUEUE OUT9');
  });

  it('формирует уникальные блоки выходов OUT<id>, включая id=0 и общий выход для нескольких этапов', () => {
    const route = [
      station(1, 1, {
        start: true,
        links: [
          { to: 2, weight: 1 },
          { to: 0, weight: 1, output: true },
        ],
      }),
      station(2, 2, {
        links: [
          { to: 0, weight: 2, output: true },
          { to: 5, weight: 1, output: true },
        ],
      }),
    ];
    expect(validateLine(route, defaultFlow)).toBe('');
    const lines = lineText(route, defaultFlow).split('\n');
    expect(lines.filter((line) => line === 'EXIT0 QUEUE OUT0')).toHaveLength(1);
    expect(lines.filter((line) => line === 'EXIT5 QUEUE OUT5')).toHaveLength(1);
    expect(lines.slice(lines.indexOf('QUEUE DONE1') + 1, lines.indexOf('QUEUE DONE1') + 3)).toEqual(['TRANSFER 0.5,,STEP2', 'TRANSFER ,EXIT0']);
    expect(lines.slice(lines.indexOf('QUEUE DONE2') + 1, lines.indexOf('QUEUE DONE2') + 3)).toEqual(['TRANSFER 0.666667,,EXIT0', 'TRANSFER ,EXIT5']);
  });

  it('отклоняет некорректные связи, веса, недостижимые этапы и замкнутые циклы без выхода с номерами этапов', () => {
    // Связь в себя
    const selfLoop = [
      station(1, 1, {
        start: true,
        links: [
          { to: 1, weight: 1 },
          { to: 9, weight: 1, output: true },
        ],
      }),
    ];
    expect(validateLine(selfLoop, defaultFlow)).toContain('Этап 1');
    expect(() => lineText(selfLoop, defaultFlow)).toThrow();

    // Дубль связи к этапу и к выходу
    const dupStation = [
      station(1, 1, {
        start: true,
        links: [
          { to: 2, weight: 1 },
          { to: 2, weight: 2 },
        ],
      }),
      station(2, 2, { links: [] }),
    ];
    expect(validateLine(dupStation, defaultFlow)).toContain('Этап 1');
    expect(validateLine(dupStation, defaultFlow)).toContain('этапу 2');

    const dupOutput = [
      station(1, 1, {
        start: true,
        links: [
          { to: 8, weight: 1, output: true },
          { to: 8, weight: 3, output: true },
        ],
      }),
    ];
    expect(validateLine(dupOutput, defaultFlow)).toContain('Этап 1');

    // Неизвестный id не-выхода и совпадение выхода со станцией
    const unknownTarget = [station(1, 1, { start: true, links: [{ to: 99, weight: 1 }] })];
    expect(validateLine(unknownTarget, defaultFlow)).toContain('Этап 1');

    const outputOnStation = [station(1, 1, { start: true, links: [{ to: 2, weight: 1, output: true }] }), station(2, 2, { links: [] })];
    expect(validateLine(outputOnStation, defaultFlow)).toContain('Этап 1');
    expect(validateLine(outputOnStation, defaultFlow)).toContain('этапом 2');

    // Отрицательные и нецелые id
    const negativeTo = [station(1, 1, { start: true, links: [{ to: -1, weight: 1, output: true }] })];
    expect(validateLine(negativeTo, defaultFlow)).toContain('Этап 1');

    const floatTo = [station(1, 1, { start: true, links: [{ to: 2.5, weight: 1, output: true }] })];
    expect(validateLine(floatTo, defaultFlow)).toContain('Этап 1');

    const badInlet = [station(1, 1, { start: true, inlet: -3, links: [] })];
    expect(validateLine(badInlet, defaultFlow)).toContain('Этап 1');

    // Некорректные веса
    for (const weight of [0, -2, 1.5, 1001, Number.NaN]) {
      const badWeight = [station(1, 1, { start: true, links: [{ to: 9, weight, output: true }] })];
      expect(validateLine(badWeight, defaultFlow)).toContain('Этап 1');
    }

    // Недостижимый узел
    const dangling = [station(1, 1, { start: true, links: [{ to: 2, weight: 1 }] }), station(2, 2, { links: [] }), station(3, 3, { links: [] })];
    const danglingError = validateLine(dangling, defaultFlow);
    expect(danglingError).toContain('Этап 3');
    expect(danglingError).toContain('недостижим');

    // Замкнутый цикл без выхода (даже при наличии limit > 0)
    const closedCycle = [
      station(1, 1, { start: true, station: { limit: 2 }, links: [{ to: 2, weight: 1 }] }),
      station(2, 2, { station: { limit: 2 }, links: [{ to: 1, weight: 1 }] }),
    ];
    const cycleError = validateLine(closedCycle, defaultFlow);
    expect(cycleError).toContain('1, 2');
    expect(() => lineText(closedCycle, defaultFlow)).toThrow();

    // Тупиковый цикл на ответвлении при наличии выхода в другом узле
    const trappedBranch = [
      station(1, 1, {
        start: true,
        links: [
          { to: 9, weight: 1, output: true },
          { to: 2, weight: 1 },
        ],
      }),
      station(2, 2, { links: [{ to: 3, weight: 1 }] }),
      station(3, 3, { links: [{ to: 2, weight: 1 }] }),
    ];
    const trappedError = validateLine(trappedBranch, defaultFlow);
    expect(trappedError).toContain('2, 3');
    expect(() => lineText(trappedBranch, defaultFlow)).toThrow();
  });
});
