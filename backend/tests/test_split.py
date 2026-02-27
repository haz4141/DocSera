"""Tests for PDF split functionality."""
import os
import tempfile
import pytest
from PyPDF2 import PdfWriter, PdfReader
from utils.pdf_utils import split_pdf, parse_page_ranges


def create_test_pdf(path: str, num_pages: int = 5) -> str:
    """Create a simple test PDF file."""
    writer = PdfWriter()
    for _ in range(num_pages):
        writer.add_blank_page(width=612, height=792)
    with open(path, "wb") as f:
        writer.write(f)
    return path


class TestParsePageRanges:
    def test_empty_string(self):
        result = parse_page_ranges("", 5)
        assert result == [(0, 0), (1, 1), (2, 2), (3, 3), (4, 4)]

    def test_single_page(self):
        result = parse_page_ranges("3", 5)
        assert result == [(2, 2)]

    def test_range(self):
        result = parse_page_ranges("1-3", 5)
        assert result == [(0, 2)]

    def test_mixed(self):
        result = parse_page_ranges("1-3,5", 5)
        assert result == [(0, 2), (4, 4)]

    def test_out_of_range(self):
        with pytest.raises(ValueError):
            parse_page_ranges("10", 5)

    def test_invalid_range(self):
        with pytest.raises(ValueError):
            parse_page_ranges("3-1", 5)


class TestSplitPdf:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.output_dir = os.path.join(self.temp_dir, "output")
        os.makedirs(self.output_dir)

    def test_split_all_pages(self):
        pdf = create_test_pdf(os.path.join(self.temp_dir, "test.pdf"), 3)
        result = split_pdf(pdf, self.output_dir)
        assert len(result) == 3
        for f in result:
            assert os.path.exists(f)

    def test_split_specific_range(self):
        pdf = create_test_pdf(os.path.join(self.temp_dir, "test.pdf"), 5)
        result = split_pdf(pdf, self.output_dir, "1-3")
        assert len(result) == 1
        reader = PdfReader(result[0])
        assert len(reader.pages) == 3

    def test_split_multiple_ranges(self):
        pdf = create_test_pdf(os.path.join(self.temp_dir, "test.pdf"), 10)
        result = split_pdf(pdf, self.output_dir, "1-3,5,7-9")
        assert len(result) == 3
