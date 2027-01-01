'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { Switch, type SwitchOption } from './Switch';

const ChoiceContext = createContext<{ chosen: string; choose: (value: string) => void }>({ chosen: '', choose: () => undefined });

/**
 * One choice for all that stands below it, such as the language of a page's samples. The server draws what each choice
 * shows, and `When` hides the others, so the browser carries none of the code that draws them.
 */
export function Choice({ first, children }: { first: string; children: ReactNode }) {
  const [chosen, choose] = useState(first);
  return <ChoiceContext value={useMemo(() => ({ chosen, choose }), [chosen])}>{children}</ChoiceContext>;
}

export function ChoiceSwitch({ label, options }: { label: string; options: readonly SwitchOption[] }) {
  const { chosen, choose } = useContext(ChoiceContext);
  return <Switch label={label} options={options} value={chosen} onChange={choose} />;
}

/** What shows while `is` is chosen. */
export function When({ is, inline = false, children }: { is: string; inline?: boolean; children: ReactNode }) {
  const hidden = useContext(ChoiceContext).chosen !== is;
  return inline ? <span hidden={hidden}>{children}</span> : <div hidden={hidden}>{children}</div>;
}
