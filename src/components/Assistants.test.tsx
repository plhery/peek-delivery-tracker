import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ApiAssistantConnection, ApiAssistantsResponse } from '../generated/apiContract';
import { readAddByEmail } from '../lib/addByEmail';
import { readAssistants, revokeAssistant, setAssistantsNotify } from '../lib/assistants';
import { AccountMenu } from './AccountMenu';
import { AssistantsPage } from './Assistants';
import { offering } from '../test/offering';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));
vi.mock('../lib/addByEmail', () => ({ readAddByEmail: vi.fn(), openAddByEmail: vi.fn(), closeAddByEmail: vi.fn() }));
vi.mock('../lib/assistants', () => ({ readAssistants: vi.fn(), revokeAssistant: vi.fn(), setAssistantsNotify: vi.fn() }));
vi.mock('./NotificationControl', () => ({ NotificationControl: () => null }));

const apiAuth = { userId: 'user-a', getAccessToken: async () => 'session' };
const claude: ApiAssistantConnection = {
  id: '6c000000-0000-4000-a000-0000000000a1', kind: 'oauth', name: 'Claude', redirectHost: 'claude.example',
  scopes: ['parcels:read', 'parcels:write'], createdAt: '2026-11-03T10:00:00.000Z', lastUsedAt: null,
};
const script: ApiAssistantConnection = {
  id: '6c000000-0000-4000-a000-0000000000b1', kind: 'personal', name: 'Home script', redirectHost: null,
  scopes: ['parcels:read'], createdAt: '2026-11-03T10:00:00.000Z', lastUsedAt: null,
};
const offer = (connections: ApiAssistantConnection[], notifyAdded = true, mcpUrl = 'https://peektracker.com/mcp'): ApiAssistantsResponse => ({ connections, mcpUrl, notifyAdded });

afterEach(() => { vi.clearAllMocks(); });

describe('assistants in Settings', () => {
  it('shows the row at once where the site offers it, and takes it away when the server connects none', async () => {
    vi.mocked(readAddByEmail).mockResolvedValue(null);
    let answer: (value: ApiAssistantsResponse | null) => void = () => undefined;
    vi.mocked(readAssistants).mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    const user = userEvent.setup();
    render(<AccountMenu email="owner@example.test" apiAuth={apiAuth} />, { wrapper: offering });
    await user.click(screen.getByLabelText('Account options for owner@example.test'));
    await user.click(screen.getByRole('button', { name: /^Assistants$/ }));
    // The page's words show at once, and a placeholder holds the connections' place.
    expect(screen.getByRole('heading', { name: 'Assistants' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Assistants' })).toBeInTheDocument();
    answer(null);
    // The page gives way to the list, which shows no row.
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: /^Assistants/ })).not.toBeInTheDocument();
  });

  it('shows no row, and reads nothing, where the site does not offer it', async () => {
    vi.mocked(readAddByEmail).mockResolvedValue(null);
    const user = userEvent.setup();
    render(<AccountMenu email="owner@example.test" apiAuth={apiAuth} />);
    await user.click(screen.getByLabelText('Account options for owner@example.test'));
    expect(screen.queryByRole('button', { name: /^Assistants/ })).not.toBeInTheDocument();
    expect(readAssistants).not.toHaveBeenCalled();
  });

  it('lists the assistants connected, with the address to give one, and disconnects one', async () => {
    vi.mocked(readAddByEmail).mockResolvedValue(null);
    // A connection from before editing had a scope of its own, and one allowed everything.
    const chatgpt: ApiAssistantConnection = { ...claude, id: '6c000000-0000-4000-a000-0000000000a2', name: 'ChatGPT', redirectHost: 'chatgpt.example',
      scopes: ['parcels:read', 'parcels:write', 'parcels:edit'] };
    vi.mocked(readAssistants).mockResolvedValue(offer([claude, chatgpt, script]));
    vi.mocked(revokeAssistant).mockResolvedValue();
    const copy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const user = userEvent.setup();
    render(<AccountMenu email="owner@example.test" apiAuth={apiAuth} />, { wrapper: offering });
    await user.click(screen.getByLabelText('Account options for owner@example.test'));
    await user.click(await screen.findByRole('button', { name: /^Assistants$/ }));
    expect(screen.getByRole('heading', { name: 'Assistants' })).toBeInTheDocument();
    expect(screen.queryByText(/This feature is in beta/)).not.toBeInTheDocument();
    // The public page on connecting an assistant says the same and more, in a tab of its own.
    const how = screen.getByRole('link', { name: 'How it works' });
    expect(how).toHaveAttribute('href', '/assistants');
    expect(how).toHaveAttribute('target', '_blank');
    expect(screen.getByText('https://peektracker.com/mcp')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copy address' }));
    expect(copy).toHaveBeenCalledWith('https://peektracker.com/mcp');
    expect(screen.getByText('claude.example · Sees and adds parcels · not used yet')).toBeInTheDocument();
    expect(screen.getByText('chatgpt.example · Sees, adds, edits, archives and deletes parcels · not used yet')).toBeInTheDocument();
    // Personal tokens have no screen: none is listed, and none can be made.
    expect(screen.queryByText('Home script')).not.toBeInTheDocument();
    expect(screen.queryByText(/token|\/api\/parcels/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Claude' }));
    expect(revokeAssistant).toHaveBeenCalledWith(apiAuth, claude.id);
    await user.click(await screen.findByRole('button', { name: 'Remove ChatGPT' }));
    expect(revokeAssistant).toHaveBeenCalledWith(apiAuth, chatgpt.id);
    // The empty list says so in a plain line: Pip stays over the address only.
    expect((await screen.findByText('No assistant is connected yet.')).closest('.pip-empty')).toBeNull();
    expect(document.querySelectorAll('.small-pip')).toHaveLength(1);
    // With no assistant left, there is nothing to be notified of.
    expect(screen.queryByRole('switch', { name: 'Notify me when an assistant adds a parcel' })).not.toBeInTheDocument();
  });

  it('notifies the parcels the connected assistants add until switched off', async () => {
    vi.mocked(readAddByEmail).mockResolvedValue(null);
    vi.mocked(readAssistants).mockResolvedValue(offer([claude]));
    vi.mocked(setAssistantsNotify).mockResolvedValue(offer([claude], false));
    const user = userEvent.setup();
    render(<AccountMenu email="owner@example.test" apiAuth={apiAuth} />, { wrapper: offering });
    await user.click(screen.getByLabelText('Account options for owner@example.test'));
    await user.click(await screen.findByRole('button', { name: /^Assistants$/ }));
    const notify = screen.getByRole('switch', { name: 'Notify me when an assistant adds a parcel' });
    expect(notify).toHaveAttribute('aria-checked', 'true');
    await user.click(notify);
    expect(setAssistantsNotify).toHaveBeenCalledExactlyOnceWith(apiAuth, false);
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Notify me when an assistant adds a parcel' })).toHaveAttribute('aria-checked', 'false'));
  });

  it('shows how to add Peek to Claude, ChatGPT, Gemini, OpenClaw and Home Assistant, in their own words, and what to ask', async () => {
    const user = userEvent.setup();
    render(<AssistantsPage apiAuth={apiAuth} offer={offer([])} onChange={vi.fn()} />);
    const setup = screen.getByRole('region', { name: 'Add Peek to your assistant' });
    const rows = Array.from(setup.querySelectorAll('details'));
    const named = (name: string) => rows.find((details) => details.querySelector('.assistants__head > span')?.textContent === name);
    expect(rows.map((details) => details.querySelector('.assistants__head > span')?.textContent)).toEqual(['Claude', 'ChatGPT', 'Gemini', 'OpenClaw', 'Home Assistant']);
    // Each row says the one thing to do; the rest folds under it.
    expect(rows.map((details) => details.querySelector('.assistants__lead')?.textContent)).toEqual([
      'Add Peek Parcel Tracker from Claude’s connector directory.',
      'Install Peek Parcel Tracker from ChatGPT’s plugin directory.',
      'On gemini.google.com, add the address above as a custom app.',
      'From a terminal, add the address above with openclaw mcp set, then sign in with openclaw mcp login.',
      'Install the Peek integration from Settings › Marketplace.',
    ]);
    // Claude finds Peek in its connector directory, with a custom connector where it doesn't list it.
    const claudeSetup = named('Claude');
    expect(Array.from(claudeSetup?.querySelectorAll('li') ?? []).map((step) => step.textContent)).toEqual([
      'Open Peek Parcel Tracker in Claude’s connector directory, or in Claude open Customize › Connectors, select + and search for Peek.',
      'Select Connect.',
      'Sign in to Peek when it asks, then select Allow.',
      'In a chat, select + at the bottom left, then Connectors, and turn Peek on.',
    ]);
    expect(within(claudeSetup!).getByRole('link', { name: 'Peek Parcel Tracker' })).toHaveAttribute('href', 'https://claude.ai/directory/peek-parcel-tracker');
    expect(claudeSetup?.querySelector('.assistants__fallback')).toHaveTextContent(
      'If Claude doesn’t list Peek Parcel Tracker, add Peek as a custom connector instead, on claude.ai or in the desktop app '
      + '(not in the phone apps; the Free plan allows one custom connector): open Customize › Connectors, select + Add, then Add custom '
      + 'connector. Name it Peek, paste the address above and select Continue. Keep the sign-in settings Claude finds: select '
      + 'Continue, then Add.',
    );
    await user.click(screen.getByText('Gemini'));
    const steps = Array.from(setup.querySelectorAll('details[open] li')).map((step) => step.textContent);
    expect(steps).toEqual([
      'Open Settings, then Connected Apps.',
      'Under Custom apps, paste the address above and select Next.',
      'Sign in to Peek when it asks, then select Allow.',
      'In a chat, type @ and pick Peek.',
    ]);
    // Outside the US, Gemini's Settings have no Connected Apps: its Developer Mode adds Peek, linked to its own page.
    const gemini = named('Gemini');
    expect(gemini?.querySelector('.assistants__fallback')).toHaveTextContent(
      'Outside the US, Settings has no Connected Apps: open Developer Mode instead and select Create new. Paste the address '
      + 'above and select Next, tick the box to accept the risks, then select Connect and Agree and continue. Once you’ve '
      + 'allowed Peek, select Connect again to save it.',
    );
    expect(screen.getByRole('link', { name: 'Developer Mode' })).toHaveAttribute('href', 'https://gemini.google.com/devmode');
    // OpenClaw saves Peek from a terminal beside its running Gateway, with the address in the command to type.
    await user.click(screen.getByText('OpenClaw'));
    const openClaw = named('OpenClaw');
    expect(Array.from(openClaw?.querySelectorAll('li') ?? []).map((step) => step.textContent)).toEqual([
      'Add Peek to OpenClaw with openclaw mcp set peek '
      + '\'{"url":"https://peektracker.com/mcp","transport":"streamable-http","auth":"oauth"}\'.',
      'Run openclaw mcp login peek and open the link it prints.',
      'Sign in to Peek when it asks, then select Allow.',
      'Then ask your agent about your parcels.',
    ]);
    expect(openClaw?.querySelector('.assistants__fallback')).toHaveTextContent(
      'If your browser is on another device, the page it opens after you sign in won’t load: copy that page’s full address '
      + 'and run openclaw mcp login peek --callback-url followed by it, in quotes. Before OpenClaw v2026.12.1, stop the Gateway '
      + 'with openclaw gateway stop first and start it again with openclaw gateway start once you’re signed in.',
    );
    const login = screen.getByText('openclaw mcp login peek');
    expect(login.tagName).toBe('CODE');
    expect(login).toHaveAttribute('translate', 'no');
    // Home Assistant connects through Peek's integration, and its card shows once the page is reloaded.
    await user.click(screen.getByText('Home Assistant'));
    const homeAssistant = named('Home Assistant');
    expect(Array.from(homeAssistant?.querySelectorAll('li') ?? []).map((step) => step.textContent)).toEqual([
      'Open Settings › Marketplace, search for Peek, open it and select Install, then Set up. If Peek isn’t listed, select Add from link, paste https://github.com/plhery/peek-ha and select Add.',
      'Sign in to Peek when it asks, then select Allow.',
      'Reload the page. Then edit a dashboard, select Add card, then By card, and pick Peek parcels.',
    ]);
    // The assistant's own names stay as its help pages give them, out of a page translator's reach.
    for (const name of screen.getAllByText('Connected Apps')) expect(name).toHaveAttribute('translate', 'no');
    const uses = screen.getByRole('region', { name: 'What to ask it' });
    expect(uses.querySelector('li')).toHaveTextContent('Ask it to look through your emails and add the tracking numbers it finds. This works when it can read your mail too, for example through its Gmail connector.');
  });

  it('opens ChatGPT’s steps on Peek’s listing in its plugin directory, counted as the steps open and as it is followed', async () => {
    const user = userEvent.setup();
    render(<AssistantsPage apiAuth={apiAuth} offer={offer([])} onChange={vi.fn()} />);
    const rows = Array.from(screen.getByRole('region', { name: 'Add Peek to your assistant' }).querySelectorAll('details'));
    const chatgpt = rows.find((details) => details.querySelector('.assistants__head > span')?.textContent === 'ChatGPT')!;
    expect(chatgpt.querySelector('.assistants__who')).toHaveTextContent(
      'At chatgpt.com and in the ChatGPT apps, iPhone and Android included, on any plan, Free and Go too. In a workspace, an admin may have to allow Peek first.',
    );
    expect(Array.from(chatgpt.querySelectorAll('li')).map((step) => step.textContent)).toEqual([
      'Open Peek Parcel Tracker in ChatGPT’s plugin directory, or in ChatGPT open Plugins in the sidebar and search for Peek.',
      'Select Install plugin, then Connect.',
      'Sign in to Peek when it asks, then select Allow.',
      'Then type @ in a new chat and pick Peek.',
    ]);
    const listing = within(chatgpt).getByRole('link', { name: 'Peek Parcel Tracker' });
    expect(listing).toHaveAttribute('href', 'https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31');
    expect(listing).toHaveAttribute('target', '_blank');
    // Claude's steps count nothing; ChatGPT's count its listing shown as they open, and followed.
    await user.click(screen.getByText('Claude'));
    await user.click(within(chatgpt).getByText('ChatGPT'));
    await waitFor(() => expect(mocks.track).toHaveBeenCalledWith('chatgpt-listing-shown'));
    expect(mocks.track.mock.calls.filter(([name]) => String(name).startsWith('chatgpt-listing'))).toEqual([['chatgpt-listing-shown']]);
    fireEvent.click(listing);
    expect(mocks.track).toHaveBeenLastCalledWith('chatgpt-listing-open');
  });

  it('on a self-hosted server, says so and connects each assistant to its own address, or says it can’t, counting no listing', async () => {
    const user = userEvent.setup();
    render(<AssistantsPage apiAuth={apiAuth} offer={offer([], true, 'https://peek.example/mcp')} onChange={vi.fn()} />);
    const setup = screen.getByRole('region', { name: 'Add Peek to your assistant' });
    expect(setup.querySelector('.add-by-email__note')).toHaveTextContent(
      'This is a self-hosted server: the steps below connect assistants to its own address, as the self-hosting guide explains.',
    );
    expect(within(setup).getByRole('link', { name: 'self-hosting guide' }))
      .toHaveAttribute('href', 'https://github.com/plhery/peek-delivery-tracker/blob/main/docs/DEPLOYMENT.md');
    const rows = Array.from(setup.querySelectorAll('details'));
    const named = (name: string) => rows.find((details) => details.querySelector('.assistants__head > span')?.textContent === name)!;
    expect(rows.map((details) => details.querySelector('.assistants__lead')?.textContent)).toEqual([
      'Add the address above as a custom connector on claude.ai or in the Claude desktop app.',
      'Peek’s ChatGPT plugin only connects to peektracker.com, so it isn’t available on a self-hosted server.',
      'On gemini.google.com, add the address above as a custom app.',
      'From a terminal, add the address above with openclaw mcp set, then sign in with openclaw mcp login.',
      'Install the Peek integration from Settings › Marketplace.',
    ]);
    expect(Array.from(named('Claude').querySelectorAll('li')).map((step) => step.textContent)).toEqual([
      'Open Customize › Connectors, select + Add, then Add custom connector.',
      'Name it Peek, paste the address above and select Continue, then keep the sign-in settings Claude finds and select Continue and Add.',
      'Sign in to Peek when it asks, then select Allow.',
      'In a chat, select + at the bottom left, then Connectors, and turn Peek on.',
    ]);
    expect(named('Claude').querySelector('.assistants__fallback')).toBeNull();
    const chatgpt = named('ChatGPT');
    expect(chatgpt.querySelector('.assistants__who')).toHaveTextContent(
      'In a Business, Enterprise or Edu workspace, an admin can still add the address above at chatgpt.com as a custom MCP server.',
    );
    expect(chatgpt.querySelector('ol')).toBeNull();
    expect(Array.from(named('Home Assistant').querySelectorAll('li')).map((step) => step.textContent)[0]).toBe(
      'First add peek: {url: "https://peek.example"} to configuration.yaml and restart Home Assistant, so the integration connects to this server.',
    );
    // No listing is linked, so none is counted.
    expect(within(setup).queryByRole('link', { name: 'Peek Parcel Tracker' })).toBeNull();
    await user.click(within(chatgpt).getByText('ChatGPT'));
    expect(chatgpt).toHaveAttribute('open');
    expect(mocks.track).not.toHaveBeenCalled();
  });
});
