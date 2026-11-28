import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Limpeza automática de dados legados da versão anterior (horas extras / salário)
const LEGACY_STORAGE_KEYS = [
  'salary_history',
  'calendar_marks',
  'calendar_photos',
  'investments_data',
  'investment_monthly_goal',
  'creditLimit',
  'billDueDay',
  'billPayDay',
  'fixed_bills',
  'expenses',
  'expenses_data',
  'overtime_launches',
  'portfolios_data',
];

try {
  LEGACY_STORAGE_KEYS.forEach((key) => {
    localStorage.removeItem(key);
  });

  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith('ui_title_') || key.startsWith('sb-')) {
      localStorage.removeItem(key);
    }
  });
} catch (e) {
  console.warn('Erro ao limpar dados legados:', e);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
