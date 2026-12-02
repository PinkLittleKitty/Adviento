import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { initFirebase } from './services/storageService';
import './index.css';

initFirebase();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
