import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CookieProvider } from './context/CookieContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <CookieProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </CookieProvider>
    </BrowserRouter>
  </React.StrictMode>
);
