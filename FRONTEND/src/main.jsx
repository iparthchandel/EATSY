import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { api } from './lib/api';
import { setupAdminMockApi } from './lib/adminApiMock';

// Set up admin mock API for the special admin user
setupAdminMockApi(api);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
