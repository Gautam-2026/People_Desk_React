import { Link, NavLink } from 'react-router-dom';
import { Package, Users, ContactRound } from 'lucide-react';

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/products" aria-label="People desk home"><span className="brand-mark" aria-hidden="true">P</span><span>people<span className="brand-accent">.</span>desk</span></Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/products"><Package size={17} />Products</NavLink>
          <NavLink to="/users"><Users size={17} />Users</NavLink>
          <NavLink to="/employees"><ContactRound size={17} />Employees</NavLink>
        </nav>
      </div>
    </header>
  )
}