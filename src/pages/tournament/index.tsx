import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { generateCPUMove } from '../../engine/aiEngine';
import { tournamentService } from '../../service/tournament.service';
import { BackButton, Brand, ThemeToggle, TopBar } from '../../components/topBar';
import { Icon } from '../../components/ui/icon';
import { GestureIcon } from '../../components/ui/gestureIcons';
import { LoadingComponent } from '../../components/loading';
import {
	GameHistoryEntry,
	rockPaperScissors,
	TournamentData as Tournament,
	TournamentMatch as Match,
} from '../../types';

// Render a participant id as a friendly label.
const label = (id: string | null, hostId: string): string => {
	if (!id) return 'TBD';
	if (id === hostId) return 'You';
	if (id.startsWith('bot:')) return id.slice(4);
	return id.slice(0, 8) + '...';
};

const determineWinner = (player: rockPaperScissors, cpu: rockPaperScissors): 'win' | 'loss' | 'tie' => {
	if (player === cpu) return 'tie';
	if ((player === 'Rock' && cpu === 'Scissors') || (player === 'Scissors' && cpu === 'Paper') || (player === 'Paper' && cpu === 'Rock')) return 'win';
	return 'loss';
};

const MOVES: rockPaperScissors[] = ['Rock', 'Paper', 'Scissors'];

const MOVE_BTN =
	'move-btn w-[88px] h-[88px] rounded-full bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border shadow-sm flex flex-col items-center justify-center gap-gutter-xs transition-[transform,border-color,box-shadow] duration-state-change ease-state-change hover:border-accent hover:ring-2 hover:ring-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95';

// ── A single best-of-3 match the human plays against a CPU opponent ──
const MatchPlay = ({ opponentLabel, onResolve }: { opponentLabel: string; onResolve: (didWin: boolean) => void }) => {
	const [history, setHistory] = useState<GameHistoryEntry[]>([]);
	const [myWins, setMyWins] = useState(0);
	const [oppWins, setOppWins] = useState(0);
	const [lastLine, setLastLine] = useState<string | null>(null);
	const [done, setDone] = useState(false);

	const play = (move: rockPaperScissors) => {
		if (done) return;
		const cpu = generateCPUMove('medium', history);
		const result = determineWinner(move, cpu);

		const nextHistory: GameHistoryEntry[] = [
			...history,
			{ round: history.length + 1, playerMove: move, cpuMove: cpu, result, pointsChange: 0, timestamp: new Date() },
		];
		setHistory(nextHistory);

		let mw = myWins;
		let ow = oppWins;
		if (result === 'win') mw++;
		else if (result === 'loss') ow++;
		setMyWins(mw);
		setOppWins(ow);
		setLastLine(`You played ${move}, ${opponentLabel} played ${cpu}. ${result === 'win' ? 'You won' : result === 'loss' ? 'You lost' : 'Tie'} this round.`);

		if (mw >= 2 || ow >= 2) {
			setDone(true);
			setTimeout(() => onResolve(mw >= 2), 700);
		}
	};

	return (
		<div className='rounded-lg bg-light-surface dark:bg-dark-surface border border-accent shadow-soft p-gutter-lg flex flex-col items-center gap-gutter-md'>
			<p className='font-headline text-headline-sm text-center'>Your match vs {opponentLabel}</p>
			<div className='flex items-center gap-gutter-lg'>
				<div className='flex flex-col items-center gap-gutter-xs'>
					<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>You</span>
					<span className='font-display text-headline-lg tabular-nums'>{myWins}</span>
				</div>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Best of 3</span>
				<div className='flex flex-col items-center gap-gutter-xs'>
					<span className='font-label text-label-sm text-light-muted dark:text-dark-muted truncate max-w-[120px]'>{opponentLabel}</span>
					<span className='font-display text-headline-lg tabular-nums'>{oppWins}</span>
				</div>
			</div>

			{lastLine && <p className='font-body text-body-sm text-center text-light-muted dark:text-dark-muted'>{lastLine}</p>}

			{!done && (
				<div className='flex gap-gutter-sm' role='group' aria-label='Move selection'>
					{MOVES.map((m) => (
						<button key={m} type='button' aria-label={`Choose ${m}`} onClick={() => play(m)} className={MOVE_BTN}>
							<GestureIcon move={m} className='w-7 h-7' />
							<span className='font-label text-label-sm'>{m}</span>
						</button>
					))}
				</div>
			)}
			{done && <p className='font-body text-body-sm text-light-muted dark:text-dark-muted'>Recording result...</p>}
		</div>
	);
};

// ── Tournament Lobby ────────────────────────────────────
export const TournamentLobby = () => {
	const navigate = useNavigate();
	const [tournaments, setTournaments] = useState<Tournament[]>([]);
	const [loading, setLoading] = useState(true);
	const [creating, setCreating] = useState(false);
	const [newName, setNewName] = useState('');
	const [newSize, setNewSize] = useState<4 | 8 | 16>(4);

	useEffect(() => {
		tournamentService.listTournaments()
			.then(setTournaments)
			.catch(() => {})
			.finally(() => setLoading(false));
	}, []);

	const handleCreate = async () => {
		if (!newName.trim()) { toast.error('Enter a tournament name'); return; }
		setCreating(true);
		try {
			const t = await tournamentService.create(newName, newSize);
			toast.success('Tournament created!');
			void navigate(`/tournament/${t.tournamentId}`);
		} catch {
			toast.error('Failed to create tournament');
		} finally {
			setCreating(false);
		}
	};

	const completed = tournaments.filter((t) => t.status === 'completed');

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={<><BackButton to='/menu' /><Brand className='pl-gutter-xs' /></>}
				trailing={<ThemeToggle />}
			/>

			<main className='w-full flex-1 px-page-margin-mobile md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg max-w-3xl mx-auto'>
				<div className='flex flex-col gap-gutter-xs'>
					<div className='flex items-center gap-gutter-sm'>
						<Icon name='emoji_events' size={26} className='text-accent' />
						<h1 className='font-headline text-headline-lg'>Tournaments</h1>
					</div>
					<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Remaining spots are filled by CPU bots and your bracket starts right away.</p>
				</div>

				{/* Create new */}
				<section className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-lg flex flex-col gap-gutter-md'>
					<h2 className='font-headline text-headline-sm'>Create tournament</h2>
					<div className='flex flex-col sm:flex-row gap-gutter-md sm:items-end'>
						<div className='flex-1'>
							<label htmlFor='t-name' className='block font-label text-label-md text-light-muted dark:text-dark-muted mb-gutter-sm'>Name</label>
							<input
								id='t-name'
								value={newName}
								onChange={(e) => setNewName(e.target.value)}
								placeholder='My tournament'
								className='flex h-[44px] w-full rounded-md px-gutter-md text-body-md bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border placeholder:text-light-muted dark:placeholder:text-dark-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'
							/>
						</div>
						<div className='sm:w-auto'>
							<span className='block font-label text-label-md text-light-muted dark:text-dark-muted mb-gutter-sm'>Size</span>
							<div role='radiogroup' aria-label='Tournament size' className='grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-full bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border'>
								{([4, 8, 16] as const).map((s) => {
									const active = newSize === s;
									return (
										<button
											key={s}
											role='radio'
											aria-checked={active}
											onClick={() => setNewSize(s)}
											className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-md tabular-nums transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
												active ? 'bg-accent text-on-accent shadow-sm' : 'text-light-muted dark:text-dark-muted hover:text-light-on-background dark:hover:text-dark-on-background'
											}`}>
											{s}
										</button>
									);
								})}
							</div>
						</div>
						<button
							onClick={handleCreate}
							disabled={creating}
							className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50'>
							{creating ? 'Creating...' : 'Create'}
						</button>
					</div>
				</section>

				{/* Recent completed */}
				{completed.length > 0 && (
					<section className='flex flex-col gap-gutter-sm'>
						<h2 className='font-headline text-headline-sm'>Recent results</h2>
						<ul className='flex flex-col gap-gutter-sm'>
							{completed.slice(0, 5).map((t) => (
								<li key={t.tournamentId} className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-md flex items-center justify-between gap-gutter-md'>
									<span className='font-label text-label-md truncate'>{t.name}</span>
									<span className='inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-muted dark:text-dark-muted shrink-0'>
										<Icon name='workspace_premium' size={16} className='text-accent' />
										{t.winner === t.hostId ? 'You' : t.winner?.startsWith('bot:') ? t.winner.slice(4) : t.winner?.slice(0, 8) + '...'}
									</span>
								</li>
							))}
						</ul>
					</section>
				)}

				{loading && <div className='py-gutter-lg'><LoadingComponent /></div>}
			</main>
		</div>
	);
};

// ── Tournament Bracket View ─────────────────────────────
export const TournamentView = () => {
	const { tournamentId = '' } = useParams();
	const [tournament, setTournament] = useState<Tournament | null>(null);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const tournamentRef = useRef<Tournament | null>(null);
	tournamentRef.current = tournament;

	const fetchTournament = () =>
		tournamentService.getTournament(tournamentId)
			.then(setTournament)
			.catch(() => toast.error('Tournament not found'))
			.finally(() => setLoading(false));

	useEffect(() => {
		if (!tournamentId) return;
		void fetchTournament();
		// Poll so bot/opponent progress shows, but pause while the human is
		// mid-match (their match is active) to avoid resetting their play.
		const interval = setInterval(() => {
			const curr = tournamentRef.current;
			if (curr && findMyMatch(curr)) return;
			void fetchTournament();
		}, 5000);
		return () => clearInterval(interval);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tournamentId]);

	// The human's ready, undecided match in the active round.
	const findMyMatch = (t: Tournament): Match | null => {
		if (t.status !== 'in_progress') return null;
		return (
			t.brackets.find(
				(m) => !m.winner && m.player1 && m.player2 && (m.player1 === t.hostId || m.player2 === t.hostId)
			) || null
		);
	};

	const handleResolve = async (match: Match, didWin: boolean) => {
		if (!tournament || submitting) return;
		setSubmitting(true);
		const me = tournament.hostId;
		const opponent = match.player1 === me ? match.player2 : match.player1;
		const winner = didWin ? me : opponent;
		try {
			const updated = await tournamentService.submitMatch(tournament.tournamentId, match.matchId, {
				winner: winner as string,
			});
			setTournament(updated);
			toast[didWin ? 'success' : 'info'](didWin ? 'You advance!' : 'You were knocked out. The bracket plays on.');
		} catch {
			toast.error('Failed to record result');
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) {
		return (
			<div className='min-h-screen flex flex-col'>
				<TopBar leading={<><BackButton to='/tournament' /><Brand className='pl-gutter-xs' /></>} trailing={<ThemeToggle />} />
				<div className='flex-1 py-section'><LoadingComponent /></div>
			</div>
		);
	}
	if (!tournament) {
		return (
			<div className='min-h-screen flex flex-col'>
				<TopBar leading={<><BackButton to='/tournament' /><Brand className='pl-gutter-xs' /></>} trailing={<ThemeToggle />} />
				<main className='flex-1 flex items-center justify-center px-page-margin-mobile'>
					<p className='font-body text-body-lg text-light-muted dark:text-dark-muted'>Tournament not found.</p>
				</main>
			</div>
		);
	}

	const myMatch = findMyMatch(tournament);
	const eliminated =
		tournament.status !== 'completed' &&
		!myMatch &&
		!tournament.brackets.some((m) => !m.winner && (m.player1 === tournament.hostId || m.player2 === tournament.hostId));

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={<><BackButton to='/tournament' /><Brand className='pl-gutter-xs' /></>}
				trailing={<ThemeToggle />}
			/>

			<main className='w-full flex-1 px-page-margin-mobile md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg max-w-3xl mx-auto'>
				<div className='flex flex-col gap-gutter-xs'>
					<h1 className='font-headline text-headline-lg'>{tournament.name}</h1>
					<p className='font-body text-body-sm text-light-muted dark:text-dark-muted capitalize'>
						{tournament.size} players &bull; Round {tournament.currentRound}/{tournament.totalRounds} &bull; {tournament.status.replace('_', ' ')}
					</p>
				</div>

				{/* The human's active match */}
				{myMatch && (
					<MatchPlay
						key={myMatch.matchId}
						opponentLabel={label(myMatch.player1 === tournament.hostId ? myMatch.player2 : myMatch.player1, tournament.hostId)}
						onResolve={(didWin) => handleResolve(myMatch, didWin)}
					/>
				)}

				{eliminated && (
					<div className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-lg text-center'>
						<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>You have been eliminated. The remaining bracket plays out automatically.</p>
					</div>
				)}

				{tournament.status === 'completed' && (
					<div className='rounded-lg bg-light-surface dark:bg-dark-surface border border-accent shadow-soft p-gutter-xl flex flex-col items-center gap-gutter-sm text-center'>
						<Icon name='workspace_premium' size={40} className='text-accent' filled />
						<p className='font-display text-display-lg-mobile'>
							{tournament.winner === tournament.hostId ? 'You won the tournament!' : 'Tournament complete'}
						</p>
						<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Winner: {label(tournament.winner || null, tournament.hostId)}</p>
					</div>
				)}

				{/* Bracket */}
				<div className='flex flex-col gap-gutter-md'>
					{Array.from({ length: tournament.totalRounds }, (_, roundIdx) => {
						const round = roundIdx + 1;
						const roundMatches = tournament.brackets.filter((m) => m.round === round);
						const tag = round === tournament.totalRounds ? 'Final' : round === tournament.totalRounds - 1 ? 'Semifinal' : `Round ${round}`;
						return (
							<section key={round} className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-md flex flex-col gap-gutter-sm'>
								<h3 className='font-label text-label-sm text-light-muted dark:text-dark-muted uppercase tracking-wide'>{tag}</h3>
								<div className='flex flex-col gap-gutter-xs'>
									{roundMatches.map((match) => {
										const p1Won = match.winner && match.winner === match.player1;
										const p2Won = match.winner && match.winner === match.player2;
										return (
											<div key={match.matchId} className='rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border p-gutter-sm flex items-center gap-gutter-sm'>
												<span className={`flex-1 text-right truncate font-label text-label-md ${p1Won ? 'text-accent' : 'text-light-on-background dark:text-dark-on-background'}`}>
													{label(match.player1, tournament.hostId)}
												</span>
												<span className='font-label text-label-sm text-light-muted dark:text-dark-muted px-gutter-xs'>vs</span>
												<span className={`flex-1 text-left truncate font-label text-label-md ${p2Won ? 'text-accent' : 'text-light-on-background dark:text-dark-on-background'}`}>
													{label(match.player2, tournament.hostId)}
												</span>
											</div>
										);
									})}
								</div>
							</section>
						);
					})}
				</div>
			</main>
		</div>
	);
};
