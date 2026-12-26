import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '../ui/button';
import { Icon } from '../ui/icon';

interface Props { children: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = { hasError: false, error: null };
	}
	static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error };
	}
	componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error('ErrorBoundary caught:', error, errorInfo);
	}
	handleReset = () => {
		this.setState({ hasError: false, error: null });
	};
	render() {
		if (this.state.hasError) {
			return (
				<div className='flex flex-col items-center justify-center w-full min-h-screen px-page-margin-mobile md:px-page-margin py-section bg-light-background dark:bg-dark-background'>
					<div className='w-full max-w-md text-center rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft p-gutter-xl flex flex-col items-center gap-gutter-md'>
						<span className='w-12 h-12 rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border flex items-center justify-center text-lose'>
							<Icon name='error' size={24} />
						</span>
						<h1 className='font-headline text-headline-lg'>Unexpected error</h1>
						<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>
							The game hit an unexpected error. You can try again.
						</p>
						{this.state.error && (
							<details className='w-full text-left rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border p-gutter-md'>
								<summary className='cursor-pointer font-label text-label-md text-light-muted dark:text-dark-muted'>Error details</summary>
								<pre className='mt-gutter-sm font-body text-body-sm whitespace-pre-wrap break-words text-lose'>{this.state.error.message}</pre>
							</details>
						)}
						<Button onClick={this.handleReset}>Try again</Button>
					</div>
				</div>
			);
		}
		return this.props.children;
	}
}
