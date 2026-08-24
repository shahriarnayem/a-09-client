import { createBrowserRouter } from 'react-router';
import RootLayout from '../layouts/RootLayout';
import AddTutor from '../pages/AddTutor/AddTutor';
import ErrorPage from '../pages/ErrorPage/ErrorPage';
import Home from '../pages/Home/Home';
import Login from '../pages/Login/Login';
import MyBookedSessions from '../pages/MyBookedSessions/MyBookedSessions';
import MyTutors from '../pages/MyTutors/MyTutors';
import Register from '../pages/Register/Register';
import TutorDetails from '../pages/TutorDetails/TutorDetails';
import Tutors from '../pages/Tutors/Tutors';
import PrivateRoute from './PrivateRoute';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'tutors',
        element: <Tutors />,
      },
      {
        path: 'tutors/:id',
        element: (
          <PrivateRoute>
            <TutorDetails />
          </PrivateRoute>
        ),
      },
      {
        path: 'add-tutor',
        element: (
          <PrivateRoute>
            <AddTutor />
          </PrivateRoute>
        ),
      },
      {
        path: 'my-tutors',
        element: (
          <PrivateRoute>
            <MyTutors />
          </PrivateRoute>
        ),
      },
      {
        path: 'my-booked-sessions',
        element: (
          <PrivateRoute>
            <MyBookedSessions />
          </PrivateRoute>
        ),
      },
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'register',
        element: <Register />,
      },
      {
        path: '*',
        element: <ErrorPage />,
      },
    ],
  },
]);

export default router;