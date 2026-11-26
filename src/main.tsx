import { createRoot } from 'react-dom/client';
import App from './app/App';
import './index.css';

// Note: StrictMode is intentionally off. Its dev-only double-mount tears down Web Audio
// nodes created in useMemo (widgets go silent in dev). Production behaviour is identical.
createRoot(document.getElementById('root')!).render(<App />);
