
import { Link, NavLink } from 'react-router-dom';
import AuthButton from './AuthButton.jsx';

const LINKS = [
  { to: '/', label: 'Courses', end: true },
  { to: '/favourites', label: 'Favourites' },
  { to: '/timetable', label: 'Timetable' },
];

export default function Navbar() {
  return (
    <header className="navbar sticky top-0 z-50 bg-secondary px-4 py-3 text-secondary-content shadow-md flex-col md:flex-row">
      <div className="navbar-start">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="The Cuties logo"
            className="h-12 w-12 rounded-xl object-cover"
          />

          <span className="text-sm font-bold sm:text-xl">
            The Cuties' Course Catalogue
          </span>
        </Link>
      </div>

      <nav
        className="navbar-end flex justify-center md:justify-end items-center gap-2 w-full py-2"
        aria-label="Main navigation"
      >
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `btn btn-sm border-0 sm:btn-md ${
                isActive
                  ? 'bg-primary text-primary-content hover:bg-primary'
                  : 'btn-ghost text-white hover:bg-white/10'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}

        <AuthButton />
      </nav>
    </header>
  );
}
