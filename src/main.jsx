import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// No StrictMode: its double-mount in dev clashes with drei <Html> labels in the 3D view.
createRoot(document.getElementById('root')).render(<App />);
