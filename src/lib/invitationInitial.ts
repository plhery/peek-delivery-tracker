/** Keep accents and joined characters together when taking a sender's initial. */
export function invitationInitial(nickname: string | null): string {
  const name = nickname?.trim().normalize('NFC') ?? '';
  // Firefox before 125, such as a Windows 7 computer's, cannot tell joined characters: a letter keeps its accents there.
  const first = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name)[Symbol.iterator]().next().value?.segment
    : name.match(/^.\p{M}*/u)?.[0];
  return first?.toUpperCase() ?? '';
}
