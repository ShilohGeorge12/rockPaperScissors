import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { useAuth } from '../../context/authContext';
import { BackButton, Brand, ThemeToggle, TopBar } from '../../components/topBar';
import { Input } from '../../components/ui/input';
import { Icon } from '../../components/ui/icon';

export const AuthPage = () => {
	const { login, register } = useAuth();
	const navigate = useNavigate();
	const [isLogin, setIsLogin] = useState(true);
	const [username, setUsername] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			if (isLogin) {
				await login(email, password);
				toast.success('Welcome back!');
				void navigate('/menu');
			} else {
				if (!username.trim()) {
					toast.error('Username is required');
					setLoading(false);
					return;
				}
				await register(username, email, password);
				toast.success('Account created!');
				void navigate('/menu');
			}
		} catch (err: any) {
			toast.error(err.message || 'Authentication failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar leading={<><BackButton to='/' /><Brand className='pl-gutter-xs' /></>} trailing={<ThemeToggle />} />

			<main className='w-full flex-1 flex items-center justify-center px-page-margin-mobile md:px-page-margin py-section'>
				<div className='w-full max-w-md flex flex-col gap-gutter-xl animate-scale-in'>
					{/* Header */}
					<div className='flex flex-col gap-gutter-xs text-center'>
						<h1 className='font-display text-display-lg-mobile md:text-display-lg'>
							{isLogin ? 'Welcome back' : 'Create account'}
						</h1>
						<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>
							{isLogin ? 'Sign in to sync your stats and saves.' : 'Join to track stats across devices.'}
						</p>
					</div>

					{/* Tabs */}
					<div role='tablist' aria-label='Authentication mode' className='grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border'>
						<button
							role='tab'
							aria-selected={isLogin}
							onClick={() => setIsLogin(true)}
							className={`min-h-[44px] rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
								isLogin ? 'bg-accent text-on-accent shadow-sm' : 'text-light-muted dark:text-dark-muted hover:text-light-on-background dark:hover:text-dark-on-background'
							}`}>
							Login
						</button>
						<button
							role='tab'
							aria-selected={!isLogin}
							onClick={() => setIsLogin(false)}
							className={`min-h-[44px] rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
								!isLogin ? 'bg-accent text-on-accent shadow-sm' : 'text-light-muted dark:text-dark-muted hover:text-light-on-background dark:hover:text-dark-on-background'
							}`}>
							Register
						</button>
					</div>

					{/* Form */}
					<form onSubmit={handleSubmit} className='flex flex-col gap-gutter-md'>
						{!isLogin && (
							<Input
								type='text'
								name='username'
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								placeholder='Choose a username'
								label='Username'
								autoComplete='username'
							/>
						)}

						<Input
							type='email'
							name='email'
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder='you@example.com'
							required
							label='Email'
							autoComplete='email'
							inputMode='email'
						/>

						<Input
							type='password'
							name='password'
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							placeholder='At least 6 characters'
							required
							minLength={6}
							label='Password'
							autoComplete={isLogin ? 'current-password' : 'new-password'}
						/>

						<button
							type='submit'
							disabled={loading}
							className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] mt-gutter-xs px-gutter-lg py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta transition-colors duration-state-change ease-state-change hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50'>
							{loading ? 'Please wait...' : isLogin ? 'Login' : 'Create account'}
						</button>
					</form>

					{/* Skip link */}
					<button
						onClick={() => navigate('/menu')}
						className='inline-flex items-center justify-center gap-gutter-xs self-center min-h-[44px] px-gutter-md rounded-md font-label text-label-md text-light-muted dark:text-dark-muted hover:text-light-on-background dark:hover:text-dark-on-background transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
						Continue as guest
						<Icon name='arrow_forward' size={18} />
					</button>
				</div>
			</main>
		</div>
	);
};
