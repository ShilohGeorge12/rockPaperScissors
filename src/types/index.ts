// src/types/index.ts - Add GameHistoryEntry and update State
export type Rock = 'Rock';
export type Paper = 'Paper';
export type Scissors = 'Scissors';
export type rockPaperScissors = Rock | Paper | Scissors;
export type userPicked = rockPaperScissors | 'play';
export type housePicked = rockPaperScissors | 'play';
export type choices = [Rock, Paper, Scissors];
export type Difficulty = 'easy' | 'medium' | 'hard';
export type MatchType = 'single' | 'bestOf3' | 'bestOf5';
export type Theme = 'dark' | 'light';

// Game result types
export type GameResult = 'win' | 'loss' | 'tie';

// Power-up types
export type PowerUpType = 'doublePoints' | 'shield' | 'peek' | null;

export interface PowerUp {
	type: PowerUpType;
	active: boolean;
	roundsLeft: number;
}

// ADD THIS - Game History Entry
export interface GameHistoryEntry {
	round: number;
	playerMove: rockPaperScissors;
	cpuMove: rockPaperScissors;
	result: GameResult;
	pointsChange: number;
	timestamp: Date;
}

// Payload used to restore a previously saved game
export interface LoadedGame {
	matchType: MatchType;
	difficulty: Difficulty;
	theme: Theme;
	score: number;
	playerWins: number;
	cpuWins: number;
	roundsPlayed: number;
	gameHistory: GameHistoryEntry[];
	sessionStats: SessionStats;
}

// Context Action Types
export type contextActions =
	| { type: 'user_picked'; payload: { userPicked: rockPaperScissors; housePicked: rockPaperScissors; pointsEarned: number } }
	| { type: 'view_rules_open'; payload: { open: true } }
	| { type: 'view_rules_close'; payload: { close: false } }
	| { type: 'set_match_type'; payload: MatchType }
	| { type: 'set_difficulty'; payload: Difficulty }
	| { type: 'set_theme'; payload: Theme }
	| { type: 'toggle_sound' }
	| { type: 'reset_game' }
	| { type: 'load_game'; payload: LoadedGame }
	| { type: 'award_power_up'; payload: PowerUpType }
	| { type: 'use_power_up' };

// Move Statistics (for current session only)
export interface MoveStats {
	wins: number;
	losses: number;
	ties: number;
	usage: number;
}

export interface SessionStats {
	wins: number;
	losses: number;
	ties: number;
	currentStreak: number;
	bestStreak: number;
	lastFiveResults: GameResult[];
	moveStats: {
		Rock: MoveStats;
		Paper: MoveStats;
		Scissors: MoveStats;
	};
}

export interface State {
	score: number;
	userPicked: userPicked;
	housePicked: housePicked;
	viewRules: boolean;
	matchType: MatchType;
	difficulty: Difficulty;
	theme: Theme;
	soundEnabled: boolean;
	playerWins: number;
	cpuWins: number;
	roundsPlayed: number;
	powerUp: PowerUp;
	sessionStats: SessionStats;
	gameHistory: GameHistoryEntry[];
	lastPointsChange: number;
	lastResult: GameResult | null;
}

export interface context {
	state: State;
}

export type ReducerType = (state: State, action: contextActions) => State;

// ── Shared API / domain shapes (used across pages & services) ──────────
export interface AuthUser {
	id: string;
	username: string;
	email: string;
	avatar: string;
	createdAt: string;
}

export interface TournamentMatch {
	matchId: string;
	round: number;
	player1: string | null;
	player2: string | null;
	winner: string | null;
}

export interface TournamentData {
	tournamentId: string;
	name: string;
	hostId: string;
	participants: string[];
	size: number;
	currentRound: number;
	totalRounds: number;
	brackets: TournamentMatch[];
	status: 'waiting' | 'in_progress' | 'completed';
	winner?: string;
}

export interface MultiplayerRoom {
	roomId: string;
	hostId: string;
	guestId: string | null;
	hostName: string;
	guestName: string | null;
	matchMode: 'bestOf3' | 'bestOf5';
	hostWins: number;
	guestWins: number;
	neededWins: number;
	currentRound: number;
	status: string;
}

export interface MultiplayerRoundResult {
	round: number;
	hostMove: string;
	guestMove: string;
	winner: 'player1' | 'player2' | 'tie';
	hostWins: number;
	guestWins: number;
}

export interface AchievementItem {
	_id: string;
	name: string;
	description: string;
	icon: string;
	condition: string;
	threshold: number;
	unlocked: boolean;
	unlockedAt: string | null;
}

export interface GameStatsData {
	sessionId: string;
	displayName?: string;
	totalGames: number;
	totalWins: number;
	totalLosses: number;
	totalTies: number;
	totalPoints: number;
	winStreak: number;
	longestWinStreak: number;
	moveStats: {
		Rock: MoveStats;
		Paper: MoveStats;
		Scissors: MoveStats;
	};
	lastFiveResults: GameResult[];
	lastPlayed: string;
}

export interface LeaderboardEntry {
	sessionId: string;
	totalWins: number;
	totalPoints: number;
	totalGames: number;
	longestWinStreak: number;
	displayName?: string | null;
	avatar?: string;
}

export interface TimeAttackEntry {
	userId?: string;
	score: number;
	totalRounds: number;
	avgReactionTime: number;
	bonusPoints: number;
	completedAt: string;
}

export interface AchievementCheckResult {
	newlyUnlocked: { name: string; icon: string; description: string }[];
	totalUnlocked: number;
}

export interface AchievementSummary {
	total: number;
	unlocked: number;
}

export interface SaveSlotData {
	_id: string;
	userId: string;
	saveName: string;
	matchType: MatchType;
	difficulty: Difficulty;
	theme: Theme;
	score: number;
	playerWins: number;
	cpuWins: number;
	roundsPlayed: number;
	gameHistory: GameHistoryEntry[];
	sessionStats: SessionStats;
	isActive: boolean;
	completed: boolean;
	lastPlayed: string;
	createdAt: string;
	updatedAt: string;
}
