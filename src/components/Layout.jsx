import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { navItems, siteConfig } from "../data/siteContent";

export default function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <div className="site-background" aria-hidden="true">
        <div className="site-background__orb site-background__orb--left" />
        <div className="site-background__orb site-background__orb--right" />
        <div className="site-background__grid" />
      </div>

      <div className="page-frame">
        <header className="site-header">
          <Link className="brand" to="/">
            <span className="brand__badge">A</span>
            <span className="brand__copy">
              <strong>{siteConfig.name}</strong>
              <span>{siteConfig.tagline}</span>
            </span>
          </Link>

          <button
            className="menu-button"
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>

          <nav className={`site-nav ${menuOpen ? "is-open" : ""}`}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `site-nav__link${isActive ? " is-active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
            <a className="button button--solid button--small" href={siteConfig.resumePath} download>
              Download Resume
            </a>
          </nav>
        </header>

        <main className="site-main">
          <Outlet />
        </main>

        <footer className="site-footer">
          <div>
            <p className="site-footer__title">{siteConfig.name}</p>
            <p className="site-footer__copy">
              Elegant React portfolio crafted to feel calm, modern, and client-ready.
            </p>
          </div>
          <div className="site-footer__meta">
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            <span>{siteConfig.location}</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
