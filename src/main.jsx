import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.jsx';
import { NoorProvider } from './store.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <NoorProvider>
      <App />
    </NoorProvider>
  </StrictMode>
);
