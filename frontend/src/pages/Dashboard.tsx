import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { user } = useAuth();

  return (
    <>
      <header className="bg-white shadow-sm h-16 flex items-center justify-between px-8">
        <h1 className="text-xl font-semibold text-gray-800">Dashboard Overview</h1>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors">
          New Employee
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Employees" value="124" change="+4% from last month" />
          <StatCard title="On Leave" value="8" change="2 pending approval" />
          <StatCard title="Active Jobs" value="5" change="12 new applications" />
          <StatCard title="Payroll Status" value="Processing" change="5/2025 cycle" />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-bold mb-4">Welcome back, {user?.full_name}!</h2>
          <p className="text-gray-600 mb-4">
            You are logged in as a <span className="font-semibold text-indigo-600">{user?.role}</span>. 
            The system is now fully functional with secure JWT handling, multi-tenant department management, and a complete Applicant Tracking System (ATS).
          </p>
          <div className="flex space-x-4">
             <a href="/recruitment/jobs" className="text-indigo-600 text-sm font-bold hover:underline">Manage Jobs</a>
             <a href="/careers" target="_blank" className="text-indigo-600 text-sm font-bold hover:underline">View Public Job Board</a>
          </div>
        </div>

      </main>
    </>
  );
}

function StatCard({ title, value, change }: { title: string, value: string, change: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-l-indigo-600">
      <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-400 mt-2">{change}</p>
    </div>
  );
}

export default Dashboard;
