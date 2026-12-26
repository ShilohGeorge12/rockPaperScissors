import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { toast } from 'react-toastify';

import { BackButton, Brand, ThemeToggle, TopBar } from '../../components/topBar';
import { Icon } from '../../components/ui/icon';
import { GestureIcon } from '../../components/ui/gestureIcons';
import { SOCKET_URL } from '../../service/apiClient';
import { statsService } from '../../service/stats.service';
import { GameResult, MultiplayerRoom as Room, MultiplayerRoundResult as RoundResult, rockPaperScissors } from '../../types';

type RoomState = 'lobby' | 'waiting' | 'playing' | 'finished';
type MatchMode = 'bestOf3' | 'bestOf5';

const MOVES: rockPaperScissors[] = ['Rock', 'Paper', 'Scissors'];

const MOVE_BTN =
	'move-btn w-[104px] h-[104px] xs:w-[120px] xs:h-[120px] rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-sm flex flex-col items-center justify-center gap-gutter-sm transition-[transform,border-color,box-shadow] duration-state-change ease-state-change hover:border-accent hover:ring-2 hover:ring-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95';

// ── Lobby ───────────────────────────────────────────────
export const MultiplayerLobby = () => {
	const socketRef = useRef<Socket | null>(null);
	// Credentials for reconnecting to the current room after a dropped socket.
	const playerTokenRef = useRef<string | null>(null);
	const roomIdRef = useRef<string | null>(null);
	// Current player's role, kept in a ref so socket handlers read fresh values.
	const roleRef = useRef<'host' | 'guest' | null>(null);

	const [roomState, setRoomState] = useState<RoomState>('lobby');
	const [playerName, setPlayerName] = useState('');
	const [roomId, setRoomId] = useState('');
	const [matchMode, setMatchMode] = useState<MatchMode>('bestOf3');
	const [room, setRoom] = useState<Room | null>(null);
	const [lastResult, setLastResult] = useState<RoundResult | null>(null);
	const [myMove, setMyMove] = useState<string | null>(null);

	const [isHost, setIsHost] = useState(false);
	const [winnerName, setWinnerName] = useState<string | null>(null);

	useEffect(() => {
		const socket = io(SOCKET_URL);
		socketRef.current = socket;

		// After an unexpected drop, Socket.IO reconnects with a new id; rejoin the
		// room using the stored token so the match can continue.
		socket.on('connect', () => {
			if (playerTokenRef.current && roomIdRef.current) {
				socket.emit('rejoin_room', { roomId: roomIdRef.current, playerToken: playerTokenRef.current });
			}
		});

		socket.on('room_created', ({ roomId: id, room: r, playerToken }) => {
			setRoom(r);
			setRoomState('waiting');
			setIsHost(true);
			setRoomId(id);
			playerTokenRef.current = playerToken;
			roomIdRef.current = id;
			roleRef.current = 'host';
			toast.info(`Room ${id} created! Share the code with a friend.`);
		});

		socket.on('room_joined', ({ roomId: id, room: r, playerToken }) => {
			setRoom(r);
			setRoomState('playing');
			setIsHost(false);
			playerTokenRef.current = playerToken;
			roomIdRef.current = id ?? r?.roomId ?? roomIdRef.current;
			roleRef.current = 'guest';
		});

		socket.on('rejoined', ({ room: r, role }) => {
			setRoom(r);
			setIsHost(role === 'host');
			roleRef.current = role;
			setRoomState(r.status === 'finished' ? 'finished' : r.status === 'waiting' ? 'waiting' : 'playing');
			toast.success('Reconnected to your match');
		});

		socket.on('game_start', ({ room: r }) => {
			setRoom(r);
			setRoomState('playing');
			setLastResult(null);
			setMyMove(null);
		});

		socket.on('round_result', (result: RoundResult) => {
			setLastResult(result);
			setMyMove(null);
			// Record this player's round into their stats (also drives achievements).
			const role = roleRef.current;
			if (role) {
				const myMove = (role === 'host' ? result.hostMove : result.guestMove) as rockPaperScissors;
				let outcome: GameResult;
				if (result.winner === 'tie') outcome = 'tie';
				else outcome = (result.winner === 'player1') === (role === 'host') ? 'win' : 'loss';
				const points = outcome === 'win' ? 2 : outcome === 'loss' ? -2 : 0;
				statsService.updateStats(outcome, myMove, points).catch(() => {});
			}
		});

		socket.on('game_over', ({ winnerName: name }) => {
			setWinnerName(name);
			setRoomState('finished');
		});

		socket.on('opponent_disconnected', ({ leaverName }) => {
			toast.warning(`${leaverName || 'Opponent'} disconnected, waiting for them to reconnect...`);
		});

		socket.on('opponent_reconnected', () => {
			toast.success('Opponent reconnected');
		});

		socket.on('opponent_left', ({ leaverName }) => {
			toast.warning(`${leaverName || 'Opponent'} left the game`);
			setRoomState('lobby');
			setRoom(null);
			playerTokenRef.current = null;
			roomIdRef.current = null;
			roleRef.current = null;
		});

		socket.on('error', ({ message }) => {
			toast.error(message);
		});

		return () => { socket.disconnect(); };
	}, []);

	const createRoom = () => {
		if (!playerName.trim()) { toast.error('Enter your name'); return; }
		socketRef.current?.emit('create_room', { playerName, matchMode });
	};

	const joinRoom = () => {
		if (!playerName.trim()) { toast.error('Enter your name'); return; }
		if (!roomId.trim()) { toast.error('Enter room code'); return; }
		socketRef.current?.emit('join_room', { roomId: roomId.toUpperCase(), playerName });
	};

	const makeMove = (move: string) => {
		setMyMove(move);
		socketRef.current?.emit('make_move', { move });
	};

	const rematch = () => {
		socketRef.current?.emit('rematch');
		setWinnerName(null);
	};

	const leaveRoom = () => {
		socketRef.current?.emit('leave_room');
		setRoomState('lobby');
		setRoom(null);
		playerTokenRef.current = null;
		roomIdRef.current = null;
		roleRef.current = null;
	};

	const shell = (children: React.ReactNode, backTo: string | (() => void)) => (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={
					typeof backTo === 'string'
						? <><BackButton to={backTo} /><Brand className='pl-gutter-xs' /></>
						: <><button onClick={backTo} aria-label='Leave room' className='inline-flex items-center justify-center w-[44px] h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'><Icon name='close' /></button><Brand className='pl-gutter-xs' /></>
				}
				center={<span className='font-headline text-headline-sm'>Multiplayer</span>}
				trailing={<ThemeToggle />}
			/>
			{children}
		</div>
	);

	// ── Lobby UI ──
	if (roomState === 'lobby') {
		return shell(
			<main className='w-full flex-1 flex items-center justify-center px-page-margin-mobile md:px-page-margin py-section'>
				<div className='w-full max-w-md flex flex-col gap-gutter-xl animate-scale-in'>
					<div className='flex flex-col gap-gutter-xs'>
						<div className='flex items-center gap-gutter-sm'>
							<Icon name='group' size={26} className='text-accent' />
							<h1 className='font-headline text-headline-lg'>Multiplayer</h1>
						</div>
						<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Challenge a friend in real time. Create a room and share the code.</p>
					</div>

					<div className='flex flex-col gap-gutter-md'>
						<div className='w-full'>
							<label htmlFor='mp-name' className='block font-label text-label-md text-light-muted dark:text-dark-muted mb-gutter-sm'>Your name</label>
							<input
								id='mp-name'
								value={playerName}
								onChange={(e) => setPlayerName(e.target.value)}
								placeholder='Enter your name'
								className='flex h-[44px] w-full rounded-md px-gutter-md text-body-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border placeholder:text-light-muted dark:placeholder:text-dark-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'
							/>
						</div>

						<div className='w-full'>
							<span className='block font-label text-label-md text-light-muted dark:text-dark-muted mb-gutter-sm'>Match mode</span>
							<div role='radiogroup' aria-label='Match mode' className='grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border'>
								{(['bestOf3', 'bestOf5'] as MatchMode[]).map((m) => {
									const active = matchMode === m;
									return (
										<button
											key={m}
											role='radio'
											aria-checked={active}
											onClick={() => setMatchMode(m)}
											className={`min-h-[44px] rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
												active ? 'bg-accent text-on-accent shadow-sm' : 'text-light-muted dark:text-dark-muted hover:text-light-on-background dark:hover:text-dark-on-background'
											}`}>
											{m === 'bestOf5' ? 'Best of 5' : 'Best of 3'}
										</button>
									);
								})}
							</div>
						</div>

						<button
							onClick={createRoom}
							className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99]'>
							<Icon name='add' />
							Create room
						</button>
					</div>

					<div className='flex items-center gap-gutter-md'>
						<span className='h-px flex-1 bg-light-border dark:bg-dark-border' />
						<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>or join existing</span>
						<span className='h-px flex-1 bg-light-border dark:bg-dark-border' />
					</div>

					<div className='flex flex-col sm:flex-row gap-gutter-sm'>
						<input
							value={roomId}
							onChange={(e) => setRoomId(e.target.value.toUpperCase())}
							placeholder='Room code'
							maxLength={6}
							aria-label='Room code'
							className='flex-1 h-[44px] rounded-md px-gutter-md text-body-md tracking-[0.2em] uppercase bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border placeholder:text-light-muted dark:placeholder:text-dark-muted placeholder:tracking-normal placeholder:normal-case transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'
						/>
						<button
							onClick={joinRoom}
							className='inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border font-label text-label-lg hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99]'>
							Join
						</button>
					</div>
				</div>
			</main>,
			'/menu'
		);
	}

	// ── Waiting UI ──
	if (roomState === 'waiting' && room) {
		return shell(
			<main className='w-full flex-1 flex items-center justify-center px-page-margin-mobile md:px-page-margin py-section'>
				<div className='w-full max-w-md flex flex-col items-center gap-gutter-xl text-center animate-scale-in'>
					<div className='flex flex-col gap-gutter-xs'>
						<h1 className='font-headline text-headline-lg'>Room created</h1>
						<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Share this code with a friend to start.</p>
					</div>
					<div className='w-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-xl flex flex-col gap-gutter-sm items-center'>
						<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Room code</span>
						<span className='font-display text-display-lg-mobile md:text-display-lg text-accent tracking-[0.2em]'>{room.roomId}</span>
					</div>
					<div className='flex items-center gap-gutter-sm font-body text-body-md text-light-muted dark:text-dark-muted'>
						<Icon name='hourglass_empty' size={18} className='animate-spin' />
						Waiting for opponent...
					</div>
					<button
						onClick={leaveRoom}
						className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-transparent text-lose border border-red-500/40 hover:bg-red-500/10 font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
						Cancel and leave
					</button>
				</div>
			</main>,
			leaveRoom
		);
	}

	// ── Playing / Finished UI ──
	if ((roomState === 'playing' || roomState === 'finished') && room) {
		const opponentName = isHost ? (room.guestName || 'Opponent') : room.hostName;
		const myWins = isHost ? room.hostWins : room.guestWins;
		const oppWins = isHost ? room.guestWins : room.hostWins;
		const iWonLast = lastResult && (lastResult.winner === 'player1') === isHost;

		return shell(
			<main className='w-full flex-1 flex flex-col items-center justify-center px-page-margin-mobile md:px-page-margin py-gutter-xl gap-gutter-xl'>
				{/* Scoreboard */}
				<div className='w-full max-w-lg grid grid-cols-3 items-center gap-gutter-sm'>
					<div className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-md flex flex-col items-center gap-gutter-xs'>
						<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>You</span>
						<span className='font-display text-headline-lg tabular-nums'>{myWins}</span>
					</div>
					<div className='flex flex-col items-center gap-gutter-xs'>
						<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Round {room.currentRound}</span>
						<span className='inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-accent text-on-accent font-label text-label-sm'>{room.matchMode === 'bestOf5' ? 'Best of 5' : 'Best of 3'}</span>
					</div>
					<div className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-md flex flex-col items-center gap-gutter-xs'>
						<span className='font-label text-label-sm text-light-muted dark:text-dark-muted truncate max-w-full'>{opponentName}</span>
						<span className='font-display text-headline-lg tabular-nums'>{oppWins}</span>
					</div>
				</div>

				{/* Last round result */}
				{lastResult && roomState === 'playing' && (
					<div className='flex flex-col items-center gap-gutter-xs text-center animate-scale-in'>
						<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Last round: {lastResult.hostMove} vs {lastResult.guestMove}</span>
						<span className={`font-headline text-headline-md ${lastResult.winner === 'tie' ? 'text-light-muted dark:text-dark-muted' : iWonLast ? 'text-accent' : 'text-lose'}`}>
							{lastResult.winner === 'tie' ? 'Tie' : iWonLast ? 'You won the round' : 'Opponent won the round'}
						</span>
					</div>
				)}

				{/* Game over */}
				{roomState === 'finished' && winnerName && (
					<div className='w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface border border-accent shadow-soft p-gutter-xl flex flex-col items-center gap-gutter-md text-center animate-scale-in'>
						<Icon name='emoji_events' size={40} className='text-accent' filled />
						<h2 className='font-display text-display-lg-mobile'>{winnerName === playerName ? 'You win!' : `${winnerName} wins!`}</h2>
						<div className='flex flex-col sm:flex-row gap-gutter-sm w-full sm:w-auto'>
							<button onClick={rematch} className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99]'>
								<Icon name='replay' /> Rematch
							</button>
							<button onClick={leaveRoom} className='inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border font-label text-label-lg hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
								Leave
							</button>
						</div>
					</div>
				)}

				{/* Move buttons */}
				{roomState === 'playing' && !myMove && (
					<div className='flex flex-col items-center gap-gutter-md'>
						<p className='font-headline text-headline-sm'>Choose your move</p>
						<div className='flex gap-gutter-md' role='group' aria-label='Move selection'>
							{MOVES.map((m) => (
								<button key={m} type='button' aria-label={`Choose ${m}`} onClick={() => makeMove(m)} className={MOVE_BTN}>
									<GestureIcon move={m} className='w-9 h-9' />
									<span className='font-label text-label-md'>{m}</span>
								</button>
							))}
						</div>
					</div>
				)}

				{myMove && roomState === 'playing' && (
					<div className='flex items-center gap-gutter-sm font-body text-body-md text-light-muted dark:text-dark-muted'>
						<Icon name='hourglass_empty' size={18} className='animate-spin' />
						Waiting for opponent...
					</div>
				)}
			</main>,
			leaveRoom
		);
	}

	return null;
};
