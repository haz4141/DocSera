import { useState, useCallback } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import ProgressBar from '../components/ProgressBar';
import { wordToPdf, downloadBlob } from '../utils/api';
import './ToolPage.css';

export default function WordToPdf() {
    const [files, setFiles] = useState([]);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('');
    const [state, setState] = useState('idle');
    const [errorMsg, setErrorMsg] = useState('');

    const handleFilesSelected = useCallback((newFiles) => {
        setFiles([newFiles[0]]);
        setErrorMsg('');
        setState('idle');
    }, []);

    const handleClearFiles = useCallback(() => {
        setFiles([]);
        setProgress(0);
        setStatus('');
        setState('idle');
        setErrorMsg('');
    }, []);

    const handleConvert = async () => {
        if (files.length === 0) {
            setErrorMsg('Please select a Word document to convert.');
            return;
        }

        try {
            setErrorMsg('');
            setState('uploading');
            setStatus('Uploading document...');
            setProgress(0);

            const blob = await wordToPdf(files[0], (p) => {
                setProgress(p);
                if (p >= 100) {
                    setState('processing');
                    setStatus('Converting to PDF...');
                }
            });

            setState('done');
            setStatus('Conversion complete!');
            setProgress(100);

            const baseName = files[0].name.replace(/\.(docx?|DOCX?)$/, '');
            downloadBlob(blob, `${baseName}.pdf`);
        } catch (err) {
            setState('error');
            const msg = err.response?.data?.detail || err.message || 'Conversion failed. Please try again.';

            if (err.response?.data instanceof Blob) {
                try {
                    const text = await err.response.data.text();
                    const parsed = JSON.parse(text);
                    setErrorMsg(parsed.detail || msg);
                } catch {
                    setErrorMsg(msg);
                }
            } else {
                setErrorMsg(msg);
            }

            setStatus('Error');
            setProgress(0);
        }
    };

    return (
        <div className="tool-page">
            <div className="tool-page__inner container">
                <ToolHeader
                    icon="📝"
                    title="Word to PDF"
                    subtitle="Convert your DOC and DOCX documents to PDF format. Layout and formatting are preserved."
                    gradient="convert"
                />

                <div className="tool-page__workspace">
                    <FileUpload
                        onFilesSelected={handleFilesSelected}
                        acceptTypes={{
                            'application/msword': ['.doc'],
                            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
                        }}
                        acceptLabel="DOC / DOCX files only"
                        multiple={false}
                        files={files}
                        onRemoveFile={() => handleClearFiles()}
                        onClearFiles={handleClearFiles}
                        disabled={state === 'uploading' || state === 'processing'}
                    />

                    {errorMsg && (
                        <div className="tool-page__error animate-scale-in" role="alert" id="convert-error">
                            <span>❌</span>
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    <ProgressBar progress={progress} status={status} state={state} />

                    <div className="tool-page__actions">
                        <button
                            className={`tool-page__btn tool-page__btn--primary tool-page__btn--convert ${files.length === 0 || state === 'uploading' || state === 'processing' ? 'tool-page__btn--disabled' : ''}`}
                            onClick={handleConvert}
                            disabled={files.length === 0 || state === 'uploading' || state === 'processing'}
                            id="convert-btn"
                        >
                            {state === 'uploading' || state === 'processing' ? (
                                <>
                                    <span className="tool-page__spinner"></span>
                                    Processing...
                                </>
                            ) : (
                                <>📝 Convert to PDF</>
                            )}
                        </button>

                        {state === 'done' && (
                            <button
                                className="tool-page__btn tool-page__btn--secondary animate-scale-in"
                                onClick={handleClearFiles}
                                id="convert-again-btn"
                            >
                                🔄 Convert Another File
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
