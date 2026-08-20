import os


class PDFParser:
    """
    Parser wrapper to extract text from PDF or TXT files.
    """

    @staticmethod
    def parse(file_path: str) -> str:
        return extract_text_from_file(file_path)


def extract_text_from_file(file_path: str) -> str:
    """
    Extracts plain text content from PDF or TXT files.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".txt":
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

    elif ext == ".pdf":
        text = ""

        # Try importing pypdf
        try:
            import pypdf  # type: ignore

            reader = pypdf.PdfReader(file_path)
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
            if text.strip():
                return text
        except Exception:
            pass

        # Try importing PyPDF2 as fallback
        try:
            import PyPDF2  # type: ignore

            with open(file_path, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
            if text.strip():
                return text
        except Exception:
            pass

        if not text.strip():
            raise ValueError(
                f"Could not extract readable text from PDF: {file_path}. "
                f"Ensure 'pypdf' or 'PyPDF2' is installed."
            )
        return text

    else:
        raise ValueError(
            f"Unsupported file format: {ext}. Only .pdf and .txt are supported."
        )