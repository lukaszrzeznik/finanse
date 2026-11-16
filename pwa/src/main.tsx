import { MotionConfig } from 'motion/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { DostawcaUstawien } from './ui/DostawcaUstawien.tsx';
import { FiltrySzkla } from './ui/FiltrySzkla.tsx';
import { Tlo } from './ui/Tlo.tsx';
import './styles/tokeny.css';
import './styles/komponenty.css';

const root = document.getElementById('root');
if (!root) throw new Error('Brak #root');
createRoot(root).render(<StrictMode><MotionConfig reducedMotion="user"><DostawcaUstawien><FiltrySzkla /><Tlo /><App /></DostawcaUstawien></MotionConfig></StrictMode>);
