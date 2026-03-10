import { NavLink } from 'react-router-dom';

const Sidebar = ({ title = 'Lead CRM', links = [] }) => {
  return (
    <aside className="w-full bg-white p-4 shadow md:w-64">
      <h1 className="mb-6 text-xl font-semibold text-blue-700">{title}</h1>
      <nav className="space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
