import { Navigate, useRoutes } from 'react-router-dom';
// layouts

import AppLayout from './layouts/app';
import SimpleLayout from './layouts/simple';

import Page404 from './pages/404/not-found';
import LandingPage from './pages/landing';
import ClaimDetails from './pages/landing/details';

import axios from "axios";
// ----------------------------------------------------------------------

axios.defaults.baseURL = "http://insurance-ai-foundry.eastus2.cloudapp.azure.com:8000"
export default function Router() {
	const routes = useRoutes([
		{
			path: '/',
			element: <AppLayout />,
			children: [
				{ element: <Navigate to="/app" />, index: true },
				{ path: 'app', element: <LandingPage /> },
				{ path: 'app/:claimId', element: <ClaimDetails /> },
			],
		},
		{
			element: <SimpleLayout />,
			children: [
				{ element: <Navigate to="/" />, index: true },
				{ path: '404', element: <Page404 /> },
				{ path: '*', element: <Navigate to="/404" /> },
			],
		},
		{
			path: '*',
			element: <Navigate to="/404" replace />,
		},
	]);

	return routes;
}
