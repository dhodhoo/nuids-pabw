import { createRoot } from 'react-dom/client';
import './app.css';
import Reminder from './roles/kader/Reminder';
import Notifikasi from './roles/orang-tua/Notifikasi';
import Telaah from './roles/konsulen/Telaah';

const pages = {
  '/kader/reminder': ['Kader', Reminder],
  '/orang-tua/notifikasi': ['Orang tua', Notifikasi],
  '/konsulen/telaah': ['Konsulen', Telaah],
};
const path = pages[location.pathname] ? location.pathname : '/kader/reminder';
const Page = pages[path][1];

createRoot(document.getElementById('root')).render(
  <>
    <header className="appbar">
      <img src="/images/logo.png" alt="" height="36" /> <b>Nuids</b>
      <nav aria-label="Peran (khusus demo)">
        {Object.entries(pages).map(([url, [label]]) => (
          <a key={url} href={url} className={url === path ? 'chip on' : 'chip'}>{label}</a>
        ))}
      </nav>
    </header>
    <Page />
  </>
);
