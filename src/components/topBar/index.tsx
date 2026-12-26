import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMycontext } from '../../context';
import { useAuth } from '../../context/authContext';
import { Icon } from '../ui/icon';

// Shared header shell: a hairline-bordered bar with left / center / right slots.
export const TopBar = ({ leading, center, trailing }: { leading?: ReactNode; center?: ReactNode; trailing?: ReactNode }) => (
	<header className='w-full border-b border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background'>
		<div className='w-full px-page-margin-mobile md:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md'>
			<div className='flex items-center gap-gutter-sm min-w-0'>{leading}</div>
			{center && <div className='flex items-center justify-center'>{center}</div>}
			<nav aria-label='Utility navigation' className='flex items-center gap-gutter-sm'>
				{trailing}
			</nav>
		</div>
	</header>
);

// Amber-dot wordmark; links home.
export const Brand = ({ className }: { className?: string }) => {
	const navigate = useNavigate();
	return (
		<button
			onClick={() => navigate('/')}
			className={`inline-flex items-center gap-gutter-sm min-h-[44px] rounded-md pr-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className ?? ''}`}>
			<span className='inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border'>
				<span className='w-2.5 h-2.5 rounded-full bg-accent' />
			</span>
			<span className='font-headline text-headline-sm'>RPS</span>
		</button>
	);
};

export const BackButton = ({ to }: { to?: string }) => {
	const navigate = useNavigate();
	return (
		<button
			onClick={() => (to ? navigate(to) : navigate(-1))}
			aria-label='Go back'
			className='inline-flex items-center justify-center w-[44px] h-[44px] rounded-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border transition-colors duration-state-change ease-state-change hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
			<Icon name='arrow_back' />
		</button>
	);
};

export const ThemeToggle = () => {
	const { state: { theme }, dispatch } = useMycontext();
	const isDark = theme === 'dark';
	return (
		<button
			onClick={() => dispatch({ type: 'set_theme', payload: isDark ? 'light' : 'dark' })}
			aria-label='Toggle light and dark theme'
			aria-pressed={isDark}
			className='inline-flex items-center justify-center w-[44px] h-[44px] rounded-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border transition-colors duration-state-change ease-state-change hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
			<Icon name={isDark ? 'light_mode' : 'dark_mode'} />
		</button>
	);
};

// Avatar + name when signed in, otherwise a "Sign in" link.
export const AuthChip = () => {
	const navigate = useNavigate();
	const { user, isAuthenticated } = useAuth();
	if (isAuthenticated) {
		return (
			<button
				onClick={() => navigate('/menu')}
				className='inline-flex items-center gap-gutter-sm min-h-[44px] pl-1 pr-gutter-sm rounded-md hover:bg-light-surface dark:hover:bg-dark-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
				<span className='inline-flex items-center justify-center w-8 h-8 rounded-full bg-accent text-on-accent font-label text-label-sm'>
					{user?.username?.slice(0, 2).toUpperCase() || 'RP'}
				</span>
				<span className='font-label text-label-md hidden sm:inline max-w-[140px] truncate'>{user?.username}</span>
			</button>
		);
	}
	return (
		<button
			onClick={() => navigate('/auth')}
			className='inline-flex items-center justify-center min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-transparent font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-light-surface dark:hover:bg-dark-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
			Sign in
		</button>
	);
};
