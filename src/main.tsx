import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './app/store';
import App from './App';
import './styles/tokens.css';
import './styles/global.css';

async function enableMockingAndPwa() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  const { worker } = await import('./mocks/browser');
  const swUrl = import.meta.env.PROD ? '/sw.js' : '/mockServiceWorker.js';
  await worker
    .start({
      onUnhandledRequest: 'bypass',
      serviceWorker: { url: swUrl },
    })
    .catch((err) => {
      console.warn('Service worker initialization skipped:', err);
    });
}

enableMockingAndPwa().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </StrictMode>
  );
});
