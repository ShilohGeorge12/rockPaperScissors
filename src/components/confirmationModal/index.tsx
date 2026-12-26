import { motion } from 'framer-motion';
import { Button } from '../ui/button';

interface ConfirmationModalProps {
	title: string;
	message: string;
	onConfirm: () => void;
	onCancel: () => void;
}

export const ConfirmationModal = ({ title, message, onConfirm, onCancel }: ConfirmationModalProps) => {
	return (
		<motion.div
			initial={{ opacity: 0, scale: 0.96 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.96 }}
			transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
			onClick={(e) => e.stopPropagation()}
			role='dialog'
			aria-modal='true'
			aria-label={title}
			className='w-[90%] max-w-md rounded-lg bg-light-background dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft cursor-default'>
			<div className='p-gutter-xl flex flex-col gap-gutter-md'>
				<h3 className='font-headline text-headline-md'>{title}</h3>
				<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>{message}</p>
				<div className='flex gap-gutter-sm justify-end pt-gutter-xs'>
					<Button variant='secondary' size='md' onClick={onCancel}>Cancel</Button>
					<Button variant='destructive' size='md' onClick={onConfirm}>Confirm</Button>
				</div>
			</div>
		</motion.div>
	);
};
