import { Icon } from '../../components/Icon';

/** What a shop asks before it starts. Each answer says what the server does (`src/server/shopApi`), and promises nothing more. */
export const QUESTIONS: readonly { question: string; answer: string }[] = [
  { question: 'What if my server is down?', answer: 'Peek tries again for three days, and writes to you when a day goes by without an answer. Anything from the last week can be sent again.' },
  { question: 'What if the number is wrong?', answer: 'If no carrier knows it after 30 days, Peek tells your server and gives you the parcel back.' },
  { question: 'What if the carrier wants a postcode?', answer: 'GLS and Mondial Relay do. Send it with the number; otherwise Peek asks your server for it, and carries on once it has it.' },
  { question: 'What happens when a pack runs out?', answer: 'Peek writes at 20% and again at 5%. Parcels you already sent are followed to the end; new ones are turned away until you have a new pack.' },
  { question: 'Are there carriers it can’t read?', answer: 'FedEx, Royal Mail, USPS and Correios Brazil turn many requests away. Peek tries, up to a daily limit. If none of them shows a parcel within 30 days, you get it back.' },
  { question: 'Is there an uptime promise?', answer: 'No. Carriers change their websites, and then something breaks until it’s mended. Nothing you sent is lost while that happens.' },
  { question: 'What do you keep about my customers?', answer: 'The number, what you send with it and what the carrier answers, until 30 days after the parcel ends. The recipient’s name, address and signature are never in what your shop gets.' },
];

export function Questions() {
  return <div className="dev-questions">
    {QUESTIONS.map(({ question, answer }, index) => <details key={question} open={index === 0}>
      <summary>{question}<Icon name="chevron" /></summary><p>{answer}</p>
    </details>)}
  </div>;
}
