"""
DocSera - Main FastAPI Application
Professional file management tool by HazTech Digital 2026.

Stage 1: Merge PDF, Split PDF, Word to PDF
"""

import os
import asyncio
from typing import List, Optional
from contextlib import asynccontextmanager

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel

from utils.file_utils import (
    create_session_dir,
    cleanup_session_dir,
    cleanup_all_temp,
    validate_file_size,
    validate_pdf_file,
    validate_word_file,
    save_upload_file,
    MAX_FILE_SIZE,
)
from utils.pdf_utils import merge_pdfs, split_pdf, create_zip, get_pdf_info
from utils.word_utils import convert_word_to_pdf


# ─── Lifespan ───────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Cleanup temp files on startup and shutdown."""
    cleanup_all_temp()
    yield
    cleanup_all_temp()


# ─── App Setup ──────────────────────────────────────────────
app = FastAPI(
    title="DocSera API",
    description="Professional file management tool by HazTech Digital 2026",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Response Models ───────────────────────────────────────
class HealthResponse(BaseModel):
    status: str
    version: str
    service: str


class PdfInfoResponse(BaseModel):
    num_pages: int
    filename: str


class ErrorResponse(BaseModel):
    detail: str


# ─── Helpers ────────────────────────────────────────────────
def schedule_cleanup(background_tasks: BackgroundTasks, session_dir: str):
    """Schedule cleanup of session directory after response is sent."""
    background_tasks.add_task(cleanup_session_dir, session_dir)


async def read_upload_file(file: UploadFile) -> bytes:
    """Read upload file contents with size validation."""
    contents = await file.read()
    if not validate_file_size(len(contents)):
        raise HTTPException(
            status_code=413,
            detail=f"File '{file.filename}' exceeds the maximum size of 50MB."
        )
    return contents


# ─── Routes ─────────────────────────────────────────────────

@app.get("/", response_model=HealthResponse)
async def root():
    """Health check endpoint."""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service="DocSera API - HazTech Digital 2026"
    )


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service="DocSera API - HazTech Digital 2026"
    )


# ─── PDF Info ───────────────────────────────────────────────

@app.post("/pdf-info", response_model=PdfInfoResponse)
async def pdf_info(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    """Get information about a PDF file (number of pages, etc.)."""
    if not validate_pdf_file(file.filename, file.content_type):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF file.")

    session_dir = create_session_dir()
    schedule_cleanup(background_tasks, session_dir)

    try:
        contents = await read_upload_file(file)
        file_path = save_upload_file(contents, file.filename, session_dir)
        info = get_pdf_info(file_path)
        
        return PdfInfoResponse(
            num_pages=info["num_pages"],
            filename=file.filename,
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read PDF: {str(e)}")


# ─── Merge PDF ──────────────────────────────────────────────

@app.post("/merge")
async def merge_pdf_endpoint(
    files: List[UploadFile] = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    """
    Merge multiple PDF files into a single PDF.
    Files are merged in the order they are uploaded.
    """
    # Validate minimum files
    if len(files) < 2:
        raise HTTPException(
            status_code=400,
            detail="At least 2 PDF files are required for merging."
        )

    session_dir = create_session_dir()

    try:
        file_paths = []

        for file in files:
            # Validate file type
            if not validate_pdf_file(file.filename, file.content_type):
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid file type: '{file.filename}'. Only PDF files are allowed."
                )

            # Read and validate size
            contents = await read_upload_file(file)

            # Save file
            file_path = save_upload_file(contents, file.filename, session_dir)
            file_paths.append(file_path)

        # Merge PDFs
        output_path = os.path.join(session_dir, "merged.pdf")
        merge_pdfs(file_paths, output_path)

        if not os.path.exists(output_path):
            raise HTTPException(status_code=500, detail="Merge failed: output file was not created.")

        schedule_cleanup(background_tasks, session_dir)

        return FileResponse(
            path=output_path,
            filename="docsera_merged.pdf",
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=docsera_merged.pdf"}
        )

    except HTTPException:
        raise
    except Exception as e:
        cleanup_session_dir(session_dir)
        raise HTTPException(status_code=500, detail=f"Merge failed: {str(e)}")


# ─── Split PDF ──────────────────────────────────────────────

@app.post("/split")
async def split_pdf_endpoint(
    file: UploadFile = File(...),
    pages: Optional[str] = Form(None),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    """
    Split a PDF into individual pages or specified page ranges.
    
    - If pages is empty/None, splits into individual pages.
    - Accepts formats like "1-3,5,7-9"
    - Returns a single PDF if one range, or a ZIP archive if multiple.
    """
    # Validate file type
    if not validate_pdf_file(file.filename, file.content_type):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a PDF file."
        )

    session_dir = create_session_dir()

    try:
        # Read and validate size
        contents = await read_upload_file(file)

        # Save file
        file_path = save_upload_file(contents, file.filename, session_dir)

        # Create output directory
        output_dir = os.path.join(session_dir, "split_output")
        os.makedirs(output_dir, exist_ok=True)

        # Split PDF
        split_files = split_pdf(file_path, output_dir, pages)

        if not split_files:
            raise HTTPException(status_code=500, detail="Split produced no output files.")

        schedule_cleanup(background_tasks, session_dir)

        # If single file, return it directly
        if len(split_files) == 1:
            return FileResponse(
                path=split_files[0],
                filename=os.path.basename(split_files[0]),
                media_type="application/pdf",
                headers={
                    "Content-Disposition": f"attachment; filename={os.path.basename(split_files[0])}"
                }
            )

        # Multiple files: create ZIP
        base_name = os.path.splitext(os.path.basename(file.filename))[0]
        zip_path = os.path.join(session_dir, f"{base_name}_split.zip")
        create_zip(split_files, zip_path)

        return FileResponse(
            path=zip_path,
            filename=f"{base_name}_split.zip",
            media_type="application/zip",
            headers={
                "Content-Disposition": f"attachment; filename={base_name}_split.zip"
            }
        )

    except HTTPException:
        raise
    except ValueError as e:
        cleanup_session_dir(session_dir)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        cleanup_session_dir(session_dir)
        raise HTTPException(status_code=500, detail=f"Split failed: {str(e)}")


# ─── Word to PDF ────────────────────────────────────────────

@app.post("/word-to-pdf")
async def word_to_pdf_endpoint(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    """Convert a Word document (DOC/DOCX) to PDF."""
    # Validate file type
    if not validate_word_file(file.filename, file.content_type):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a DOC or DOCX file."
        )

    session_dir = create_session_dir()

    try:
        # Read and validate size
        contents = await read_upload_file(file)

        # Save file
        file_path = save_upload_file(contents, file.filename, session_dir)

        # Create output directory
        output_dir = os.path.join(session_dir, "converted")
        os.makedirs(output_dir, exist_ok=True)

        # Convert
        output_path = convert_word_to_pdf(file_path, output_dir)

        if not os.path.exists(output_path):
            raise HTTPException(
                status_code=500,
                detail="Conversion failed: output file was not created."
            )

        schedule_cleanup(background_tasks, session_dir)

        output_filename = os.path.basename(output_path)

        return FileResponse(
            path=output_path,
            filename=output_filename,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={output_filename}"
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        cleanup_session_dir(session_dir)
        raise HTTPException(status_code=500, detail=f"Conversion failed: {str(e)}")


# ─── Run ────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
