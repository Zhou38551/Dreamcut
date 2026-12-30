import React from 'react';
import { createRoot } from 'react-dom/client';
import '@dreamcut/ui/tokens.css';
import '@dreamcut/ui/tokens-metro.css';
import '@dreamcut/ui/reset.css';
import { AppRouter } from './router';

const container = document.getElementById('root');
if (!container) throw new Error('#root 未找到');

createRoot(container).render(
  <React.StrictMode>
    <AppRouter />
  </React.StrictMode>,
);