import { useState, useCallback } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import ProgressBar from '../components/ProgressBar';
import { mergePdfs, downloadBlob } from '../utils/api';
import './ToolPage.css';

export default function MergePdf() {
    const [files, setFiles] = useState([]);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('');
    const [state, setState] = useState('idle'); // idle | uploading | processing | done | error
    const [errorMsg, setErrorMsg] = useState('');

    const handleFilesSelected = useCallback((newFiles) => {
        setFiles((prev) => [...prev, ...newFiles]);
        setErrorMsg('');
        setState('idle');
    }, []);

    const handleRemoveFile = useCallback((index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    }, []);

    const handleClearFiles = useCallback(() => {
        setFiles([]);
        setProgress(0);
        setStatus('');
        setState('idle');
        setErrorMsg('');
    }, []);

    const handleMerge = async () => {
        if (files.length < 2) {
            setErrorMsg('Please select at least 2 PDF files to merge.');
            return;
        }

        try {
            setErrorMsg('');
            setState('uploading');
            setStatus('Uploading files...');
            setProgress(0);

            const blob = await mergePdfs(files, (p) => {
                setProgress(p);
                if (p >= 100) {
                    setState('processing');
                    setStatus('Merging your PDFs...');
                }
            });

            setState('done');
            setStatus('Merge complete!');
            setProgress(100);

            downloadBlob(blob, 'docsera_merged.pdf');
        } catch (err) {
            setState('error');
            const msg = err.response?.data?.detail || err.message || 'Merge failed. Please try again.';

            // Handle blob error responses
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

    const moveFile = (fromIndex, toIndex) => {
        if (toIndex < 0 || toIndex >= files.length) return;
        const updated = [...files];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);
        setFiles(updated);
    };

    return (
        <div className="tool-page">
            <div className="tool-page__inner container">
                <ToolHeader
                    icon="📄"
                    title="Merge PDF"
                    subtitle="Combine multiple PDF files into a single document. Files will be merged in the order shown below."
                    gradient="merge"
                />

                <div className="tool-page__workspace">
                    <FileUpload
                        onFilesSelected={handleFilesSelected}
                        acceptTypes={{ 'application/pdf': ['.pdf'] }}
                        acceptLabel="PDF files only"
                        multiple={true}
                        files={files}
                        onRemoveFile={handleRemoveFile}
                        onClearFiles={handleClearFiles}
                        disabled={state === 'uploading' || state === 'processing'}
                    />

                    {files.length > 1 && (
                        <div className="tool-page__order-hint animate-fade-in">
                            <span>💡</span>
                            <span>Files will be merged in the order listed above. You can remove and re-add files to change the order.</span>
                        </div>
                    )}

                    {errorMsg && (
                        <div className="tool-page__error animate-scale-in" role="alert" id="merge-error">
                            <span>❌</span>
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    <ProgressBar progress={progress} status={status} state={state} />

                    <div className="tool-page__actions">
                        <button
                            className={`tool-page__btn tool-page__btn--primary tool-page__btn--merge ${files.length < 2 || state === 'uploading' || state === 'processing' ? 'tool-page__btn--disabled' : ''}`}
                            onClick={handleMerge}
                            disabled={files.length < 2 || state === 'uploading' || state === 'processing'}
                            id="merge-btn"
                        >
                            {state === 'uploading' || state === 'processing' ? (
                                <>
                                    <span className="tool-page__spinner"></span>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    📄 Merge {files.length > 0 ? `${files.length} Files` : 'PDF Files'}
                                </>
                            )}
                        </button>

                        {state === 'done' && (
                            <button
                                className="tool-page__btn tool-page__btn--secondary animate-scale-in"
                                onClick={handleClearFiles}
                                id="merge-again-btn"
                            >
                                🔄 Merge More Files
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
