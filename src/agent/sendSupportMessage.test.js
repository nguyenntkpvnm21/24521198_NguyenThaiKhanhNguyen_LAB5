import { describe, expect, it, vi } from 'vitest';
import { createSendSupportMessageTool } from './sendSupportMessage.js';

function setup({ user = { getIdToken: vi.fn(async () => 'tok') }, approve = true } = {}) {
  const postMessage = vi.fn(async () => ({ _id: 'm1' }));
  const requestConsent = vi.fn(async () => approve);
  const getSession = vi.fn(() => ({ user, roomId: 'evidence-discussion' }));
  const tool = createSendSupportMessageTool({ getSession, requestConsent, postMessage });
  return { tool, postMessage, requestConsent, getSession, user };
}

describe('sendSupportMessage tool', () => {
  it('is marked as consequential and not read-only', () => {
    const { tool } = setup();
    expect(tool.name).toBe('sendSupportMessage');
    expect(tool.annotations.readOnlyHint).toBe(false);
    expect(tool.annotations.consequentialHint).toBe(true);
    expect(tool.inputSchema.required).toEqual(['text']);
    expect(tool.inputSchema.properties.text.maxLength).toBe(500);
  });

  it('asks for consent with the trimmed text, then posts with the token', async () => {
    const { tool, postMessage, requestConsent } = setup();
    const result = await tool.execute({ text: '  Please review clip 3  ' });
    expect(requestConsent).toHaveBeenCalledWith('Please review clip 3', {
      roomId: 'evidence-discussion', roomName: 'Community Appeal Hub',
    });
    expect(postMessage).toHaveBeenCalledWith('evidence-discussion', 'Please review clip 3', 'tok', expect.any(AbortSignal));
    expect(result).toEqual({ status: 'sent' });
  });

  it('does not call the API or fetch a token when the user cancels', async () => {
    const { tool, postMessage, user } = setup({ approve: false });
    const result = await tool.execute({ text: 'hello' });
    expect(result).toEqual({ status: 'cancelled' });
    expect(postMessage).not.toHaveBeenCalled();
    expect(user.getIdToken).not.toHaveBeenCalled();
  });

  it('returns an error without asking for consent when nobody is signed in', async () => {
    const { tool, postMessage, requestConsent } = setup({ user: null });
    const result = await tool.execute({ text: 'hello' });
    expect(result.status).toBe('error');
    expect(requestConsent).not.toHaveBeenCalled();
    expect(postMessage).not.toHaveBeenCalled();
  });

  it('returns an error when the user signs out while the dialog is open', async () => {
    const { tool, postMessage, getSession } = setup();
    getSession
      .mockReturnValueOnce({ user: { getIdToken: async () => 'tok' }, roomId: 'evidence-discussion' })
      .mockReturnValueOnce({ user: null, roomId: 'evidence-discussion' });
    const result = await tool.execute({ text: 'hello' });
    expect(result.status).toBe('error');
    expect(postMessage).not.toHaveBeenCalled();
  });

  it('rejects invalid text before anything else happens', async () => {
    const { tool, requestConsent } = setup();
    await expect(tool.execute({})).rejects.toThrow(/text must be/);
    await expect(tool.execute({ text: 42 })).rejects.toThrow(/text must be/);
    await expect(tool.execute({ text: '   ' })).rejects.toThrow(/text must be/);
    await expect(tool.execute({ text: 'x'.repeat(501) })).rejects.toThrow(/text must be/);
    expect(requestConsent).not.toHaveBeenCalled();
  });

  it('lets an API failure propagate', async () => {
    const { tool, postMessage } = setup();
    postMessage.mockRejectedValueOnce(new Error('Server said no'));
    await expect(tool.execute({ text: 'hello' })).rejects.toThrow('Server said no');
  });

  it('cancels rather than retargeting if the room changes during approval (HW3 replaces the HW2 behavior)', async () => {
    const user = { uid: 'A', getIdToken: async () => 'tok' };
    let session = { user, roomId: 'evidence-discussion' };
    const postMessage = vi.fn(async () => ({}));
    const tool = createSendSupportMessageTool({
      getSession: () => session,
      requestConsent: async () => { session = { user, roomId: 'hen-ho-nhung-khong-yeu' }; return true; },
      postMessage,
    });
    expect(await tool.execute({ text: 'hello' })).toEqual({ status: 'cancelled' });
    expect(postMessage).not.toHaveBeenCalled();
  });
});
