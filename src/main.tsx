import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './lib/i18n';
import './styles/index.css';
import { applyInitialTheme } from './store/useAppStore';
import { Providers } from './app/Providers';
import { App } from './app/App';

applyInitialTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Providers>
  </StrictMode>,
);
