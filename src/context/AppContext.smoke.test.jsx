import React from 'react';
import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import * as Ctx from './AppContext.jsx';

describe('restored AppContext', () => {
  it('resolves all imports and mounts its provider', async () => {
    expect(Ctx.AppProvider).toBeTypeOf('function');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const el = document.createElement('div');
    const root = createRoot(el);
    await act(async () => { root.render(<Ctx.AppProvider><span id="ok">mounted</span></Ctx.AppProvider>); });
    expect(el.textContent).toContain('mounted');
    await act(async () => { root.unmount(); });
  });
});
