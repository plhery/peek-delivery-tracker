import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { ShopApps, useAddWays } from './AddWays';
import { Icon } from './Icon';

/**
 * Settings' Import from shops, which the web leaves to the apps: where the apps import from a shop and the site has
 * an app, a row marked App that shows the apps' links under it, for a guest as for an account. Counted once each time
 * Settings show it (`shop-import-web-shown`), as it opens (`shop-import-web-open`) and as an app's link is followed
 * (`shop-import-web-app`). The row's parent is a Settings box.
 */
export function ShopImportRow() {
  const { t } = useI18n();
  const offered = useAddWays().includes('shops');
  const [apps, setApps] = useState(false);
  useEffect(() => { if (offered) trackAction('shop-import-web-shown'); }, [offered]);
  if (!offered) return null;
  return <>
    <button className="settings-row" type="button" aria-expanded={apps} onClick={() => {
      if (!apps) trackAction('shop-import-web-open');
      setApps(!apps);
    }}><Icon name="storefront" /><span>{t('shopImport.title')}</span><small className="add-ways__tag">{t('add.ways.app')}</small></button>
    {apps && <ShopApps className="settings-shop-apps" campaign="web-settings-shops" onFollow={(app) => trackAction('shop-import-web-app', undefined, undefined, app)} />}
  </>;
}
