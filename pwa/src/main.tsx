import { MotionConfig } from 'motion/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles/tokeny.css';
import './styles/komponenty.css';

// Sesja logowania jest w localStorage: prosimy przeglądarkę, żeby nie usuwała jej przy braku miejsca (Chrome) ani po dłuższej przerwie.
void navigator.storage?.persist?.().catch(() => false);

const root = document.getElementById('root');
if (!root) throw new Error('Brak #root');
createRoot(root).render(<StrictMode><MotionConfig reducedMotion="user"><App /></MotionConfig></StrictMode>);
