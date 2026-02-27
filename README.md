# DocSera — Professional File Management Tool

> Built by **HazTech Digital 2026** 🚀

DocSera is a professional web-based file management tool — like iLovePDF, but yours. Merge PDFs, split PDFs, and convert Word documents to PDF — all from your browser.

![Stage](https://img.shields.io/badge/Stage-1-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features (Stage 1)

| Tool | Description |
|------|-------------|
| **Merge PDF** | Combine multiple PDF files into a single document |
| **Split PDF** | Extract pages by range (e.g., `1-3,5,7-9`) or split all |
| **Word to PDF** | Convert DOC/DOCX to PDF with formatting preserved |

### Key Highlights
- 🎯 Drag & drop file upload
- 📊 Real-time progress tracking
- 🔒 Secure temp file handling with auto-cleanup
- 📱 Fully responsive design
- ⚡ Lightning fast processing
- 🆓 100% free, no watermarks

## 🛠️ Tech Stack

**Frontend:** React + Vite  
**Backend:** Python FastAPI  
**Libraries:** PyPDF2, python-docx, docx2pdf, react-dropzone

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+

### Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 📁 Project Structure

```
DocSera/
├── backend/
│   ├── app.py                 # FastAPI server
│   ├── requirements.txt
│   ├── utils/
│   │   ├── file_utils.py      # File validation & temp storage
│   │   ├── pdf_utils.py       # PDF merge & split
│   │   └── word_utils.py      # Word to PDF conversion
│   └── tests/
├── frontend/
│   └── src/
│       ├── components/        # Reusable UI components
│       ├── pages/             # Tool pages
│       └── utils/api.js       # API client
└── README.md
```

## 🔮 Roadmap

- [ ] Stage 2: Compress PDF, Image to PDF, PDF to Image
- [ ] Stage 3: Excel to PDF, PowerPoint to PDF
- [ ] Docker deployment
- [ ] Custom domain

---

**© 2026 HazTech Digital. All rights reserved.**
