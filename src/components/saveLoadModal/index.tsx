import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

import { useMycontext } from '../../context';
import { saveService } from '../../service/save.service';
import { SaveSlotData } from '../../types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Icon } from '../ui/icon';

const PANEL =
	'rounded-lg bg-light-background dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft w-[90%] max-w-md p-gutter-xl cursor-default';

const matchLabel = (t: string) => (t === 'single' ? 'Single round' : t === 'bestOf3' ? 'Best of 3' : 'Best of 5');

// Save Modal
interface SaveModalProps {
	onClose: () => void;
}

export const SaveModal = ({ onClose }: SaveModalProps) => {
	const { state } = useMycontext();
	const [saveName, setSaveName] = useState('');
	const [saving, setSaving] = useState(false);

	const handleSave = async () => {
		setSaving(true);
		try {
			const name = saveName.trim() || ('Save ' + new Date().toLocaleDateString());
			await saveService.saveGame({
				saveName: name,
				matchType: state.matchType,
				difficulty: state.difficulty,
				theme: state.theme,
				score: state.score,
				playerWins: state.playerWins,
				cpuWins: state.cpuWins,
				roundsPlayed: state.roundsPlayed,
				gameHistory: state.gameHistory,
				sessionStats: state.sessionStats,
				isActive: true,
				completed: false,
			});
			toast.success('Game saved!');
			onClose();
		} catch {
			toast.error('Failed to save game');
		} finally {
			setSaving(false);
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0, scale: 0.96 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.96 }}
			transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
			onClick={(e) => e.stopPropagation()}
			role='dialog'
			aria-modal='true'
			aria-label='Save game'
			className={PANEL}>
			<div className='flex items-center gap-gutter-sm mb-gutter-md'>
				<Icon name='save' className='text-accent' />
				<h3 className='font-headline text-headline-md'>Save game</h3>
			</div>

			<div className='mb-gutter-md rounded-md bg-light-surface dark:bg-dark-background border border-light-border dark:border-dark-border p-gutter-md flex flex-col gap-gutter-xs'>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Current game</span>
				<span className='font-headline text-headline-sm tabular-nums'>Score {state.score} &middot; Round {state.roundsPlayed}</span>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted capitalize'>{matchLabel(state.matchType)} &middot; {state.difficulty}</span>
			</div>

			<Input
				label='Save name'
				type='text'
				value={saveName}
				onChange={(e) => setSaveName(e.target.value)}
				placeholder='My save...'
				className='mb-gutter-md'
			/>

			<div className='flex gap-gutter-sm justify-end'>
				<Button variant='secondary' size='md' onClick={onClose}>Cancel</Button>
				<Button size='md' onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
			</div>
		</motion.div>
	);
};

// Load Modal
interface LoadModalProps {
	onClose: () => void;
	onLoad: (saveData: SaveSlotData) => void;
}

export const LoadModal = ({ onClose, onLoad }: LoadModalProps) => {
	const [saves, setSaves] = useState<SaveSlotData[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchSaves = async () => {
			try {
				const data = await saveService.getSaves();
				setSaves(data);
			} catch {
				toast.error('Failed to load saves');
			} finally {
				setLoading(false);
			}
		};
		void fetchSaves();
	}, []);

	const handleLoad = async (saveId: string) => {
		try {
			const data = await saveService.getSave(saveId);
			onLoad(data);
			toast.success('Game loaded!');
			onClose();
		} catch {
			toast.error('Failed to load game');
		}
	};

	const handleDelete = async (saveId: string) => {
		try {
			await saveService.deleteSave(saveId);
			setSaves(saves.filter((s) => s._id !== saveId));
			toast.success('Save deleted');
		} catch {
			toast.error('Failed to delete save');
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0, scale: 0.96 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.96 }}
			transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
			onClick={(e) => e.stopPropagation()}
			role='dialog'
			aria-modal='true'
			aria-label='Load game'
			className={`${PANEL} max-h-[80vh] flex flex-col`}>
			<div className='flex items-center gap-gutter-sm mb-gutter-md'>
				<Icon name='folder_open' className='text-accent' />
				<h3 className='font-headline text-headline-md'>Load game</h3>
			</div>

			<div className='flex-1 overflow-y-auto flex flex-col gap-gutter-sm'>
				{loading ? (
					<p className='text-center py-gutter-xl font-body text-body-md text-light-muted dark:text-dark-muted'>Loading saves...</p>
				) : saves.length === 0 ? (
					<p className='text-center py-gutter-xl font-body text-body-md text-light-muted dark:text-dark-muted'>No saves found.</p>
				) : (
					saves.map((save) => (
						<div
							key={save._id}
							className='rounded-md bg-light-surface dark:bg-dark-background border border-light-border dark:border-dark-border p-gutter-md flex justify-between items-center gap-gutter-sm'>
							<div className='flex-1 min-w-0'>
								<p className='font-label text-label-md truncate'>{save.saveName}</p>
								<p className='font-body text-body-sm text-light-muted dark:text-dark-muted capitalize'>Score {save.score} &middot; {save.roundsPlayed} rounds &middot; {save.difficulty}</p>
								<p className='font-label text-label-sm text-light-muted dark:text-dark-muted'>{new Date(save.updatedAt).toLocaleDateString()}</p>
							</div>
							<div className='flex gap-gutter-xs shrink-0'>
								<Button size='sm' onClick={() => handleLoad(save._id)}>Load</Button>
								<Button size='sm' variant='destructive' onClick={() => handleDelete(save._id)}>Delete</Button>
							</div>
						</div>
					))
				)}
			</div>

			<Button variant='secondary' size='md' onClick={onClose} block className='mt-gutter-md'>Close</Button>
		</motion.div>
	);
};
