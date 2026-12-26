import { useEffect, useRef } from 'react';

export type SoundType = 'win' | 'lose' | 'tie' | 'click';

/**
 * Owns the game's audio elements and returns a play function. Kept out of the
 * context provider so that provider is only concerned with game state.
 */
export const useGameAudio = (soundEnabled: boolean) => {
	const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

	useEffect(() => {
		if (typeof window === 'undefined') return;
		audioRefs.current = {
			win: new Audio('/sounds/win.mp3'),
			lose: new Audio('/sounds/lose.mp3'),
			tie: new Audio('/sounds/tie.mp3'),
			click: new Audio('/sounds/click.mp3'),
		};
		Object.values(audioRefs.current).forEach((audio) => {
			audio.volume = 0.5;
		});
	}, []);

	const playSound = (type: SoundType) => {
		if (soundEnabled && audioRefs.current[type]) {
			audioRefs.current[type].currentTime = 0;
			audioRefs.current[type].play().catch(() => {
				// Autoplay may be blocked until the first user gesture; ignore.
			});
		}
	};

	return playSound;
};
