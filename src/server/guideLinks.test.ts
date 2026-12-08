import { expect, it } from 'vitest';
import { GUIDE_LINKS } from '../generated/guides';
import { appGuideLinks } from './guideLinks';

const serving = { GUIDE_PAGES: 'on' } as unknown as NodeJS.ProcessEnv;

it('hands an app page the guides\' links of its language and English, never every language\'s', () => {
  expect(appGuideLinks('fr', serving)).toEqual({ en: GUIDE_LINKS.en, fr: GUIDE_LINKS.fr });
  expect(appGuideLinks('en', serving)).toEqual({ en: GUIDE_LINKS.en });
  // A language the guides are not written in reads them in the nearest one.
  expect(appGuideLinks('pt-br', serving)).toEqual({ en: GUIDE_LINKS.en, pt: GUIDE_LINKS.pt });
  expect(appGuideLinks('ru', serving)).toEqual({ en: GUIDE_LINKS.en });
});

it('hands none on a site that serves no guides', () => {
  expect(appGuideLinks('fr', {} as NodeJS.ProcessEnv)).toBeUndefined();
});
