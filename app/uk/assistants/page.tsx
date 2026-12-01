import type { Metadata } from 'next';
import { assistantsMetadata, AssistantsRoute } from '../../../src/server/assistantsPage';

export async function generateMetadata(): Promise<Metadata> {
  return assistantsMetadata('uk');
}

/** How to connect an assistant to Peek, in Ukrainian, for anyone, whatever language the browser prefers. English is at `/assistants`. */
export default function UkrainianAssistantsPage() {
  return <AssistantsRoute locale="uk" />;
}
