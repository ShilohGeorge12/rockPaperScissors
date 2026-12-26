import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { achievementService } from '../../service/achievement.service';
import { BackButton, Brand, ThemeToggle, TopBar } from '../../components/topBar';
import { Icon } from '../../components/ui/icon';
import { LoadingComponent } from '../../components/loading';
import { AchievementItem as Achievement } from '../../types';

export const AchievementsPage = () => {
	const [achievements, setAchievements] = useState<Achievement[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchAchievements = async () => {
			try {
				const data = await achievementService.getAll();
				setAchievements(data);
				const checkResult = await achievementService.checkAndUnlock();
				if (checkResult.newlyUnlocked.length > 0) {
					for (const a of checkResult.newlyUnlocked) {
						toast.success(a.icon + ' Achievement Unlocked: ' + a.name + '!');
					}
					const updated = await achievementService.getAll();
					setAchievements(updated);
				}
			} catch {
				// Backend may not be running
			} finally {
				setLoading(false);
			}
		};
		void fetchAchievements();
	}, []);

	const unlockedCount = achievements.filter((a) => a.unlocked).length;
	const pct = achievements.length > 0 ? Math.round((unlockedCount / achievements.length) * 100) : 0;

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={<><BackButton to='/menu' /><Brand className='pl-gutter-xs' /></>}
				trailing={<ThemeToggle />}
			/>

			<main className='w-full flex-1 px-page-margin-mobile md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg'>
				{/* Header */}
				<div className='flex flex-col gap-gutter-xs'>
					<div className='flex items-center gap-gutter-sm'>
						<Icon name='military_tech' size={26} className='text-accent' />
						<h1 className='font-headline text-headline-lg'>Achievements</h1>
					</div>
					<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>
						Unlock badges by playing across every mode.
					</p>
				</div>

				{/* Progress */}
				<section className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-lg flex flex-col gap-gutter-sm'>
					<div className='flex items-center justify-between gap-gutter-sm'>
						<span className='font-label text-label-md'>{unlockedCount} of {achievements.length} unlocked</span>
						<span className='font-label text-label-md tabular-nums text-light-muted dark:text-dark-muted'>{pct}%</span>
					</div>
					<div
						className='w-full h-2 rounded-full bg-light-background dark:bg-dark-background overflow-hidden'
						role='progressbar'
						aria-valuenow={pct}
						aria-valuemin={0}
						aria-valuemax={100}>
						<div
							className='h-full rounded-full bg-accent transition-[width] duration-surface-enter ease-surface-enter'
							style={{ width: pct + '%' }}
						/>
					</div>
				</section>

				{/* Grid */}
				{loading ? (
					<div className='py-section'><LoadingComponent /></div>
				) : achievements.length === 0 ? (
					<p className='font-body text-body-md text-light-muted dark:text-dark-muted py-section text-center'>
						No achievements available. Start playing to unlock them.
					</p>
				) : (
					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md'>
						{achievements.map((ach) => (
							<article
								key={ach._id}
								className={`rounded-lg p-gutter-lg flex items-start gap-gutter-md bg-light-surface dark:bg-dark-surface border transition-colors duration-state-change ease-state-change ${
									ach.unlocked ? 'border-accent shadow-soft' : 'border-light-border dark:border-dark-border opacity-70'
								}`}>
								<span
									className={`shrink-0 w-11 h-11 rounded-md flex items-center justify-center text-2xl ${
										ach.unlocked ? 'bg-[rgba(245,158,11,0.12)]' : 'bg-light-background dark:bg-dark-background grayscale'
									}`}
									aria-hidden='true'>
									{ach.icon}
								</span>
								<div className='min-w-0 flex flex-col gap-gutter-xs'>
									<div className='flex items-center gap-gutter-sm'>
										<h2 className='font-headline text-headline-sm truncate'>{ach.name}</h2>
										{ach.unlocked && <Icon name='check_circle' size={18} className='text-accent shrink-0' filled />}
									</div>
									<p className='font-body text-body-sm text-light-muted dark:text-dark-muted'>{ach.description}</p>
									{ach.unlocked && ach.unlockedAt && (
										<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>
											Unlocked {new Date(ach.unlockedAt).toLocaleDateString()}
										</span>
									)}
								</div>
							</article>
						))}
					</div>
				)}
			</main>
		</div>
	);
};
