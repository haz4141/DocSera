import { Link } from 'react-router-dom';
import { HiOutlineDocumentDuplicate, HiOutlineScissors, HiOutlineDocumentText } from 'react-icons/hi';
import './Home.css';

const tools = [
    {
        id: 'merge',
        title: 'Merge PDF',
        description: 'Combine multiple PDF files into a single document. Preserve page order and formatting.',
        icon: <HiOutlineDocumentDuplicate size={32} />,
        path: '/merge',
        gradient: 'merge',
        badge: 'Popular',
    },
    {
        id: 'split',
        title: 'Split PDF',
        description: 'Extract pages from a PDF. Split into individual pages or custom page ranges.',
        icon: <HiOutlineScissors size={32} />,
        path: '/split',
        gradient: 'split',
        badge: null,
    },
    {
        id: 'word-to-pdf',
        title: 'Word to PDF',
        description: 'Convert your DOC and DOCX documents to PDF format with layout preserved.',
        icon: <HiOutlineDocumentText size={32} />,
        path: '/word-to-pdf',
        gradient: 'convert',
        badge: null,
    },
];

const stats = [
    { value: '100%', label: 'Free to Use' },
    { value: '50MB', label: 'Max File Size' },
    { value: '3', label: 'Tools Available' },
    { value: '🔒', label: 'Secure Processing' },
];

export default function Home() {
    return (
        <div className="home">
            {/* Hero Section */}
            <section className="hero" id="hero-section">
                <div className="hero__bg">
                    <div className="hero__orb hero__orb--1"></div>
                    <div className="hero__orb hero__orb--2"></div>
                    <div className="hero__orb hero__orb--3"></div>
                </div>

                <div className="hero__content container">
                    <div className="hero__badge animate-fade-in">
                        <span className="hero__badge-dot"></span>
                        Stage 1 — Now Live
                    </div>

                    <h1 className="hero__title animate-fade-in-up">
                        Every tool you need to
                        <br />
                        <span className="hero__title-gradient">work with documents</span>
                    </h1>

                    <p className="hero__subtitle animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                        DocSera is your professional file management toolkit. Merge, split, and convert
                        documents with ease — all from your browser, fast and secure.
                    </p>

                    <div className="hero__actions animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                        <Link to="/merge" className="hero__btn hero__btn--primary" id="hero-cta-merge">
                            <HiOutlineDocumentDuplicate size={20} />
                            Merge PDF
                        </Link>
                        <Link to="/split" className="hero__btn hero__btn--secondary" id="hero-cta-split">
                            Explore All Tools
                        </Link>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="stats container" id="stats-section">
                <div className="stats__grid">
                    {stats.map((stat, i) => (
                        <div key={i} className="stats__item" style={{ animationDelay: `${i * 0.1}s` }}>
                            <div className="stats__value">{stat.value}</div>
                            <div className="stats__label">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Tools Grid */}
            <section className="tools-section container" id="tools-section">
                <div className="tools-section__header">
                    <h2 className="tools-section__title">All PDF Tools</h2>
                    <p className="tools-section__subtitle">Everything you need in one place</p>
                </div>

                <div className="tools-grid">
                    {tools.map((tool, i) => (
                        <Link
                            key={tool.id}
                            to={tool.path}
                            className={`tool-card tool-card--${tool.gradient}`}
                            id={`tool-card-${tool.id}`}
                            style={{ animationDelay: `${i * 0.1}s` }}
                        >
                            <div className="tool-card__glow"></div>

                            <div className="tool-card__content">
                                {tool.badge && (
                                    <span className="tool-card__badge">{tool.badge}</span>
                                )}

                                <div className={`tool-card__icon tool-card__icon--${tool.gradient}`}>
                                    {tool.icon}
                                </div>

                                <h3 className="tool-card__title">{tool.title}</h3>
                                <p className="tool-card__desc">{tool.description}</p>

                                <div className="tool-card__arrow">
                                    <span>Get Started</span>
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <path d="M3 8h10m0 0L9 4m4 4L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="features-section container" id="features-section">
                <div className="features-section__header">
                    <h2 className="features-section__title">Why DocSera?</h2>
                    <p className="features-section__subtitle">Built for professionals who value speed and security</p>
                </div>

                <div className="features-grid">
                    <div className="feature-item">
                        <div className="feature-item__icon">⚡</div>
                        <h3 className="feature-item__title">Lightning Fast</h3>
                        <p className="feature-item__desc">Process files in seconds, not minutes. Our backend is optimized for speed.</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-item__icon">🔒</div>
                        <h3 className="feature-item__title">Secure Processing</h3>
                        <p className="feature-item__desc">Files are temporarily stored and automatically deleted after processing.</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-item__icon">🎯</div>
                        <h3 className="feature-item__title">Precise Results</h3>
                        <p className="feature-item__desc">Maintain original quality and formatting in every conversion.</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-item__icon">📱</div>
                        <h3 className="feature-item__title">Works Everywhere</h3>
                        <p className="feature-item__desc">Responsive design that works perfectly on desktop, tablet, and mobile.</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-item__icon">🆓</div>
                        <h3 className="feature-item__title">Completely Free</h3>
                        <p className="feature-item__desc">No hidden costs, no watermarks, no limits on daily usage.</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-item__icon">🔄</div>
                        <h3 className="feature-item__title">Drag & Drop</h3>
                        <p className="feature-item__desc">Simply drag your files in — no complicated setup or configuration needed.</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
