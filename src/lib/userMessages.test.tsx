import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { I18nProvider, localizedEventDescription, useI18n, type Translate } from '../i18n';
import { DELIVERIES_FULL_MESSAGE } from '../server/validation';
import { userErrorMessage } from './userMessages';

const keyOnly = ((key: string) => key) as Translate;

it.each([
  [Object.assign(new Error('private diagnostics'), { status: 401 }), 'error.signIn'],
  [Object.assign(new Error('private diagnostics'), { status: 429 }), 'error.rateLimited'],
  [Object.assign(new Error('private diagnostics'), { status: 429, scope: 'daily' }), 'error.allowanceUsed'],
  [new Error('Today’s tracking allowance is used up. Try again tomorrow.'), 'error.allowanceUsed'],
  [new Error('Token has expired or is invalid'), 'error.invalidCode'],
  // A wrong sign-in code: Auth's own answer, which is no lapsed session.
  [Object.assign(new Error('Token has expired or is invalid'), { status: 403, code: 'otp_expired' }), 'error.invalidCode'],
  [Object.assign(new Error('Forbidden'), { status: 403 }), 'error.signIn'],
  [new Error('Invalid delivery postcode'), 'error.postcode'],
  [new Error('Email rate limit reached'), 'error.rateLimited'],
  // Auth's mail service refused the code, as when its allowance is used up: the address is not at fault.
  [Object.assign(new Error('Error sending magic link email'), { status: 500, code: 'unexpected_failure' }), 'auth.sendUnavailable'],
  [Object.assign(new Error('Error sending confirmation email'), { status: 500 }), 'auth.sendUnavailable'],
  [new Error('Unable to validate email address: invalid format'), 'error.invalidEmail'],
  // Auth's own check before it sends: an address that starts with a dot, or whose domain takes no mail.
  [Object.assign(new Error('Email address ".sam.reader@mailprovider" is invalid'), { status: 400, code: 'email_address_invalid' }), 'error.invalidEmail'],
  [new Error('Failed to fetch'), 'error.connection'],
  [new Error('Delivery postcode required'), 'error.postcode'],
  [new Error('Parcel names can be at most 80 characters'), 'error.nameTooLong'],
  [new Error('Use a complete tracking link'), 'error.trackingLink'],
])('gives a useful localized next step for %s', (error, key) => {
  expect(userErrorMessage(error, keyOnly)).toBe(key);
});

it('says an account is full where a parcel is added, and otherwise where one is restored', () => {
  const full = new Error(DELIVERIES_FULL_MESSAGE);
  expect(DELIVERIES_FULL_MESSAGE).toBe('Your delivery box has reached its parcel limit');
  expect(userErrorMessage(full, keyOnly, 'add.failed')).toBe('linkapp.full');
  expect(userErrorMessage(full, keyOnly, 'order.failed')).toBe('linkapp.full');
  expect(userErrorMessage(full, keyOnly, 'detail.restoreFailed')).toBe('detail.restoreFull');
  expect(userErrorMessage(full, keyOnly, 'order.restoreFailed')).toBe('detail.restoreFull');
  expect(userErrorMessage(new Error('private diagnostics'), keyOnly, 'detail.restoreFailed')).toBe('detail.restoreFailed');
});

describe('localized app messages', () => {
  function Probe() {
    const { t } = useI18n();
    return <><p>{userErrorMessage(new Error('SQL private failure'), t, 'add.failed')}</p>
      <p>{localizedEventDescription('Tracking added', t)}</p>
      <p>{localizedEventDescription('Original carrier scan', t)}</p></>;
  }
  it('translates app messages while preserving original carrier notes', async () => {
    localStorage.setItem('deliveryTrackerLocale', 'fr');
    render(<I18nProvider><Probe /></I18nProvider>);
    expect(await screen.findByText('Ajouté à tes colis.')).toBeInTheDocument();
    expect(screen.queryByText(/SQL private failure/)).not.toBeInTheDocument();
    expect(screen.getByText('Original carrier scan')).toBeInTheDocument();
    expect(screen.queryByText(/Couldn’t add/)).not.toBeInTheDocument();
  });
});
