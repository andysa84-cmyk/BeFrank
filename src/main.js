import { jsx as _jsx } from "react/jsx-runtime";
tsx; // @ts-nocheck
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
createRoot(document.getElementById('root')).render(_jsx(StrictMode, { children: _jsx(App, {}) }));
