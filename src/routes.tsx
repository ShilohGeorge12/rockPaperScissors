import { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import { LoadingComponent } from './components/loading';

// Lazy-loaded pages
const LandingPage = lazy(() => import('./pages/landing').then((m) => ({ default: m.LandingPage })));
const MenuPage = lazy(() => import('./pages/menu').then((m) => ({ default: m.MenuPage })));
const Round = lazy(() => import('./components/round'));
const Result = lazy(() => import('./components/result'));
const AuthPage = lazy(() => import('./pages/auth').then((m) => ({ default: m.AuthPage })));
const AchievementsPage = lazy(() => import('./pages/achievements').then((m) => ({ default: m.AchievementsPage })));
const TimeAttackPage = lazy(() => import('./pages/timeAttack').then((m) => ({ default: m.TimeAttackPage })));
const TournamentLobby = lazy(() => import('./pages/tournament').then((m) => ({ default: m.TournamentLobby })));
const TournamentView = lazy(() => import('./pages/tournament').then((m) => ({ default: m.TournamentView })));
const MultiplayerLobby = lazy(() => import('./pages/multiplayer').then((m) => ({ default: m.MultiplayerLobby })));

const page = (el: JSX.Element) => <Suspense fallback={<LoadingComponent />}>{el}</Suspense>;

export function AllRoutes() {
	const location = useLocation();
	return (
		<Routes location={location} key={location.pathname}>
			<Route path='/' element={page(<LandingPage />)} />
			<Route path='/menu' element={page(<MenuPage />)} />
			<Route path='/game' element={page(<Round />)} />
			<Route path='/game/results' element={page(<Result />)} />
			<Route path='/auth' element={page(<AuthPage />)} />
			<Route path='/time-attack' element={page(<TimeAttackPage />)} />
			<Route path='/multiplayer' element={page(<MultiplayerLobby />)} />
			<Route path='/tournament' element={page(<TournamentLobby />)} />
			<Route path='/tournament/:tournamentId' element={page(<TournamentView />)} />
			<Route path='/achievements' element={page(<AchievementsPage />)} />
		</Routes>
	);
}
