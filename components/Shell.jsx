// Everything around a page: skip link, header, footer, icons and the site's own small script.
import Header from './Header';
import Footer from './Footer';
import { IconSprite } from './Icon';
import { uiScriptPath } from '@/lib/ui-script';

export default function Shell({ current, children }) {
  return (
    <>
      <a href="#main" className="nk-skip">Hopp til innhold</a>
      <IconSprite />
      <Header current={current} />
      {children}
      <Footer />
      <script src={uiScriptPath} defer />
    </>
  );
}
