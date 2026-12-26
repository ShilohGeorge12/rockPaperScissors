// Minimal editorial spinner: a thin amber ring on a neutral track.
export const Spinner = ({ size = 32 }: { size?: number }) => (
	<span
		className='inline-block rounded-full border-2 border-light-border dark:border-dark-border border-t-accent animate-spin'
		style={{ width: size, height: size }}
		role='status'
		aria-label='Loading'
	/>
);

export const LoadingComponent = () => (
	<div className='flex items-center justify-center w-full h-full min-h-[160px]'>
		<Spinner size={32} />
	</div>
);
