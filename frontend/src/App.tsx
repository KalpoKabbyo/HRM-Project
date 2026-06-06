import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Departments from './pages/Departments';
import Employees from './pages/Employees';
import EmployeeForm from './pages/EmployeeForm';
import Attendance from './pages/Attendance';
import Leaves from './pages/Leaves';
import LeaveApprovals from './pages/LeaveApprovals';
import Payroll from './pages/Payroll';
import Jobs from './pages/Jobs';
import Applications from './pages/Applications';
import JobBoard from './pages/JobBoard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/careers" element={<JobBoard />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/employees/new" element={<EmployeeForm />} />
              <Route path="/employees/edit/:id" element={<EmployeeForm />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/leaves" element={<Leaves />} />
              <Route path="/leaves/approvals" element={<LeaveApprovals />} />
              <Route path="/payroll" element={<Payroll />} />
              <Route path="/recruitment/jobs" element={<Jobs />} />
              <Route path="/recruitment/applications" element={<Applications />} />
              {/* Add more protected routes here */}
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
