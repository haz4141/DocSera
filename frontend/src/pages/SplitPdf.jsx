import { useState, useCallback } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import ProgressBar from '../components/ProgressBar';
import { splitPdf, getPdfInfo, downloadBlob } from '../utils/api';
import './ToolPage.css';

export default function SplitPdf() {
    const [files, setFiles] = useState([]);
    const [pageRanges, setPageRanges] = useState('');
    const [pdfInfo, setPdfInfo] = useState(null);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('');
    const [state, setState] = useState('idle');
    const [errorMsg, setErrorMsg] = useState('');

    const handleFilesSelected = useCallback(async (newFiles) => {
        const file = newFiles[0];
        setFiles([file]);
        setErrorMsg('');
        setState('idle');
        setPdfInfo(null);
        setPageRanges('');

        // Try to get PDF info
        try {
            const info = await getPdfInfo(file);
            setPdfInfo(info);
        } catch {
            // If info fails, we can still try to split
        }
    }, []);

    const handleClearFiles = useCallback(() => {
        setFiles([]);
        setPageRanges('');
        setPdfInfo(null);
        setProgress(0);
        setStatus('');
        setState('idle');
        setErrorMsg('');
    }, []);

    const handleSplit = async () => {
        if (files.length === 0) {
            setErrorMsg('Please select a PDF file to split.');
            return;
        }

        try {
            setErrorMsg('');
            setState('uploading');
            setStatus('Uploading file...');
            setProgress(0);

            const blob = await splitPdf(files[0], pageRanges, (p) => {
                setProgress(p);
                if (p >= 100) {
                    setState('processing');
                    setStatus('Splitting your PDF...');
                }
            });

            setState('done');
            setStatus('Split complete!');
            setProgress(100);

            // Determine filename based on content type
            const isZip = blob.type === 'application/zip' || blob.type === 'application/x-zip-compressed';
            const baseName = files[0].name.replace('.pdf', '');
            const filename = isZip ? `${baseName}_split.zip` : `${baseName}_split.pdf`;

            downloadBlob(blob, filename);
        } catch (err) {
            setState('error');
            const msg = err.response?.data?.detail || err.message || 'Split failed. Please try again.';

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
                    icon="✂️"
                    title="Split PDF"
                    subtitle="Extract pages from your PDF. Split into individual pages or specify custom page ranges."
                    gradient="split"
                />

                <div className="tool-page__workspace">
                    <FileUpload
                        onFilesSelected={handleFilesSelected}
                        acceptTypes={{ 'application/pdf': ['.pdf'] }}
                        acceptLabel="PDF files only"
                        multiple={false}
                        files={files}
                        onRemoveFile={() => handleClearFiles()}
                        onClearFiles={handleClearFiles}
                        disabled={state === 'uploading' || state === 'processing'}
                    />

                    {files.length > 0 && (
                        <div className="tool-page__options animate-fade-in-up">
                            {pdfInfo && (
                                <div className="tool-page__info-badge">
                                    📄 {pdfInfo.num_pages} page{pdfInfo.num_pages !== 1 ? 's' : ''} detected
                                </div>
                            )}

                            <div className="tool-page__input-group">
                                <label className="tool-page__label" htmlFor="page-ranges">
                                    Page Ranges <span className="tool-page__label-optional">(optional)</span>
                                </label>
                                <input
                                    type="text"
                                    id="page-ranges"
                                    className="tool-page__input"
                                    placeholder="e.g. 1-3, 5, 7-9 — leave empty to split all pages"
                                    value={pageRanges}
                                    onChange={(e) => setPageRanges(e.target.value)}
                                    disabled={state === 'uploading' || state === 'processing'}
                                />
                                <p className="tool-page__input-hint">
                                    Separate ranges with commas. Leave empty to extract every page individually.
                                    {pdfInfo && ` Valid range: 1-${pdfInfo.num_pages}`}
                                </p>
                            </div>
                        </div>
                    )}

                    {errorMsg && (
                        <div className="tool-page__error animate-scale-in" role="alert" id="split-error">
                            <span>❌</span>
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    <ProgressBar progress={progress} status={status} state={state} />

                    <div className="tool-page__actions">
                        <button
                            className={`tool-page__btn tool-page__btn--primary tool-page__btn--split ${files.length === 0 || state === 'uploading' || state === 'processing' ? 'tool-page__btn--disabled' : ''}`}
                            onClick={handleSplit}
                            disabled={files.length === 0 || state === 'uploading' || state === 'processing'}
                            id="split-btn"
                        >
                            {state === 'uploading' || state === 'processing' ? (
                                <>
                                    <span className="tool-page__spinner"></span>
                                    Processing...
                                </>
                            ) : (
                                <>✂️ Split PDF</>
                            )}
                        </button>

                        {state === 'done' && (
                            <button
                                className="tool-page__btn tool-page__btn--secondary animate-scale-in"
                                onClick={handleClearFiles}
                                id="split-again-btn"
                            >
                                🔄 Split Another File
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
