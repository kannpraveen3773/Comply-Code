import os
import shutil
import zipfile
from typing import List
from .logger import get_logger

logger = get_logger("file_utils")

def save_upload_file(upload_file, destination: str):
    try:
        os.makedirs(os.path.dirname(destination), exist_ok=True)
        with open(destination, "wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
        return True
    except Exception as e:
        logger.error(f"Failed to save uploaded file to {destination}: {e}")
        return False

def extract_zip(zip_path: str, extract_to: str):
    try:
        os.makedirs(extract_to, exist_ok=True)
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(extract_to)
        return True
    except Exception as e:
        logger.error(f"Failed to extract zip file {zip_path}: {e}")
        return False

def find_files_by_extension(directory: str, extension: str) -> List[str]:
    """Recursively find all files with the given extension in a directory."""
    matched_files = []
    if not os.path.exists(directory):
        return matched_files
        
    for root, _, files in os.walk(directory):
        for file in files:
            if file.endswith(extension):
                matched_files.append(os.path.join(root, file))
    return matched_files

def read_file_content(file_path: str) -> str:
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    except Exception as e:
        logger.error(f"Failed to read file {file_path}: {e}")
        return ""
