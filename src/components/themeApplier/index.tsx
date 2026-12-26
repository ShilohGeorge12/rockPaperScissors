import { useEffect } from 'react';
import { useMycontext } from '../../context';

// Applies the active theme by toggling the `dark` class on <html> (Tailwind
// darkMode: 'class') and persisting the choice so the no-flash init in
// index.html can restore it on the next load.
export const ThemeApplier = () => {
	const { state: { theme } } = useMycontext();

	useEffect(() => {
		const root = document.documentElement;
		root.classList.toggle('dark', theme === 'dark');
		try {
			localStorage.setItem('rps_theme', theme);
		} catch {
			/* ignore storage errors (private mode, etc.) */
		}
	}, [theme]);

	return null;
};
