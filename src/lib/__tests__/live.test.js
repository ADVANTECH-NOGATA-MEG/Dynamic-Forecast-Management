import { describe, it, expect } from 'vitest';
import { parseSse } from '../live.js';

describe('parseSse', () => {
  it('parses complete events and keeps the partial tail', () => {
    const { events, rest } = parseSse('event: hello\ndata: {"a":1}\n\n: ping\n\nevent: change\ndata: {"path":"/api/x"}\n\nevent: chan');
    expect(events.map((e) => e.event)).toEqual(['hello', 'change']);
    expect(JSON.parse(events[1].data)).toEqual({ path: '/api/x' });
    expect(rest).toBe('event: chan');
  });
  it('ignores comment-only heartbeats', () => { expect(parseSse(': ping\n\n').events).toEqual([]); });
});
