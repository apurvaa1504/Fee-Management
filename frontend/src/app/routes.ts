import { createBrowserRouter } from 'react-router';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { RecordPayment } from './pages/RecordPayment';
import { StudentLedger } from './pages/StudentLedger';
import { AllStudents } from './pages/AllStudents';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Landing,
  },
  {
    path: '/dashboard',
    Component: Dashboard,
  },
  {
    path: '/record-payment',
    Component: RecordPayment,
  },
  {
    path: '/student-ledger',
    Component: StudentLedger,
  },
  {
    path: '/all-students',
    Component: AllStudents,
  },
]);
