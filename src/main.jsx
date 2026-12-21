import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import { resolveRoute } from './routes.js';
import './styles.css';

const root = document.getElementById('root');
const route = resolveRoute(location);
const today = new Date().toDateString();
// A saved bookmark or yesterday's calendar defaults require a fresh local render.
if (root.hasChildNodes() && route?.path === root.dataset.path &&
    (!root.dataset.calendar || root.dataset.calendar === today)) {
  hydrateRoot(root, <App/>);
} else {
  createRoot(root).render(<App/>);
}
