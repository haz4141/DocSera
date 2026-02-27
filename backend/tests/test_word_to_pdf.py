"""Tests for Word to PDF conversion."""
import os
import tempfile
import pytest
from docx import Document


class TestWordToPdf:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.output_dir = os.path.join(self.temp_dir, "output")
        os.makedirs(self.output_dir)

    def create_test_docx(self, filename: str = "test.docx") -> str:
        """Create a simple test DOCX file."""
        doc = Document()
        doc.add_heading("Test Document", level=1)
        doc.add_paragraph("This is a test paragraph.")
        doc.add_paragraph("Another paragraph with some content.")
        path = os.path.join(self.temp_dir, filename)
        doc.save(path)
        return path

    def test_file_not_found(self):
        from utils.word_utils import convert_word_to_pdf
        with pytest.raises(FileNotFoundError):
            convert_word_to_pdf("/nonexistent/file.docx", self.output_dir)

    def test_create_test_docx(self):
        """Verify test DOCX creation works."""
        path = self.create_test_docx()
        assert os.path.exists(path)
        doc = Document(path)
        assert len(doc.paragraphs) > 0
