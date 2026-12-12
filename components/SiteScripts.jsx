// Third-party scripts, identical to what WordPress loads today (audit/REPORT.md section 4):
//   - Google tag GT-PJWL4FBM (added by Site Kit) with the same inline configuration
//   - Ahrefs Web Analytics
//   - AdSense (Auto Ads) for ca-pub-2643830947802944. It also loads Google's consent message
//     (Privacy & messaging, IAB TCF) for EEA visitors. Loaded once (WordPress loaded it twice).
const GTAG_ID = 'GT-PJWL4FBM';
const ADSENSE_CLIENT = 'ca-pub-2643830947802944';
const AHREFS_KEY = 'nAeS7/tk2+JC97jgYCEwFQ';

// Verbatim from WordPress (#google_gtagjs-js-after).
const GTAG_INLINE = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag("set","linker",{"domains":["norskalkulator.com"]});gtag("js",new Date());gtag("set","developer_id.dZTNiMT",!0);gtag("config","${GTAG_ID}");window._googlesitekit=window._googlesitekit||{};window._googlesitekit.throttledEvents=[];window._googlesitekit.gtagEvent=(name,data)=>{var key=JSON.stringify({name,data});if(!!window._googlesitekit.throttledEvents[key]){return}window._googlesitekit.throttledEvents[key]=!0;setTimeout(()=>{delete window._googlesitekit.throttledEvents[key]},5);gtag("event",name,{...data,event_source:"site-kit",...(data&&data.user_data?{"developer_id.dZjRkOT":!0}:{})})}`;

export default function SiteScripts() {
  return (
    <>
      <link rel="dns-prefetch" href="//www.googletagmanager.com" />
      <link rel="dns-prefetch" href="//pagead2.googlesyndication.com" />
      <script id="google_gtagjs-js" src={`https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`} async />
      <script id="google_gtagjs-js-after" dangerouslySetInnerHTML={{ __html: GTAG_INLINE }} />
      <script src="https://analytics.ahrefs.com/analytics.js" data-key={AHREFS_KEY} async />
      <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} crossOrigin="anonymous" />
      <meta name="google-adsense-platform-account" content="ca-host-pub-2644536267352236" />
      <meta name="google-adsense-platform-domain" content="sitekit.withgoogle.com" />
    </>
  );
}
