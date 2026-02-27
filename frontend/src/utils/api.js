/**
 * DocSera API Client
 * Handles all communication with the FastAPI backend.
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 300000, // 5 minutes for large files
});

/**
 * Merge multiple PDF files into one.
 * @param {File[]} files - Array of PDF File objects.
 * @param {Function} onProgress - Progress callback (0-100).
 * @returns {Promise<Blob>} - Merged PDF blob.
 */
export async function mergePdfs(files, onProgress) {
    const formData = new FormData();
    files.forEach((file) => {
        formData.append('files', file);
    });

    const response = await api.post('/merge', formData, {
        responseType: 'blob',
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
                const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                onProgress(percent);
            }
        },
    });

    return response.data;
}

/**
 * Split a PDF file into pages or ranges.
 * @param {File} file - PDF file.
 * @param {string} pages - Optional page ranges (e.g. "1-3,5,7-9").
 * @param {Function} onProgress - Progress callback.
 * @returns {Promise<Blob>} - Split PDF or ZIP blob.
 */
export async function splitPdf(file, pages, onProgress) {
    const formData = new FormData();
    formData.append('file', file);
    if (pages && pages.trim()) {
        formData.append('pages', pages.trim());
    }

    const response = await api.post('/split', formData, {
        responseType: 'blob',
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
                const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                onProgress(percent);
            }
        },
    });

    return response.data;
}

/**
 * Convert Word document to PDF.
 * @param {File} file - DOC/DOCX file.
 * @param {Function} onProgress - Progress callback.
 * @returns {Promise<Blob>} - Converted PDF blob.
 */
export async function wordToPdf(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/word-to-pdf', formData, {
        responseType: 'blob',
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
                const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                onProgress(percent);
            }
        },
    });

    return response.data;
}

/**
 * Get info about a PDF file.
 * @param {File} file - PDF file.
 * @returns {Promise<{num_pages: number, filename: string}>}
 */
export async function getPdfInfo(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/pdf-info', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
}

/**
 * Download a blob as a file.
 * @param {Blob} blob - The blob to download.
 * @param {string} filename - The download filename.
 */
export function downloadBlob(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}

/**
 * Health check.
 */
export async function healthCheck() {
    const response = await api.get('/health');
    return response.data;
}

export default api;
