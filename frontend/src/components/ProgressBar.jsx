import './ProgressBar.css';

/**
 * ProgressBar - Animated progress indicator.
 *
 * @param {Object} props
 * @param {number} props.progress - 0 to 100.
 * @param {string} props.status - Status text.
 * @param {'idle'|'uploading'|'processing'|'done'|'error'} props.state
 */
export default function ProgressBar({ progress = 0, status = '', state = 'idle' }) {
    if (state === 'idle') return null;

    const stateClasses = {
        uploading: 'progress--uploading',
        processing: 'progress--processing',
        done: 'progress--done',
        error: 'progress--error',
    };

    return (
        <div className={`progress ${stateClasses[state] || ''}`} id="progress-bar">
            <div className="progress__header">
                <span className="progress__status">
                    {state === 'uploading' && '📤'}
                    {state === 'processing' && '⚙️'}
                    {state === 'done' && '✅'}
                    {state === 'error' && '❌'}
                    {' '}{status}
                </span>
                {state !== 'processing' && (
                    <span className="progress__percent">{progress}%</span>
                )}
            </div>
            <div className="progress__track">
                <div
                    className={`progress__fill ${state === 'processing' ? 'progress__fill--indeterminate' : ''}`}
                    style={state !== 'processing' ? { width: `${progress}%` } : {}}
                />
            </div>
        </div>
    );
}
