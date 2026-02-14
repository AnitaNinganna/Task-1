import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './components/ThemeCard.css';
import { ThemeProvider } from './theme/ThemeContext';

const root = createRoot(document.getElementById('root'));
root.render(
	<ThemeProvider>
		<App />
	</ThemeProvider>
);
