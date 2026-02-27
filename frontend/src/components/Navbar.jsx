import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import './Navbar.css';

const tools = [
    { path: '/merge', label: 'Merge PDF' },
    { path: '/split', label: 'Split PDF' },
    { path: '/word-to-pdf', label: 'Word to PDF' },
];

export default function Navbar() {
    const location = useLocation();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsMobileOpen(false);
    }, [location.pathname]);

    return (
        <nav className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`} id="main-nav">
            <div className="navbar__inner container">
                <Link to="/" className="navbar__brand">
                    <div className="navbar__logo">
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                            <rect width="32" height="32" rx="8" fill="url(#logo-gradient)" />
                            <path d="M8 10h6v12H8V10zm10 0h6v12h-6V10z" fill="white" opacity="0.9" />
                            <path d="M14 14h4v4h-4v-4z" fill="white" />
                            <defs>
                                <linearGradient id="logo-gradient" x1="0" y1="0" x2="32" y2="32">
                                    <stop stopColor="#2d7fff" />
                                    <stop offset="1" stopColor="#7c3aed" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <span className="navbar__brand-text">
                        Doc<span className="navbar__brand-accent">Sera</span>
                    </span>
                </Link>

                <div className={`navbar__links ${isMobileOpen ? 'navbar__links--open' : ''}`}>
                    {tools.map((tool) => (
                        <Link
                            key={tool.path}
                            to={tool.path}
                            className={`navbar__link ${location.pathname === tool.path ? 'navbar__link--active' : ''}`}
                            id={`nav-${tool.path.slice(1)}`}
                        >
                            {tool.label}
                        </Link>
                    ))}
                </div>

                <div className="navbar__right">
                    <span className="navbar__badge">Stage 1</span>
                    <button
                        className="navbar__mobile-toggle"
                        onClick={() => setIsMobileOpen(!isMobileOpen)}
                        aria-label="Toggle navigation"
                        id="mobile-nav-toggle"
                    >
                        {isMobileOpen ? <HiX size={24} /> : <HiMenuAlt3 size={24} />}
                    </button>
                </div>
            </div>
        </nav>
    );
}
