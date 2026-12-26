import { cn } from '../../lib/utils';
import { ButtonHTMLAttributes, forwardRef } from 'react';

type Variant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'icon';
// Legacy aliases kept so existing call sites keep working.
type LegacyVariant = 'default' | 'outline' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: Variant | LegacyVariant;
	/** Stretch to full width. */
	block?: boolean;
	size?: 'sm' | 'md' | 'lg';
}

const FOCUS =
	'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ring-offset-light-background dark:ring-offset-dark-background';
const BASE =
	'inline-flex items-center justify-center gap-gutter-sm rounded-md font-label transition-colors duration-state-change ease-state-change active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50';

const VARIANTS: Record<Variant, string> = {
	primary: 'min-h-[44px] px-gutter-lg py-gutter-sm bg-accent text-on-accent shadow-sm hover:bg-accent-hover',
	secondary:
		'min-h-[44px] px-gutter-lg py-gutter-sm bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover',
	tertiary:
		'min-h-[44px] px-gutter-md py-gutter-sm bg-transparent text-light-on-background dark:text-dark-on-background hover:bg-light-surface dark:hover:bg-dark-surface',
	destructive:
		'min-h-[44px] px-gutter-lg py-gutter-sm bg-transparent text-lose border border-red-500/40 hover:bg-red-500/10',
	icon: 'w-[44px] h-[44px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover',
};

const resolve = (v: ButtonProps['variant']): Variant => {
	if (v === 'default') return 'primary';
	if (v === 'outline') return 'secondary';
	if (v === 'ghost') return 'tertiary';
	return (v as Variant) ?? 'primary';
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant = 'primary', size = 'lg', block = false, children, type, ...props }, ref) => {
		const v = resolve(variant);
		const textSize = size === 'sm' ? 'text-label-sm' : v === 'tertiary' || size === 'md' ? 'text-label-md' : 'text-label-lg';
		return (
			<button
				ref={ref}
				type={type ?? 'button'}
				className={cn(BASE, FOCUS, VARIANTS[v], v !== 'icon' && textSize, block && 'w-full', className)}
				{...props}>
				{children}
			</button>
		);
	}
);
Button.displayName = 'Button';

export { Button };
export type { ButtonProps };
