import { APP_TABS } from '../components/AppNavigation';
import { Icon } from '../components/Icon';
import { PeekLockup, PeekMark } from '../components/PeekMark';
import { useI18n } from '../i18n';

/**
 * What a browser that holds a sign-in shows at `/` until its deliveries are live: their screen as it first draws, in the
 * reader's language, with the same classes as the app's (`App`). Nothing in it works yet, so the + and the tabs are
 * greyed, and the avatar shows the initial the script before the first paint read from the saved sign-in
 * (`ENTRY_HINT_BOOTSTRAP`). The server draws it for everyone, out of sight unless that script marked the page `app`.
 * Assistive technology hears only that the parcels are opening, as with the splash it replaced: the rest is a picture.
 */
export function EntryFrame() {
  const { t } = useI18n();
  return <div className="entry-frame">
    <span className="sr-only" role="status">{t('auth.loading')}</span>
    <div className="app app--deliveries" aria-hidden="true">
      <div className="app__header">
        <div className="app__masthead">
          <span className="app__brand"><PeekMark size={30} /><PeekLockup /></span>
          <p className="app__title">{t('native.deliveries')}</p>
          <div className="app__actions">
            <button type="button" className="app__add-button" disabled tabIndex={-1}><Icon name="plus" /><span>{t('app.addParcel')}</span></button>
            <button type="button" className="account-trigger" disabled tabIndex={-1}><Icon name="account" /></button>
          </div>
          <div className="app__navigation">
            {APP_TABS.map((tab) => <button key={tab.id} type="button" disabled tabIndex={-1} aria-current={tab.id === 'deliveries' ? 'page' : undefined}>
              <Icon name={tab.icon} /><span>{t(tab.label)}</span>
            </button>)}
          </div>
        </div>
      </div>
      <div className="app__content">
        <div className="deliveries-page">
          <div className="delivery-active">
            <div className="delivery-overview">
              <div className="delivery-overview__actions">
                <button type="button" className="icon-button delivery-refresh" disabled tabIndex={-1}><span className="refresh-glyph"><Icon name="refresh" /></span></button>
              </div>
            </div>
            <div className="parcel-grid">
              <div className="parcel-card parcel-card--skeleton" />
              <div className="parcel-card parcel-card--skeleton" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>;
}
