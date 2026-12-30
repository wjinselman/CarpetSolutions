(function () {
  'use strict';
  const measurementId = 'G-7HY8069S02';
  const version = '20261229a';
  const production = ['carpetfriendlysolutions.com', 'www.carpetfriendlysolutions.com'].includes(location.hostname);
  const params = new URLSearchParams(location.search);
  const read = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  if (params.get('cfs_internal') === '1') write('cfs_internal', '1');
  if (params.get('cfs_internal') === '0') write('cfs_internal', '0');
  const internal = params.get('cfs_internal') === '1' || (params.get('cfs_internal') !== '0' && read('cfs_internal') === '1');
  // Legacy grants covered Google Analytics only. Require a fresh choice before enabling Clarity cookies.
  const choiceKey = 'cfs_analytics_consent_v2';
  const legacy = read('cfs_analytics_consent');
  let choice = read(choiceKey);
  if (choice !== 'granted' && choice !== 'denied') choice = legacy === 'denied' ? 'denied' : null;
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  const blocked = !production || internal || navigator.webdriver === true || privacySignal;
  const excluded = () => blocked || choice === 'denied';
  const gaConsent = () => choice === 'granted' || (choice === null && legacy === 'granted') ? 'granted' : 'denied';
  const clarityConsent = () => choice === 'granted' ? 'granted' : 'denied';
  const consent = status => ({analytics_storage:status,ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  let started = false;
  const allowedEvents = new Set(['estimate_started','estimate_closed_before_draft','estimate_service','estimate_email_draft','estimate_online_attempt','estimate_sms_draft','estimate_copy','estimate_manual_copy','desktop_call_instructions','desktop_text_instructions','estimate_validation','contact_instructions','estimate_link','click_call','click_text','open_estimate_wizard','open_online_estimate_form','generate_lead','quote_submit_error','copy_phone_number','click_reviews','click_service_page','click_location_page','click_order_cleaner','click_checkout','click_facebook']);
  const safeKeys = new Set(['contact_method','placement','service_count','photo_count','page_type','failure_type','service_type']);
  function start() {
    if (started || excluded()) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', consent(gaConsent()));
    window.gtag('js', new Date());
    const cleanUrl = new URL(location.origin + location.pathname);
    ['utm_source','utm_medium','utm_campaign'].forEach(key => { const value=params.get(key); if(value && /^[a-z0-9_. -]{1,100}$/i.test(value)) cleanUrl.searchParams.set(key,value); });
    window.gtag('config', measurementId, {page_location:cleanUrl.href, page_referrer:document.referrer.split('?')[0].split('#')[0], allow_google_signals:false, allow_ad_personalization_signals:false});
    const ga = document.createElement('script'); ga.async=true; ga.src='https://www.googletagmanager.com/gtag/js?id='+measurementId; document.head.appendChild(ga);
    window.clarity = window.clarity || function () { (window.clarity.q=window.clarity.q||[]).push(arguments); };
    window.clarity('consentv2', {analytics_Storage:clarityConsent(),ad_Storage:'denied'});
    const clarity = document.createElement('script'); clarity.async=true; clarity.src='https://www.clarity.ms/tag/x1evotdyk2'; document.head.appendChild(clarity);
  }
  function track(name, details) {
    if (!started || excluded() || !allowedEvents.has(name)) return;
    const safe = {page_type:document.body.dataset.pageType || 'home'};
    Object.entries(details || {}).forEach(([key,value]) => { if(safeKeys.has(key) && (typeof value==='number' || /^[a-z0-9_-]{1,40}$/i.test(String(value)))) safe[key]=value; });
    try { window.gtag('event',name,safe); window.clarity('event',name); } catch (_) { /* Analytics must never interrupt contact. */ }
  }
  window.CFSAnalytics = Object.freeze({track, version, measurementId, get excluded() { return excluded(); }, internal,
    status() { return {version, measurementId, production, internal, privacySignal, excluded:excluded(), consent:gaConsent(), clarityConsent:clarityConsent(), started}; }
  });
  function ready() {
    const area = document.createElement('aside');
    area.className = 'cfs-privacy';
    area.style.cssText = 'padding:12px 20px;text-align:center;font:14px/1.5 system-ui,sans-serif';
    const privacy = document.createElement('a');
    privacy.href = '/privacy.html';
    privacy.textContent = 'Privacy policy';
    area.appendChild(privacy);
    if (!blocked) {
      const panel = document.createElement('section');
      panel.className = 'cfs-analytics-preferences';
      panel.setAttribute('aria-label','Optional website analytics');
      panel.style.cssText = 'box-sizing:border-box;margin:12px auto;padding:14px 16px;width:min(94%,880px);background:#f4faf6;color:#10352d;border:1px solid #b5c9bd;border-radius:12px;font:14px/1.5 system-ui,sans-serif;position:relative;z-index:1';
      const heading = document.createElement('strong');
      heading.textContent = 'Help us improve our website';
      const message = document.createElement('p');
      message.style.cssText = 'margin:5px 0 10px';
      message.textContent = 'Optional Google Analytics and Microsoft Clarity cookies help us understand visits and website use. Without your permission, we use limited cookieless measurement unless you decline. Advertising cookies stay off.';
      const options = document.createElement('div');
      options.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center';
      const buttonStyle = 'box-sizing:border-box;padding:9px 14px;border:1px solid #326b4a;border-radius:7px;background:#fff;color:#10352d;cursor:pointer;font:600 14px/1.4 system-ui,sans-serif;min-height:44px';
      const accept = document.createElement('button');
      accept.type = 'button'; accept.style.cssText = buttonStyle; accept.textContent = 'Allow analytics';
      const decline = document.createElement('button');
      decline.type = 'button'; decline.style.cssText = buttonStyle; decline.textContent = 'Decline analytics';
      const learn = document.createElement('a');
      learn.href = '/privacy.html'; learn.textContent = 'Privacy policy'; learn.style.color = '#10352d';
      const status = document.createElement('p');
      status.setAttribute('role','status'); status.style.cssText = 'margin:6px 0 0';
      options.append(accept, decline, learn);
      panel.append(heading, message, options, status);
      const settings = document.createElement('button');
      settings.type = 'button';
      settings.style.cssText = 'margin-left:12px;font:inherit;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer';
      settings.textContent = 'Analytics preferences';
      settings.setAttribute('aria-expanded', String(choice === null));
      function showPanel(show) {
        panel.hidden = !show;
        panel.style.display = show ? 'block' : 'none';
        settings.setAttribute('aria-expanded', String(show));
      }
      function clearAnalyticsCookies() {
        const names = document.cookie.split(';').map(part => part.split('=')[0].trim()).filter(name => name === '_ga' || name.startsWith('_ga_') || name === '_clck' || name === '_clsk');
        for (const name of names) {
          const expiry = name + '=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = expiry;
          document.cookie = expiry + '; Domain=carpetfriendlysolutions.com';
          document.cookie = expiry + '; Domain=' + location.hostname;
        }
      }
      function setChoice(next) {
        choice = next;
        write(choiceKey,next);
        write('cfs_analytics_consent',next);
        const persisted = read(choiceKey) === next;
        if (next === 'granted') {
          // A saved opt-in should begin a fresh page with granted consent before GA config/page_view.
          if (persisted) { location.reload(); return; }
          if (started) {
            window['ga-disable-' + measurementId] = false;
            window.gtag('consent','update',consent('granted'));
            window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
          } else {
            start();
          }
        } else {
          if (started) {
            window.gtag('consent','update',consent('denied'));
            window.clarity('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
            window['ga-disable-' + measurementId] = true;
          }
          try { clearAnalyticsCookies(); } catch (_) {}
          // Reload only after opting out, to unload both third-party scripts.
          if (started && persisted) { location.reload(); return; }
        }
        if (persisted) showPanel(false);
        else status.textContent = 'Your preference applies to this page. Your browser prevented saving it.';
      }
      accept.addEventListener('click',()=>setChoice('granted'));
      decline.addEventListener('click',()=>setChoice('denied'));
      settings.addEventListener('click',()=>{
        showPanel(panel.hidden);
        if (!panel.hidden) { panel.scrollIntoView({block:'nearest'}); accept.focus({preventScroll:true}); }
      });
      area.appendChild(settings);
      const main = document.querySelector('main');
      if (main && main.parentElement === document.body) document.body.insertBefore(panel,main);
      else document.body.prepend(panel);
      showPanel(choice === null);
    }
    if (internal) area.appendChild(document.createTextNode(' — Owner/testing mode: your visits are excluded.'));
    else if (privacySignal) area.appendChild(document.createTextNode(' — Browser privacy preference: analytics disabled.'));
    document.body.appendChild(area);
    document.querySelectorAll('a[href^="sms:"]').forEach(link=>{
      if (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)) link.href=link.getAttribute('href').replace('?body=','&body=');
    });
    document.addEventListener('click',event=>{
      const el=event.target.closest('a,button'); if(!el || el.hasAttribute('data-estimate-open') || el.hasAttribute('data-email-estimate')) return;
      const href=el.getAttribute('href')||'';
      // Desktop contact links open instructions or copy the number instead of launching a handler.
      if (event.defaultPrevented && /^(tel|sms):/.test(href)) return;
      const placement=el.id==='photo-quote'?'photo_quote':el.closest('.mobile-cta,.mobilebar')?'sticky':el.closest('header')?'header':el.closest('footer')?'footer':'content';
      if(/^\/?\?estimate=[a-z-]+#estimate$/.test(href)) track('estimate_link',{placement});
      else if(href.startsWith('tel:')) track('click_call',{contact_method:'phone',placement});
      else if(href.startsWith('sms:')) track('click_text',{contact_method:'sms',placement});
      else if(href.startsWith('https://square.link/')) track('click_checkout',{placement});
      else { const action=el.dataset.track; const names={reviews:'click_reviews',service_page:'click_service_page',location_page:'click_location_page',order_cleaner:'click_order_cleaner',facebook:'click_facebook'}; if(names[action]) track(names[action],{placement}); }
    });
  }
  start();
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready); else ready();
})();
