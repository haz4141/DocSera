import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { HiOutlineCloudUpload, HiOutlineDocument, HiOutlineX, HiOutlineRefresh } from 'react-icons/hi';
import './FileUpload.css';

/**
 * FileUpload - Drag & Drop file upload component.
 * 
 * @param {Object} props
 * @param {Function} props.onFilesSelected - Callback with selected files.
 * @param {string[]} props.acceptTypes - Accepted MIME types.
 * @param {string} props.acceptLabel - Label for accepted types (e.g. "PDF files").
 * @param {boolean} props.multiple - Allow multiple files.
 * @param {number} props.maxSize - Max file size in bytes.
 * @param {File[]} props.files - Current files (controlled).
 * @param {Function} props.onRemoveFile - Callback to remove a file by index.
 * @param {Function} props.onClearFiles - Callback to clear all files.
 * @param {boolean} props.disabled - Disable upload.
 */
export default function FileUpload({
    onFilesSelected,
    acceptTypes = { 'application/pdf': ['.pdf'] },
    acceptLabel = 'PDF files',
    multiple = true,
    maxSize = 50 * 1024 * 1024,
    files = [],
    onRemoveFile,
    onClearFiles,
    disabled = false,
}) {
    const [error, setError] = useState('');

    const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
        setError('');

        if (rejectedFiles.length > 0) {
            const errors = rejectedFiles.map((f) => {
                const errMsg = f.errors.map(e => e.message).join(', ');
                return `${f.file.name}: ${errMsg}`;
            });
            setError(errors.join('; '));
            return;
        }

        if (acceptedFiles.length > 0) {
            onFilesSelected(acceptedFiles);
        }
    }, [onFilesSelected]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: acceptTypes,
        multiple,
        maxSize,
        disabled,
    });

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const getFileIcon = (filename) => {
        const ext = filename.split('.').pop().toLowerCase();
        const colors = {
            pdf: '#ef4444',
            doc: '#3b82f6',
            docx: '#3b82f6',
        };
        return colors[ext] || '#94a3b8';
    };

    return (
        <div className="file-upload" id="file-upload-zone">
            <div
                {...getRootProps()}
                className={`file-upload__dropzone ${isDragActive ? 'file-upload__dropzone--active' : ''} ${disabled ? 'file-upload__dropzone--disabled' : ''} ${files.length > 0 ? 'file-upload__dropzone--has-files' : ''}`}
            >
                <input {...getInputProps()} id="file-input" />

                <div className="file-upload__content">
                    <div className={`file-upload__icon ${isDragActive ? 'file-upload__icon--active' : ''}`}>
                        <HiOutlineCloudUpload size={48} />
                    </div>

                    {isDragActive ? (
                        <div className="file-upload__text">
                            <h3>Drop your files here</h3>
                            <p>Release to upload</p>
                        </div>
                    ) : (
                        <div className="file-upload__text">
                            <h3>Drag & drop your files here</h3>
                            <p>or <span className="file-upload__browse">browse</span> to select</p>
                            <div className="file-upload__meta">
                                <span>{acceptLabel}</span>
                                <span className="file-upload__separator">•</span>
                                <span>Max {formatSize(maxSize)}</span>
                                {multiple && (
                                    <>
                                        <span className="file-upload__separator">•</span>
                                        <span>Multiple files allowed</span>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {error && (
                <div className="file-upload__error" role="alert" id="upload-error">
                    <span>⚠️ {error}</span>
                </div>
            )}

            {files.length > 0 && (
                <div className="file-upload__files" id="file-list">
                    <div className="file-upload__files-header">
                        <span className="file-upload__files-count">
                            {files.length} file{files.length !== 1 ? 's' : ''} selected
                        </span>
                        {onClearFiles && (
                            <button className="file-upload__clear-btn" onClick={onClearFiles} id="clear-files-btn">
                                <HiOutlineRefresh size={14} />
                                Clear all
                            </button>
                        )}
                    </div>

                    <ul className="file-upload__file-list">
                        {files.map((file, index) => (
                            <li key={`${file.name}-${index}`} className="file-upload__file-item">
                                <div className="file-upload__file-icon" style={{ color: getFileIcon(file.name) }}>
                                    <HiOutlineDocument size={20} />
                                </div>
                                <div className="file-upload__file-info">
                                    <span className="file-upload__file-name" title={file.name}>{file.name}</span>
                                    <span className="file-upload__file-size">{formatSize(file.size)}</span>
                                </div>
                                {onRemoveFile && (
                                    <button
                                        className="file-upload__remove-btn"
                                        onClick={() => onRemoveFile(index)}
                                        aria-label={`Remove ${file.name}`}
                                    >
                                        <HiOutlineX size={16} />
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
