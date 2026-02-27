"""
DocSera - Word Document Utility Functions
Handles Word to PDF conversion.
"""

import os
import subprocess
import platform
import shutil
from typing import Optional


def convert_word_to_pdf(input_path: str, output_dir: str) -> str:
    """
    Convert a Word document (DOC/DOCX) to PDF.
    
    Uses LibreOffice for conversion as it works cross-platform without
    requiring Microsoft Word. Falls back to docx2pdf on Windows if available.
    
    Args:
        input_path: Path to the Word document.
        output_dir: Directory to save the converted PDF.
    
    Returns:
        Path to the converted PDF file.
    
    Raises:
        RuntimeError: If conversion fails.
        FileNotFoundError: If input file doesn't exist.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input file not found: {input_path}")

    base_name = os.path.splitext(os.path.basename(input_path))[0]
    output_path = os.path.join(output_dir, f"{base_name}.pdf")

    # Try docx2pdf first on Windows (uses Microsoft Word COM automation)
    if platform.system() == "Windows":
        try:
            from docx2pdf import convert
            convert(input_path, output_path)
            if os.path.exists(output_path):
                return output_path
        except Exception:
            pass  # Fall through to LibreOffice

    # Try LibreOffice conversion (cross-platform)
    libreoffice_path = _find_libreoffice()
    if libreoffice_path:
        try:
            result = subprocess.run(
                [
                    libreoffice_path,
                    "--headless",
                    "--convert-to", "pdf",
                    "--outdir", output_dir,
                    input_path
                ],
                capture_output=True,
                text=True,
                timeout=120  # 2 minute timeout
            )

            if result.returncode == 0 and os.path.exists(output_path):
                return output_path
            
            # LibreOffice may create the file with slightly different name
            for f in os.listdir(output_dir):
                if f.endswith(".pdf"):
                    actual_path = os.path.join(output_dir, f)
                    if actual_path != output_path:
                        shutil.move(actual_path, output_path)
                    return output_path

        except subprocess.TimeoutExpired:
            raise RuntimeError("Conversion timed out. The file may be too large or complex.")
        except Exception as e:
            raise RuntimeError(f"LibreOffice conversion failed: {str(e)}")

    # Try python-docx + reportlab as last resort (basic conversion)
    try:
        return _convert_with_python_docx(input_path, output_path)
    except Exception as e:
        raise RuntimeError(
            f"Word to PDF conversion failed. Please ensure LibreOffice or "
            f"Microsoft Word is installed. Error: {str(e)}"
        )


def _find_libreoffice() -> Optional[str]:
    """Find the LibreOffice executable path."""
    system = platform.system()

    if system == "Windows":
        paths = [
            r"C:\Program Files\LibreOffice\program\soffice.exe",
            r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
        ]
        for path in paths:
            if os.path.exists(path):
                return path
    elif system == "Darwin":  # macOS
        path = "/Applications/LibreOffice.app/Contents/MacOS/soffice"
        if os.path.exists(path):
            return path
    else:  # Linux
        for cmd in ["libreoffice", "soffice"]:
            if shutil.which(cmd):
                return cmd

    # Try generic which
    for cmd in ["libreoffice", "soffice"]:
        found = shutil.which(cmd)
        if found:
            return found

    return None


def _convert_with_python_docx(input_path: str, output_path: str) -> str:
    """
    Basic Word to PDF conversion using python-docx and reportlab.
    This is a fallback that handles basic text content but may not
    preserve complex formatting.
    """
    from docx import Document
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
    from reportlab.lib.units import inch
    from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT

    doc = Document(input_path)
    pdf = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=72
    )

    styles = getSampleStyleSheet()
    story = []

    # Map heading styles
    heading_map = {
        'Heading 1': 'Heading1',
        'Heading 2': 'Heading2',
        'Heading 3': 'Heading3',
    }

    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            story.append(Spacer(1, 12))
            continue

        style_name = heading_map.get(para.style.name, 'Normal')
        
        try:
            style = styles[style_name]
        except KeyError:
            style = styles['Normal']

        story.append(Paragraph(text, style))
        story.append(Spacer(1, 6))

    if not story:
        story.append(Paragraph("(Empty document)", styles['Normal']))

    pdf.build(story)
    return output_path
