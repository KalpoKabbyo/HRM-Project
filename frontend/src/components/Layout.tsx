import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Clock, CreditCard, Briefcase, LogOut, Building2 } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';

function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'Departments', icon: Building2, path: '/departments' },
    { label: 'Employees', icon: Users, path: '/employees' },
    { label: 'Attendance', icon: Clock, path: '/attendance' },
    { label: 'Leaves', icon: Calendar, path: '/leaves' },
    { label: 'Leave Approvals', icon: CheckCircle2, path: '/leaves/approvals' },
    { label: 'Payroll', icon: CreditCard, path: '/payroll' },
    { label: 'Jobs', icon: Briefcase, path: '/recruitment/jobs' },
    { label: 'Applicants', icon: User, path: '/recruitment/applications' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-indigo-900 text-white flex flex-col">
        <div className="p-6 text-2xl font-bold border-b border-indigo-800">
          HRM SaaS
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center p-3 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? 'bg-indigo-800 text-white'
                  : 'hover:bg-indigo-800 text-indigo-100'
              }`}
            >
              <item.icon className="mr-3 w-5 h-5" /> {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-indigo-800 space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.full_name}</p>
              <p className="text-xs text-indigo-300 truncate">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center w-full p-2 text-sm text-indigo-300 hover:text-white transition-colors"
          >
            <LogOut className="mr-2 w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;
