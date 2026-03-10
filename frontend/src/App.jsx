import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadDetails from './pages/LeadDetails';
import Visits from './pages/Visits';
import Agents from './pages/Agents';
import LeadForm from './pages/LeadForm';
import SignIn from './pages/SignIn';
import AgentDashboard from './pages/AgentDashboard';
import AgentLeads from './pages/AgentLeads';
import AgentVisits from './pages/AgentVisits';
import { getDefaultPathForRole, getUserRole } from './utils/auth';

const adminLinks = [
  { to: '/admin/dashboard', label: 'Admin Dashboard', end: true },
  { to: '/admin/leads', label: 'Leads Pipeline' },
  { to: '/admin/visits', label: 'Visits' },
  { to: '/admin/agents', label: 'Agents' },
  { to: '/lead-form', label: 'Lead Form (Public Page)' },
];

const agentLinks = [
  { to: '/agent/dashboard', label: 'Agent Dashboard', end: true },
  { to: '/agent/leads', label: 'My Leads' },
  { to: '/agent/visits', label: 'My Visits' },
  { to: '/lead-form', label: 'Lead Form (Public Page)' },
];

const DashboardLayout = ({ title, links }) => {
  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <Sidebar title={title} links={links} />
      <main className="flex-1 p-4 md:p-6">
        <Navbar />
        <Outlet />
      </main>
    </div>
  );
};

const HomeRedirect = () => {
  const token = localStorage.getItem('crm_token');
  const role = getUserRole();
  return <Navigate to={token ? getDefaultPathForRole(role) : '/signin'} replace />;
};

const RoleRedirect = ({ adminPath, agentPath }) => {
  const role = getUserRole();
  if (role === 'admin') {
    return <Navigate to={adminPath} replace />;
  }
  if (role === 'agent') {
    return <Navigate to={agentPath} replace />;
  }
  return <Navigate to="/signin" replace />;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/lead-form" element={<LeadForm />} />

        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route element={<DashboardLayout title="Lead CRM Admin" links={adminLinks} />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/leads" element={<Leads />} />
            <Route path="/admin/leads/:id" element={<LeadDetails />} />
            <Route path="/admin/visits" element={<Visits />} />
            <Route path="/admin/agents" element={<Agents />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute requiredRole="agent" />}>
          <Route element={<DashboardLayout title="Lead CRM Agent" links={agentLinks} />}>
            <Route path="/agent/dashboard" element={<AgentDashboard />} />
            <Route path="/agent/leads" element={<AgentLeads />} />
            <Route path="/agent/leads/:id" element={<LeadDetails isAgentView />} />
            <Route path="/agent/visits" element={<AgentVisits />} />
          </Route>
        </Route>

        <Route path="/" element={<HomeRedirect />} />
        <Route path="/dashboard" element={<RoleRedirect adminPath="/admin/dashboard" agentPath="/agent/dashboard" />} />
        <Route path="/leads" element={<RoleRedirect adminPath="/admin/leads" agentPath="/agent/leads" />} />
        <Route path="/my-leads" element={<RoleRedirect adminPath="/admin/leads" agentPath="/agent/leads" />} />
        <Route path="/visits" element={<RoleRedirect adminPath="/admin/visits" agentPath="/agent/visits" />} />
        <Route path="/agents" element={<RoleRedirect adminPath="/admin/agents" agentPath="/agent/dashboard" />} />
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
