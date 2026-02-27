"""Tests for PDF merge functionality."""
import os
import tempfile
import pytest
from PyPDF2 import PdfWriter
from utils.pdf_utils import merge_pdfs


def create_test_pdf(path: str, num_pages: int = 1) -> str:
    """Create a simple test PDF file."""
    writer = PdfWriter()
    for _ in range(num_pages):
        writer.add_blank_page(width=612, height=792)
    with open(path, "wb") as f:
        writer.write(f)
    return path


class TestMergePdfs:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()

    def test_merge_two_pdfs(self):
        pdf1 = create_test_pdf(os.path.join(self.temp_dir, "test1.pdf"), 2)
        pdf2 = create_test_pdf(os.path.join(self.temp_dir, "test2.pdf"), 3)
        output = os.path.join(self.temp_dir, "merged.pdf")

        result = merge_pdfs([pdf1, pdf2], output)
        assert os.path.exists(result)

        from PyPDF2 import PdfReader
        reader = PdfReader(result)
        assert len(reader.pages) == 5

    def test_merge_three_pdfs(self):
        pdfs = [
            create_test_pdf(os.path.join(self.temp_dir, f"test{i}.pdf"), i + 1)
            for i in range(3)
        ]
        output = os.path.join(self.temp_dir, "merged.pdf")

        result = merge_pdfs(pdfs, output)
        assert os.path.exists(result)

        from PyPDF2 import PdfReader
        reader = PdfReader(result)
        assert len(reader.pages) == 6  # 1 + 2 + 3

    def test_merge_single_file_raises(self):
        pdf1 = create_test_pdf(os.path.join(self.temp_dir, "test1.pdf"))
        output = os.path.join(self.temp_dir, "merged.pdf")

        with pytest.raises(ValueError, match="At least 2"):
            merge_pdfs([pdf1], output)

    def test_merge_empty_list_raises(self):
        output = os.path.join(self.temp_dir, "merged.pdf")
        with pytest.raises(ValueError):
            merge_pdfs([], output)
