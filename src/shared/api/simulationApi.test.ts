import { mockBackend } from '../../test/fixtures';
import type { SceneEvent } from '../types/simulation';
import { createSimulationApi, SCENE_PAGE_LIMIT } from './simulationApi';

function makeEvents(count: number, startIndex = 0, name = 'GENERATE'): SceneEvent[] {
  return Array.from({ length: count }, (_, idx) => {
    const seq = startIndex + idx + 1;
    return {
      Time: seq,
      Transaction: seq,
      Block: 1,
      Kind: 'block',
      Name: name,
      Delta: idx % 2 === 0 ? 1 : -1,
    };
  });
}

function parseQuery(url: string): { offset: number; limit: number } {
  const parsed = new URL(url, 'http://localhost');
  return {
    offset: Number(parsed.searchParams.get('offset')),
    limit: Number(parsed.searchParams.get('limit')),
  };
}

describe('createSimulationApi.sceneTrace', () => {
  it('fetches 5000-event pages and combines them into SceneTrace without leaking paging metadata', async () => {
    const allEvents = makeEvents(12_345);
    const backend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      const { offset, limit } = parseQuery(request.url);
      const slice = allEvents.slice(offset, offset + limit);
      return {
        status: 200,
        body: {
          Events: slice,
          Truncated: false,
          Offset: offset,
          Limit: limit,
          Total: allEvents.length,
          HasMore: offset + slice.length < allEvents.length,
          Revision: 1,
        },
      };
    });

    const api = createSimulationApi('');
    const trace = await api.sceneTrace('session-1');

    expect(backend.requests.map((request) => request.url)).toEqual([
      `/api/alina-gpss/studio/simulation/sessions/session-1/scene?offset=0&limit=${SCENE_PAGE_LIMIT}`,
      `/api/alina-gpss/studio/simulation/sessions/session-1/scene?offset=5000&limit=${SCENE_PAGE_LIMIT}`,
      `/api/alina-gpss/studio/simulation/sessions/session-1/scene?offset=10000&limit=${SCENE_PAGE_LIMIT}`,
    ]);
    expect(trace.Events).toEqual(allEvents);
    expect(trace.Truncated).toBe(false);
    expect(Object.keys(trace).sort()).toEqual(['Events', 'Truncated']);
  });

  it('supports old servers without pagination metadata in a single request', async () => {
    const legacyEvents = makeEvents(SCENE_PAGE_LIMIT);
    const backend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      return {
        status: 200,
        body: {
          Events: legacyEvents,
          Truncated: true,
        },
      };
    });

    const api = createSimulationApi('');
    const trace = await api.sceneTrace('legacy-session');

    expect(backend.requests).toHaveLength(1);
    expect(trace).toEqual({ Events: legacyEvents, Truncated: true });
  });

  it('propagates Truncated when overflow is reported on any page and handles smaller server limits', async () => {
    const allEvents = makeEvents(350);
    const serverLimit = 100;
    const backend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      const { offset } = parseQuery(request.url);
      const slice = allEvents.slice(offset, offset + serverLimit);
      return {
        status: 200,
        body: {
          Events: slice,
          Truncated: offset >= 200,
          Offset: offset,
          Limit: serverLimit,
          Total: allEvents.length,
          HasMore: offset + slice.length < allEvents.length,
          Revision: 4,
        },
      };
    });

    const api = createSimulationApi('');
    const trace = await api.sceneTrace('small-pages');

    expect(backend.requests).toHaveLength(4);
    expect(trace.Events).toEqual(allEvents);
    expect(trace.Truncated).toBe(true);
  });

  it('restarts cleanly from offset=0 without splicing when CLEAR replaces the log mid-pagination', async () => {
    const oldLog = makeEvents(7_000, 0, 'OLD_RUN');
    const newLog = makeEvents(6_200, 0, 'NEW_RUN');
    let revision = 1;
    let currentLog = oldLog;
    let calls = 0;

    const backend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      calls += 1;
      // Simulate CLEAR + new START right after the first page was served.
      if (calls === 2) {
        revision = 3;
        currentLog = newLog;
      }

      const { offset, limit } = parseQuery(request.url);
      const slice = currentLog.slice(offset, offset + limit);
      return {
        status: 200,
        body: {
          Events: slice,
          Truncated: false,
          Offset: offset,
          Limit: limit,
          Total: currentLog.length,
          HasMore: offset + slice.length < currentLog.length,
          Revision: revision,
        },
      };
    });

    const api = createSimulationApi('');
    const trace = await api.sceneTrace('cleared-session');

    expect(backend.requests.map((r) => parseQuery(r.url).offset)).toEqual([0, 5000, 0, 5000]);
    expect(trace.Events).toEqual(newLog);
    expect(trace.Events.every((ev) => ev.Name === 'NEW_RUN')).toBe(true);
    expect(trace.Truncated).toBe(false);
  });

  it('restarts cleanly when CLEAR leaves an empty log or RESET bumps revision mid-pagination', async () => {
    const initialLog = makeEvents(6_000, 0, 'BEFORE_CLEAR');
    let calls = 0;

    const backend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      calls += 1;
      const { offset, limit } = parseQuery(request.url);
      if (calls === 1) {
        return {
          status: 200,
          body: {
            Events: initialLog.slice(offset, offset + limit),
            Truncated: false,
            Offset: offset,
            Limit: limit,
            Total: initialLog.length,
            HasMore: true,
            Revision: 1,
          },
        };
      }

      // CLEAR occurred: empty log with higher Revision (even at offset=5000 where Events=[] and HasMore=false).
      return {
        status: 200,
        body: {
          Events: [],
          Truncated: false,
          Offset: offset,
          Limit: limit,
          Total: 0,
          HasMore: false,
          Revision: 3,
        },
      };
    });

    const api = createSimulationApi('');
    const trace = await api.sceneTrace('empty-after-clear');

    expect(backend.requests.map((r) => parseQuery(r.url).offset)).toEqual([0, 5000, 0]);
    expect(trace).toEqual({ Events: [], Truncated: false });

    // Also verify RESET (same events, bumped revision) restarts and returns a single consistent trace.
    let resetCalls = 0;
    const resetLog = makeEvents(6_000, 0, 'RESET_RUN');
    const resetBackend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      resetCalls += 1;
      const { offset, limit } = parseQuery(request.url);
      const rev = resetCalls === 1 ? 1 : 2;
      const slice = resetLog.slice(offset, offset + limit);
      return {
        status: 200,
        body: {
          Events: slice,
          Truncated: false,
          Offset: offset,
          Limit: limit,
          Total: resetLog.length,
          HasMore: offset + slice.length < resetLog.length,
          Revision: rev,
        },
      };
    });

    const resetTrace = await api.sceneTrace('reset-session');
    expect(resetBackend.requests.map((r) => parseQuery(r.url).offset)).toEqual([0, 5000, 0, 5000]);
    expect(resetTrace.Events).toEqual(resetLog);
  });

  it('protects against infinite loops on repeated revision changes, empty HasMore pages, ignored offset, and unbounded HasMore', async () => {
    const api = createSimulationApi('');

    // 1. Revision changes on every request -> bounded restarts then rejects.
    let rev = 0;
    const revBackend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      rev += 1;
      const { offset, limit } = parseQuery(request.url);
      return {
        status: 200,
        body: {
          Events: makeEvents(10, offset),
          Truncated: false,
          Offset: offset,
          Limit: limit,
          Total: 100,
          HasMore: true,
          Revision: rev,
        },
      };
    });
    await expect(api.sceneTrace('thrashing')).rejects.toThrow(/изменился/i);
    expect(revBackend.requests.length).toBeLessThanOrEqual(6);

    // 2. HasMore=true with empty Events -> rejects immediately.
    const emptyBackend = mockBackend((request) =>
      request.url.includes('/scene')
        ? { status: 200, body: { Events: [], Truncated: false, Offset: 0, Limit: 5000, Total: 10, HasMore: true, Revision: 1 } }
        : undefined,
    );
    await expect(api.sceneTrace('empty-has-more')).rejects.toThrow(/пустую страницу/i);
    expect(emptyBackend.requests).toHaveLength(1);

    // 3. Server ignores offset and always echoes Offset=0 -> rejects on second page.
    const ignoredOffsetBackend = mockBackend((request) =>
      request.url.includes('/scene')
        ? { status: 200, body: { Events: makeEvents(5), Truncated: false, Offset: 0, Limit: 5, Total: 100, HasMore: true, Revision: 1 } }
        : undefined,
    );
    await expect(api.sceneTrace('bad-offset')).rejects.toThrow(/Смещение/i);
    expect(ignoredOffsetBackend.requests).toHaveLength(2);

    // 4. Server always claims HasMore=true without ever terminating -> rejects at page cap.
    const endlessBackend = mockBackend((request) => {
      if (!request.url.includes('/scene')) {
        return undefined;
      }

      const { offset, limit } = parseQuery(request.url);
      return {
        status: 200,
        body: {
          Events: makeEvents(1, offset),
          Truncated: false,
          Offset: offset,
          Limit: limit,
          HasMore: true,
          Revision: 1,
        },
      };
    });
    await expect(api.sceneTrace('endless')).rejects.toThrow(/максимальное число страниц/i);
    expect(endlessBackend.requests).toHaveLength(100);
  });
});
