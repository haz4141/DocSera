import './Footer.css';

export default function Footer() {
    return (
        <footer className="footer" id="footer">
            <div className="footer__inner container">
                <div className="footer__top">
                    <div className="footer__brand">
                        <div className="footer__logo">
                            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                                <rect width="32" height="32" rx="8" fill="url(#footer-logo-grad)" />
                                <path d="M8 10h6v12H8V10zm10 0h6v12h-6V10z" fill="white" opacity="0.9" />
                                <path d="M14 14h4v4h-4v-4z" fill="white" />
                                <defs>
                                    <linearGradient id="footer-logo-grad" x1="0" y1="0" x2="32" y2="32">
                                        <stop stopColor="#2d7fff" />
                                        <stop offset="1" stopColor="#7c3aed" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <span className="footer__brand-name">
                                Doc<span className="footer__brand-accent">Sera</span>
                            </span>
                        </div>
                        <p className="footer__tagline">
                            Professional file management, powered by AI-era engineering.
                        </p>
                    </div>

                    <div className="footer__tools">
                        <h4 className="footer__heading">Tools</h4>
                        <ul className="footer__list">
                            <li><a href="/merge" className="footer__link">Merge PDF</a></li>
                            <li><a href="/split" className="footer__link">Split PDF</a></li>
                            <li><a href="/word-to-pdf" className="footer__link">Word to PDF</a></li>
                        </ul>
                    </div>

                    <div className="footer__info">
                        <h4 className="footer__heading">About</h4>
                        <ul className="footer__list">
                            <li className="footer__text">Stage 1 Release</li>
                            <li className="footer__text">100% Free to Use</li>
                            <li className="footer__text">Files Processed Securely</li>
                        </ul>
                    </div>
                </div>

                <div className="footer__divider"></div>

                <div className="footer__bottom">
                    <p className="footer__copyright">
                        © 2026 <strong>HazTech Digital</strong>. All rights reserved.
                    </p>
                    <p className="footer__powered">
                        Built with ❤️ by HazTech Digital
                    </p>
                </div>
            </div>
        </footer>
    );
}
