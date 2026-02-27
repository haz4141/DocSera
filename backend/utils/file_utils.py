"""
DocSera - File Utility Functions
Handles file validation, temporary storage, and cleanup.
"""

import os
import uuid
import shutil
import tempfile
from pathlib import Path
from typing import List, Optional

# Maximum file size: 50MB
MAX_FILE_SIZE = 50 * 1024 * 1024

ALLOWED_PDF_TYPES = [
    "application/pdf",
]

ALLOWED_WORD_TYPES = [
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]

TEMP_DIR = os.path.join(tempfile.gettempdir(), "docsera_temp")


def ensure_temp_dir() -> str:
    """Ensure the temporary directory exists and return its path."""
    os.makedirs(TEMP_DIR, exist_ok=True)
    return TEMP_DIR


def create_session_dir() -> str:
    """Create a unique session directory for file processing."""
    session_id = str(uuid.uuid4())
    session_dir = os.path.join(ensure_temp_dir(), session_id)
    os.makedirs(session_dir, exist_ok=True)
    return session_dir


def cleanup_session_dir(session_dir: str) -> None:
    """Remove a session directory and all its contents."""
    try:
        if os.path.exists(session_dir):
            shutil.rmtree(session_dir)
    except Exception as e:
        print(f"Warning: Failed to cleanup {session_dir}: {e}")


def cleanup_all_temp() -> None:
    """Remove all temporary files."""
    try:
        if os.path.exists(TEMP_DIR):
            shutil.rmtree(TEMP_DIR)
            os.makedirs(TEMP_DIR, exist_ok=True)
    except Exception as e:
        print(f"Warning: Failed to cleanup temp dir: {e}")


def validate_file_size(file_size: int) -> bool:
    """Check if file size is within the allowed limit."""
    return file_size <= MAX_FILE_SIZE


def validate_pdf_file(filename: str, content_type: Optional[str] = None) -> bool:
    """Validate that a file is a PDF."""
    if content_type and content_type in ALLOWED_PDF_TYPES:
        return True
    return filename.lower().endswith(".pdf")


def validate_word_file(filename: str, content_type: Optional[str] = None) -> bool:
    """Validate that a file is a Word document."""
    if content_type and content_type in ALLOWED_WORD_TYPES:
        return True
    return filename.lower().endswith((".doc", ".docx"))


def save_upload_file(file_content: bytes, filename: str, session_dir: str) -> str:
    """Save uploaded file to session directory and return the file path."""
    safe_filename = sanitize_filename(filename)
    file_path = os.path.join(session_dir, safe_filename)

    # Handle name conflicts
    counter = 1
    base, ext = os.path.splitext(safe_filename)
    while os.path.exists(file_path):
        file_path = os.path.join(session_dir, f"{base}_{counter}{ext}")
        counter += 1

    with open(file_path, "wb") as f:
        f.write(file_content)

    return file_path


def sanitize_filename(filename: str) -> str:
    """Sanitize filename to prevent path traversal attacks."""
    # Remove any path components
    filename = os.path.basename(filename)
    # Remove potentially dangerous characters
    dangerous_chars = ['..', '/', '\\', '\0', '<', '>', '|', '"', '?', '*']
    for char in dangerous_chars:
        filename = filename.replace(char, '_')
    # Ensure filename is not empty
    if not filename or filename.startswith('.'):
        filename = f"file_{uuid.uuid4().hex[:8]}{os.path.splitext(filename)[1]}"
    return filename
