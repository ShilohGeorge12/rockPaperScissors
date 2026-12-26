import { useMycontext } from '../../context';

interface SessionStatsProps {
	isMobile?: boolean;
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
	<div className='flex justify-between items-center rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border px-gutter-md py-gutter-sm'>
		<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>{label}</span>
		<span className='font-headline text-headline-sm tabular-nums'>{children}</span>
	</div>
);

export const SessionStats = ({ isMobile = false }: SessionStatsProps) => {
	const { state } = useMycontext();
	const { sessionStats, powerUp } = state;

	const totalGames = sessionStats.wins + sessionStats.losses + sessionStats.ties;
	const winRate = totalGames > 0 ? ((sessionStats.wins / totalGames) * 100).toFixed(0) : '0';

	// Both the drawer (isMobile) and any standalone use render the same system card.
	void isMobile;

	return (
		<div className='w-full flex flex-col gap-gutter-sm'>
			<Row label='Total games'>{totalGames}</Row>
			<Row label='Win rate'>{winRate}%</Row>
			<Row label='Wins / Losses / Ties'>{sessionStats.wins}/{sessionStats.losses}/{sessionStats.ties}</Row>
			<Row label='Current streak'>{sessionStats.currentStreak}</Row>
			<Row label='Best streak'>{sessionStats.bestStreak}</Row>

			{/* Last 5 results */}
			<div className='rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border px-gutter-md py-gutter-sm'>
				<p className='font-label text-label-sm text-light-muted dark:text-dark-muted mb-gutter-sm'>Last 5 results</p>
				{sessionStats.lastFiveResults.length === 0 ? (
					<p className='font-body text-body-sm text-light-muted dark:text-dark-muted'>No rounds played yet.</p>
				) : (
					<div className='flex gap-gutter-xs'>
						{sessionStats.lastFiveResults.map((result, i) => (
							<span
								key={i}
								className={`flex-1 h-9 flex items-center justify-center rounded-md font-label text-label-md ${
									result === 'win'
										? 'bg-[rgba(22,163,74,0.14)] text-win'
										: result === 'loss'
										? 'bg-[rgba(220,38,38,0.14)] text-lose'
										: 'bg-light-surface dark:bg-dark-surface text-light-muted dark:text-dark-muted'
								}`}>
								{result === 'win' ? 'W' : result === 'loss' ? 'L' : 'T'}
							</span>
						))}
					</div>
				)}
			</div>

			{/* Power-up indicator */}
			{powerUp.active && (
				<div className='rounded-md bg-[rgba(245,158,11,0.12)] border border-accent px-gutter-md py-gutter-sm text-center'>
					<span className='font-label text-label-md text-accent'>Double points active</span>
				</div>
			)}
		</div>
	);
};
