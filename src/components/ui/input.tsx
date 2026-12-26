import * as React from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, type, label, id, ...props }, ref) => {
		const inputId = id || props.name;
		return (
			<div className='w-full'>
				{label && (
					<label htmlFor={inputId} className='block font-label text-label-md text-light-muted dark:text-dark-muted mb-gutter-sm'>
						{label}
					</label>
				)}
				<input
					id={inputId}
					type={type}
					ref={ref}
					className={cn(
						// 16px text avoids iOS zoom on focus.
						'flex h-[44px] w-full rounded-md px-gutter-md text-body-md',
						'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface',
						'border border-light-border dark:border-dark-border',
						'placeholder:text-light-muted dark:placeholder:text-dark-muted',
						'transition-colors duration-state-change ease-state-change',
						'focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-accent focus:border-accent',
						'disabled:cursor-not-allowed disabled:opacity-50',
						className
					)}
					{...props}
				/>
			</div>
		);
	}
);
Input.displayName = 'Input';

export { Input };
