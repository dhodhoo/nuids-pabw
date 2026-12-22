import { createRoot } from 'react-dom/client';
import Reminder from './roles/kader/Reminder';
import Notifikasi from './roles/orang-tua/Notifikasi';
import Telaah from './roles/konsulen/Telaah';

const pages = { 'kader/reminder': Reminder, 'orang-tua/notifikasi': Notifikasi, 'konsulen/telaah': Telaah };
const el = document.getElementById('root');
const Page = pages[el.dataset.page];
createRoot(el).render(<Page />);
