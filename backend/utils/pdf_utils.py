"""
DocSera - PDF Utility Functions
Handles PDF merging and splitting operations.
"""

import os
import zipfile
from typing import List, Optional, Tuple
from PyPDF2 import PdfReader, PdfWriter, PdfMerger
from PyPDF2.errors import PdfReadError


def merge_pdfs(file_paths: List[str], output_path: str) -> str:
    """
    Merge multiple PDF files into a single PDF.
    
    Args:
        file_paths: List of paths to PDF files to merge (in order).
        output_path: Path for the merged output PDF.
    
    Returns:
        Path to the merged PDF file.
    
    Raises:
        ValueError: If less than 2 files provided.
        PdfReadError: If any PDF file is corrupt.
    """
    if len(file_paths) < 2:
        raise ValueError("At least 2 PDF files are required for merging.")

    merger = PdfMerger()

    try:
        for file_path in file_paths:
            # Validate each PDF can be read
            try:
                reader = PdfReader(file_path)
                _ = len(reader.pages)  # Force reading to detect corruption
            except Exception as e:
                raise PdfReadError(
                    f"Failed to read PDF '{os.path.basename(file_path)}': {str(e)}"
                )
            merger.append(file_path)

        merger.write(output_path)
        return output_path
    finally:
        merger.close()


def get_pdf_info(file_path: str) -> dict:
    """Get information about a PDF file."""
    try:
        reader = PdfReader(file_path)
        return {
            "num_pages": len(reader.pages),
            "is_encrypted": reader.is_encrypted,
            "metadata": {
                "title": reader.metadata.title if reader.metadata else None,
                "author": reader.metadata.author if reader.metadata else None,
            }
        }
    except Exception as e:
        raise PdfReadError(f"Failed to read PDF: {str(e)}")


def parse_page_ranges(range_str: str, total_pages: int) -> List[Tuple[int, int]]:
    """
    Parse page range string into list of (start, end) tuples (0-indexed).
    
    Supports formats:
        - "1-3" -> pages 1 to 3
        - "1,3,5" -> pages 1, 3, 5
        - "1-3,5,7-9" -> pages 1-3, 5, 7-9
        - Empty string -> all pages individually
    
    Args:
        range_str: Comma-separated page ranges.
        total_pages: Total number of pages in the PDF.
    
    Returns:
        List of (start_page, end_page) tuples (0-indexed, inclusive).
    """
    if not range_str or range_str.strip() == "":
        # Return each page individually
        return [(i, i) for i in range(total_pages)]

    ranges = []
    parts = range_str.strip().split(",")

    for part in parts:
        part = part.strip()
        if not part:
            continue

        if "-" in part:
            try:
                start, end = part.split("-", 1)
                start = int(start.strip()) - 1  # Convert to 0-indexed
                end = int(end.strip()) - 1

                if start < 0 or end < 0:
                    raise ValueError(f"Page numbers must be positive: {part}")
                if start >= total_pages or end >= total_pages:
                    raise ValueError(
                        f"Page range {part} exceeds total pages ({total_pages})"
                    )
                if start > end:
                    raise ValueError(f"Invalid range: {part}")

                ranges.append((start, end))
            except ValueError as e:
                if "invalid literal" in str(e):
                    raise ValueError(f"Invalid page range format: {part}")
                raise
        else:
            try:
                page = int(part.strip()) - 1  # Convert to 0-indexed
                if page < 0 or page >= total_pages:
                    raise ValueError(
                        f"Page {part} is out of range (1-{total_pages})"
                    )
                ranges.append((page, page))
            except ValueError as e:
                if "invalid literal" in str(e):
                    raise ValueError(f"Invalid page number: {part}")
                raise

    if not ranges:
        raise ValueError("No valid page ranges provided")

    return ranges


def split_pdf(
    file_path: str,
    output_dir: str,
    page_ranges: Optional[str] = None
) -> List[str]:
    """
    Split a PDF into multiple files based on page ranges.
    
    Args:
        file_path: Path to the source PDF.
        output_dir: Directory to save split PDF files.
        page_ranges: Optional page range string (e.g., "1-3,5,7-9").
    
    Returns:
        List of paths to the split PDF files.
    """
    try:
        reader = PdfReader(file_path)
    except Exception as e:
        raise PdfReadError(f"Failed to read PDF: {str(e)}")

    total_pages = len(reader.pages)

    if total_pages == 0:
        raise ValueError("PDF has no pages")

    ranges = parse_page_ranges(page_ranges or "", total_pages)
    output_files = []
    base_name = os.path.splitext(os.path.basename(file_path))[0]

    for idx, (start, end) in enumerate(ranges):
        writer = PdfWriter()

        for page_num in range(start, end + 1):
            writer.add_page(reader.pages[page_num])

        if start == end:
            output_name = f"{base_name}_page_{start + 1}.pdf"
        else:
            output_name = f"{base_name}_pages_{start + 1}-{end + 1}.pdf"

        output_path = os.path.join(output_dir, output_name)
        
        with open(output_path, "wb") as f:
            writer.write(f)

        output_files.append(output_path)

    return output_files


def create_zip(file_paths: List[str], zip_path: str) -> str:
    """
    Create a ZIP archive from a list of files.
    
    Args:
        file_paths: List of file paths to include in the ZIP.
        zip_path: Output path for the ZIP file.
    
    Returns:
        Path to the created ZIP file.
    """
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for file_path in file_paths:
            arcname = os.path.basename(file_path)
            zipf.write(file_path, arcname)

    return zip_path
