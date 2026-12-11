import { Fragment } from 'react';
import setups from '../../shared/assistant-setups.json';
import type { MessageKey, Translate } from '../lib/messages';

/**
 * The name of an assistant's menu or button, a page of its own that the line links to, or a command to type, in which
 * `{{address}}` stands for Peek's address for assistants and `{{origin}}` for the server's own. A page with an `event`
 * is counted as `<event>-shown` and `<event>-open` ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export type SetupLabel = string | { readonly text: string; readonly href: string; readonly event?: string } | { readonly command: string };

/** A line of a setup: its text, and the names of the assistant's menus and buttons its `{{…}}` stand for. */
export type SetupLine = readonly [MessageKey, Readonly<Record<string, SetupLabel>>?];

/** What a setup says: the one thing to do, which plans and places can, its steps and what to do where they don't apply. */
export interface SetupLines { lead: SetupLine; who: SetupLine; steps: readonly SetupLine[]; fallback?: SetupLine }

/**
 * An assistant's setup: the one thing to do, shown under its name, then, folded, which plans and places can, its steps
 * and what to do where they don't apply. A setup that connects to peektracker.com, through Peek's listing in the
 * assistant's directory or its Home Assistant integration, says what to do instead on a self-hosted server
 * (`elsewhere`); one without steps there says it can't connect.
 */
export interface AssistantSetup extends SetupLines { name: string; elsewhere?: SetupLines }

/**
 * How to add Peek to each assistant, from shared/assistant-setups.json, which the apps read too. Its steps come from
 * each assistant's own help pages: Peek Parcel Tracker's page in Claude's connector directory and Anthropic's "Use
 * connectors to extend Claude's capabilities", with "Get started with custom connectors using remote MCP" for the
 * custom connector Claude falls back on; Peek Parcel Tracker's page in ChatGPT's plugin directory and OpenAI's
 * "Plugins in ChatGPT" and "Connecting and managing app accounts in ChatGPT"; Google's "Connect & manage custom apps
 * for Gemini Apps", with "Test, debug, and evaluate in Gemini Apps Developer Mode" for the Developer Mode that adds
 * Peek outside the US; and OpenClaw's "Transports and OAuth" and "Manage saved
 * MCP servers" (docs.openclaw.ai/cli/mcp), whose commands run beside its Gateway since v2026.12.1 (before, only while
 * it is stopped, which the fallback still says). Home Assistant connects through Peek's integration
 * (github.com/plhery/peek-ha), whose README gives its steps, named as Home Assistant 2026.11 does. Their menus, buttons
 * and commands are named in English, as those pages give them; `lead` says the one thing to do, `who` which plans and
 * places can, and `fallback` what to do where the steps don't apply. On a self-hosted server, Claude takes its custom
 * connector; ChatGPT, whose "Connecting custom MCP servers in ChatGPT" opens them only to the admins of Business,
 * Enterprise and Edu workspaces, can't connect for its other users; and the integration reads the server's address
 * from Home Assistant's configuration.yaml (its docs/development.md). Settings shows them, and so does the page on
 * connecting an assistant.
 */
export const ASSISTANT_SETUPS = setups.setups as unknown as readonly AssistantSetup[];

/** The address Peek's listings in the assistants' directories and its Home Assistant integration connect to. */
export const DIRECTORY_SERVER: string = setups.directoryServer;

/** Whether assistants connect to `address` some other way than through Peek's listings: a self-hosted server's. */
export function selfHosted(address: string): boolean {
  return address !== DIRECTORY_SERVER;
}

/** The setups as they apply to the server at `address`: on a self-hosted one, each setup's `elsewhere`. */
export function assistantSetups(address: string): AssistantSetup[] {
  if (!selfHosted(address)) return [...ASSISTANT_SETUPS];
  return ASSISTANT_SETUPS.map(({ name, elsewhere, ...lines }) => ({ name, ...(elsewhere ?? lines) }));
}

/** The server's own address, which `address`, its address for assistants, is on. */
function serverOrigin(address: string): string {
  return address.replace(/\/mcp$/, '');
}

/** A page in an assistant's directory that Peek counts, wherever it links to it. */
export interface CountedListing { href: string; event: string }

/** The pages a setup links to that Peek counts, once each. */
export function countedListings({ lead, who, steps, fallback }: SetupLines): CountedListing[] {
  const labels = [lead, who, ...steps, ...(fallback ? [fallback] : [])].flatMap(([, labels = {}]) => Object.values(labels));
  const listings = labels.flatMap((label) => typeof label === 'object' && 'event' in label && label.event ? [{ href: label.href, event: label.event }] : []);
  return listings.filter((listing, index) => listings.findIndex((other) => other.href === listing.href) === index);
}

/** Every setup's pages that Peek counts, which a page of the guides counts too where it links to one. */
export const COUNTED_LISTINGS: readonly CountedListing[] = ASSISTANT_SETUPS.flatMap(countedListings);

/**
 * A setup's steps with signing in to Peek as the one before the last: the assistant asks for it when the connector is
 * added or first used. A setup without steps has none.
 */
export function setupSteps(t: Translate, steps: readonly SetupLine[]): SetupLine[] {
  if (steps.length === 0) return [];
  const signIn: SetupLine = ['assistants.setup.signIn', { allow: t('assistants.consent.allow') }];
  return [...steps.slice(0, -1), signIn, ...steps.slice(-1)];
}

/**
 * A setup line's text, with the assistant's own names in bold where the translation puts `{{…}}`, a page of its own as
 * a link that opens beside Peek, and a command as code, with `address`, Peek's address for assistants, or the server's
 * own address in it. A page
 * Peek counts calls `onFollow` with its event as it is followed, in Settings; the guides' pages count it themselves
 * ([GuideAnalytics](../guides/GuideAnalytics.tsx)).
 */
export function SetupText({ text, labels = {}, address, onFollow }: {
  text: string;
  labels?: Readonly<Record<string, SetupLabel>>;
  address: string;
  onFollow?: (event: string) => void;
}) {
  return <>{text.split(/(\{\{\w+\}\})/).map((piece, index) => {
    const label = labels[piece.slice(2, -2)];
    if (!piece.startsWith('{{') || label === undefined) return <Fragment key={index}>{piece}</Fragment>;
    if (typeof label === 'string') return <strong key={index} className="add-by-email__ui" translate="no">{label}</strong>;
    if ('command' in label) {
      return <code key={index} className="assistants__command" translate="no">{label.command.replaceAll('{{address}}', address).replaceAll('{{origin}}', serverOrigin(address))}</code>;
    }
    const event = 'event' in label ? label.event : undefined;
    return <a key={index} className="add-by-email__ui" href={label.href} target="_blank" rel="noopener noreferrer" translate="no"
      onClick={event && onFollow ? () => onFollow(event) : undefined}>{label.text}</a>;
  })}</>;
}
