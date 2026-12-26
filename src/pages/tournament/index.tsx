import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import rock from '../../assets/images/icon-rock.svg';
import paper from '../../assets/images/icon-paper.svg';
import scissors from '../../assets/images/icon-scissors.svg';
import { generateCPUMove } from '../../engine/aiEngine';
import { tournamentService } from '../../service/tournament.service';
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

const MOVE_ICON: Record<rockPaperScissors, string> = { Rock: rock, Paper: paper, Scissors: scissors };
const MOVE_BORDER: Record<rockPaperScissors, string> = { Rock: 'border-accent-rock', Paper: 'border-accent-paper', Scissors: 'border-accent-scissors' };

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
		setLastLine(`You played ${move}, ${opponentLabel} played ${cpu} — ${result === 'win' ? 'you won' : result === 'loss' ? 'you lost' : 'tie'} this round`);

		if (mw >= 2 || ow >= 2) {
			setDone(true);
			setTimeout(() => onResolve(mw >= 2), 700);
		}
	};

	return (
		<div className='p-4 glass rounded-xl flex flex-col items-center gap-4'>
			<p className='font-bold' style={{ color: 'var(--text-primary)' }}>
				Your match vs {opponentLabel} — best of 3
			</p>
			<div className='flex items-center gap-6'>
				<div className='text-center'>
					<p className='text-xs' style={{ color: 'var(--text-secondary)' }}>You</p>
					<p className='text-2xl font-bold text-green-400'>{myWins}</p>
				</div>
				<span style={{ color: 'var(--text-muted)' }}>vs</span>
				<div className='text-center'>
					<p className='text-xs' style={{ color: 'var(--text-secondary)' }}>{opponentLabel}</p>
					<p className='text-2xl font-bold text-red-400'>{oppWins}</p>
				</div>
			</div>

			{lastLine && <p className='text-sm text-center' style={{ color: 'var(--text-secondary)' }}>{lastLine}</p>}

			{!done && (
				<div className='flex gap-4'>
					{(['Rock', 'Paper', 'Scissors'] as rockPaperScissors[]).map((m) => (
						<motion.button
							key={m}
							whileTap={{ scale: 0.85 }}
							onClick={() => play(m)}
							className={`${MOVE_BORDER[m]} border-[14px] rounded-[50%] p-4 bg-white/80 hover:shadow-2xl transition-all focus:outline-none focus:ring-4 cursor-pointer`}
							aria-label={m}>
							<img src={MOVE_ICON[m]} alt={m} className='w-9 pointer-events-none' />
						</motion.button>
					))}
				</div>
			)}
			{done && <p className='text-sm' style={{ color: 'var(--text-muted)' }}>Recording result...</p>}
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

	return (
		<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className='w-full max-w-2xl mx-auto p-6'>
			<div className='flex items-center justify-between mb-6'>
				<h1 className="text-3xl font-bold " style={{color:'var(--text-primary)'}}>🏆 Tournaments</h1>
				<button onClick={() => navigate('/')} className="inline-flex items-center justify-center px-4 min-h-[44px] text-sm" style={{color:'var(--text-primary)'}}>← Back</button>
			</div>

			{/* Create new */}
			<div className='p-4 glass rounded-xl mb-6'>
				<h3 className="text-lg font-bold mb-1" style={{color:'var(--text-primary)'}}>Create Tournament</h3>
				<p className='text-sm mb-3' style={{color:'var(--text-secondary)'}}>
					Remaining spots are filled by CPU bots and your bracket starts right away.
				</p>
				<div className='flex flex-col sm:flex-row gap-3 sm:items-end'>
					<div className='flex-1'>
						<label className="block text-sm " style={{color:'var(--text-primary)'}}>Name</label>
						<input
							value={newName}
							onChange={(e) => setNewName(e.target.value)}
							placeholder='My Tournament'
							className="w-full px-3 min-h-[44px] rounded-lg glass text-base" style={{color:'var(--text-primary)'}}
						/>
					</div>
					<div>
						<label className="block text-sm " style={{color:'var(--text-primary)'}}>Size</label>
						<select
							value={newSize}
							onChange={(e) => setNewSize(Number(e.target.value) as 4 | 8 | 16)}
							className="w-full sm:w-auto px-3 min-h-[44px] rounded-lg glass text-base" style={{color:'var(--text-primary)'}}>
							<option value={4}>4 Players</option>
							<option value={8}>8 Players</option>
							<option value={16}>16 Players</option>
						</select>
					</div>
					<button
						onClick={handleCreate}
						disabled={creating}
						className="px-4 py-2 rounded-lg font-bold disabled:opacity-50 min-h-[44px]" style={{background:'var(--accent-strong)',color:'#fff'}}>
						{creating ? 'Creating...' : 'Create'}
					</button>
				</div>
			</div>

			{/* Recent completed */}
			{tournaments.filter((t) => t.status === 'completed').length > 0 && (
				<>
					<h3 className="text-lg font-bold mb-2" style={{color:'var(--text-primary)'}}>Recent Results</h3>
					<div className='space-y-3'>
						{tournaments.filter((t) => t.status === 'completed').slice(0, 5).map((t) => (
							<div key={t.tournamentId} className='p-4 glass rounded-xl opacity-70'>
								<p className="font-bold " style={{color:'var(--text-primary)'}}>{t.name}</p>
								<p className='text-sm text-yellow-400'>
									👑 Winner: {t.winner === t.hostId ? 'You' : t.winner?.startsWith('bot:') ? t.winner.slice(4) : t.winner?.slice(0, 8) + '...'}
								</p>
							</div>
						))}
					</div>
				</>
			)}

			{loading && <p className="mt-4" style={{color:'var(--text-secondary)'}}>Loading...</p>}
		</motion.div>
	);
};

// ── Tournament Bracket View ─────────────────────────────
export const TournamentView = () => {
	const navigate = useNavigate();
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
			toast[didWin ? 'success' : 'info'](didWin ? 'You advance!' : 'You were knocked out — bracket plays on.');
		} catch {
			toast.error('Failed to record result');
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) return <p className="p-6" style={{color:'var(--text-primary)'}}>Loading tournament...</p>;
	if (!tournament) return <p className="p-6" style={{color:'var(--text-primary)'}}>Tournament not found</p>;

	const myMatch = findMyMatch(tournament);
	const eliminated =
		tournament.status !== 'completed' &&
		!myMatch &&
		!tournament.brackets.some((m) => !m.winner && (m.player1 === tournament.hostId || m.player2 === tournament.hostId));

	return (
		<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className='w-full max-w-3xl mx-auto p-6'>
			<div className='flex items-center justify-between mb-6'>
				<div>
					<h1 className="text-2xl font-bold " style={{color:'var(--text-primary)'}}>{tournament.name}</h1>
					<p style={{color:'var(--text-secondary)'}}>
						{tournament.size} players • Round {tournament.currentRound}/{tournament.totalRounds} • {tournament.status}
					</p>
				</div>
				<button onClick={() => navigate('/tournament')} className="inline-flex items-center justify-center px-4 min-h-[44px] text-sm" style={{color:'var(--text-primary)'}}>← Lobby</button>
			</div>

			{/* The human's active match */}
			{myMatch && (
				<div className='mb-6'>
					<MatchPlay
						key={myMatch.matchId}
						opponentLabel={label(myMatch.player1 === tournament.hostId ? myMatch.player2 : myMatch.player1, tournament.hostId)}
						onResolve={(didWin) => handleResolve(myMatch, didWin)}
					/>
				</div>
			)}

			{eliminated && (
				<div className='mb-6 p-4 glass rounded-xl text-center'>
					<p style={{color:'var(--text-secondary)'}}>You have been eliminated. The remaining bracket plays out automatically.</p>
				</div>
			)}

			{tournament.status === 'completed' && (
				<div className='mb-6 text-center py-6 glass rounded-xl'>
					<p className='text-4xl mb-2'>👑</p>
					<p className='text-2xl font-bold text-yellow-400'>
						{tournament.winner === tournament.hostId ? 'You won the tournament!' : 'Tournament Complete'}
					</p>
					<p style={{color:'var(--text-secondary)'}}>Winner: {label(tournament.winner || null, tournament.hostId)}</p>
				</div>
			)}

			{/* Bracket */}
			<div className='space-y-4'>
				{Array.from({ length: tournament.totalRounds }, (_, roundIdx) => {
					const round = roundIdx + 1;
					const roundMatches = tournament.brackets.filter((m) => m.round === round);
					return (
						<div key={round} className='p-4 glass rounded-xl'>
							<h3 className="text-sm font-bold mb-2" style={{color:'var(--text-primary)'}}>
								Round {round} {round === tournament.totalRounds ? '(Final)' : round === tournament.totalRounds - 1 ? '(Semi)' : ''}
							</h3>
							<div className='space-y-2'>
								{roundMatches.map((match) => {
									const p1Won = match.winner && match.winner === match.player1;
									const p2Won = match.winner && match.winner === match.player2;
									return (
										<div key={match.matchId} className='p-3 glass rounded-lg flex justify-between items-center'>
											<div className={'flex-1 text-right ' + (p1Won ? 'font-bold text-yellow-400' : '')} style={!p1Won ? {color:'var(--text-primary)'} : undefined}>
												{label(match.player1, tournament.hostId)}
											</div>
											<div className="px-4 text-xs " style={{color:'var(--text-muted)'}}>VS</div>
											<div className={'flex-1 text-left ' + (p2Won ? 'font-bold text-yellow-400' : '')} style={!p2Won ? {color:'var(--text-primary)'} : undefined}>
												{label(match.player2, tournament.hostId)}
											</div>
										</div>
									);
								})}
							</div>
						</div>
					);
				})}
			</div>
		</motion.div>
	);
};
