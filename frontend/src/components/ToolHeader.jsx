import './ToolHeader.css';

/**
 * ToolHeader - Reusable header section for each tool page.
 *
 * @param {Object} props
 * @param {string} props.icon - Emoji or icon.
 * @param {string} props.title - Tool title.
 * @param {string} props.subtitle - Tool description.
 * @param {string} props.gradient - CSS gradient class.
 */
export default function ToolHeader({ icon, title, subtitle, gradient = 'merge' }) {
    return (
        <div className="tool-header animate-fade-in-up" id="tool-header">
            <div className={`tool-header__icon tool-header__icon--${gradient}`}>
                <span>{icon}</span>
            </div>
            <h1 className="tool-header__title">{title}</h1>
            <p className="tool-header__subtitle">{subtitle}</p>
        </div>
    );
}
