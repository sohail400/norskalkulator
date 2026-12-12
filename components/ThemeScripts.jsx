// GeneratePress front-end scripts, same code and order as on WordPress (end of <body>):
// accessibility helper, mobile menu, dropdown-click menu, back-to-top button.
// Not included (decided separately): Contact Form 7 + wp-i18n/hooks (Phase 3 form decision),
// comment-reply (comment form decision), Site Kit content events (Phase 5), LiteSpeed lazy-load (WP-only).
const GP = '/wp-content/themes/generatepress/assets/js';
const inline = (code) => ({ __html: code });

export default function ThemeScripts() {
  return (
    <>
      <script id="generate-a11y" dangerouslySetInnerHTML={inline('!function(){"use strict";if("querySelector"in document&&"addEventListener"in window){var e=document.body;e.addEventListener("pointerdown",(function(){e.classList.add("using-mouse")}),{passive:!0}),e.addEventListener("keydown",(function(){e.classList.remove("using-mouse")}),{passive:!0})}}()')} />
      <script id="generate-menu-js-before" dangerouslySetInnerHTML={inline('var generatepressMenu={"toggleOpenedSubMenus":!0,"openSubMenuLabel":"Open Sub-Menu","closeSubMenuLabel":"Close Sub-Menu"}')} />
      <script src={`${GP}/menu.min.js`} id="generate-menu-js" />
      <script id="generate-dropdown-click-js-before" dangerouslySetInnerHTML={inline('var generatepressDropdownClick={"openSubMenuLabel":"Open Sub-Menu","closeSubMenuLabel":"Close Sub-Menu"}')} />
      <script src={`${GP}/dropdown-click.min.js`} id="generate-dropdown-click-js" />
      <script id="generate-back-to-top-js-before" dangerouslySetInnerHTML={inline('var generatepressBackToTop={"smooth":!0}')} />
      <script src={`${GP}/back-to-top.min.js`} id="generate-back-to-top-js" />
    </>
  );
}
