import { Link, useLocation } from 'react-router';

export function Header() {
  const location = useLocation();

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/record-payment', label: 'Record Payment' },
    { path: '/student-ledger', label: 'Student Ledger' },
    { path: '/all-students', label: 'All Students' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[#1a2e4a] z-50">
      <div className="h-full flex items-center justify-between px-8">
        <Link to="/" className="flex items-center gap-2 text-white no-underline">
          <span className="text-2xl">🎓</span>
          <span className="font-bold">Tuition Fee Manager</span>
        </Link>

        <nav className="flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-white no-underline transition-all ${
                isActive(link.path)
                  ? 'font-semibold border-b-2 border-[#2ecc71]'
                  : 'font-normal hover:opacity-80'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
