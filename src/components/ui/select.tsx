import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { Icon } from './icon';

interface SelectOption {
	value: string;
	label: string;
}

interface SelectProps {
	value: string;
	onChange: (value: string) => void;
	options: SelectOption[];
	label?: string;
	className?: string;
	placeholder?: string;
}

const Select = ({ value, onChange, options, label, className, placeholder }: SelectProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const selectRef = useRef<HTMLDivElement>(null);
	const selectedOption = options.find((opt) => opt.value === value);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	return (
		<div className={cn('w-full relative', className)} ref={selectRef}>
			{label && (
				<label className='block font-label text-label-md text-light-muted dark:text-dark-muted mb-gutter-sm'>
					{label}
				</label>
			)}

			<button
				type='button'
				aria-haspopup='listbox'
				aria-expanded={isOpen}
				onClick={() => setIsOpen(!isOpen)}
				className='w-full flex items-center justify-between h-[44px] rounded-md px-gutter-md text-body-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border transition-colors duration-state-change ease-state-change hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
				<span className={selectedOption ? '' : 'text-light-muted dark:text-dark-muted'}>
					{selectedOption?.label || placeholder || 'Select...'}
				</span>
				<motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.12 }} className='text-light-muted dark:text-dark-muted inline-flex'>
					<Icon name='expand_more' size={18} />
				</motion.span>
			</button>

			<AnimatePresence>
				{isOpen && (
					<motion.ul
						role='listbox'
						initial={{ opacity: 0, y: -4 }}
						animate={{ opacity: 1, y: 4 }}
						exit={{ opacity: 0, y: -4 }}
						transition={{ duration: 0.12 }}
						className='absolute z-50 w-full mt-1 rounded-md overflow-hidden bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft'>
						{options.map((option) => {
							const active = option.value === value;
							return (
								<li key={option.value}>
									<button
										type='button'
										role='option'
										aria-selected={active}
										onClick={() => { onChange(option.value); setIsOpen(false); }}
										className={cn(
											'w-full px-gutter-md py-gutter-sm text-left font-label text-label-md transition-colors duration-state-change ease-state-change',
											active
												? 'bg-light-background dark:bg-dark-background text-accent'
												: 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover'
										)}>
										{option.label}
									</button>
								</li>
							);
						})}
					</motion.ul>
				)}
			</AnimatePresence>
		</div>
	);
};

export { Select };
