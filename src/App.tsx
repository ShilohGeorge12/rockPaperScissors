import { BrowserRouter as Router } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AllRoutes } from './routes';

function App() {
	return (
		<div className='min-h-screen w-full font-body'>
			<Router>
				<AllRoutes />
			</Router>
			<ToastContainer
				position='bottom-center'
				autoClose={1500}
				hideProgressBar={false}
				newestOnTop
				closeOnClick
				rtl={false}
				pauseOnFocusLoss={false}
				draggable
				pauseOnHover={false}
				theme='colored'
				limit={3}
			/>
		</div>
	);
}

export default App;
