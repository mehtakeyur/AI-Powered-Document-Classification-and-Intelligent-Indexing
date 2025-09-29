import re
import logging
from typing import Tuple, Dict
from decouple import config
import google.generativeai as genai
from transformers import pipeline
from django.core.files.uploadedfile import InMemoryUploadedFile
from PyPDF2 import PdfReader
import docx2txt
try:
    import fitz  # PyMuPDF
except Exception:
    fitz = None

logger = logging.getLogger(__name__)


# -------------------------------------------------------
# Text Extraction
# -------------------------------------------------------
class TextExtractor:
    """Extract text from various document formats."""

    @staticmethod
    def extract_text(file) -> str:
        """
        Extract text from uploaded file based on its extension.
        Returns extracted text as string (first 10k chars).
        """
        try:
            if not file:
                logger.warning("No file provided for text extraction")
                return ""

            # Determine extension
            filename = getattr(file, "name", str(file))
            ext = filename.lower().split(".")[-1] if "." in filename else ""
            logger.info(f"Extracting text from {filename} (type: {ext})")

            # Specialized extractors
            if ext == "pdf":
                text = TextExtractor._extract_pdf_text(file)
                return TextExtractor._clean_text(text)[:10000]
            if ext == "docx":
                try:
                    # Prefer using file.path when available
                    path = getattr(file, 'path', None)
                    text = docx2txt.process(path) if path else ""
                    if not text:
                        # Fallback: read bytes and hope for best
                        file.seek(0)
                        data = file.read()
                        text = data.decode('utf-8', errors='ignore')
                    return TextExtractor._clean_text(text)[:10000]
                except Exception as e:
                    logger.error(f"DOCX extraction error: {e}")
                    return ""

            # Default: treat as text (txt)
            if hasattr(file, "read"):
                file.seek(0)
                content = file.read()
                if isinstance(content, bytes):
                    content = content.decode("utf-8", errors="ignore")
                return TextExtractor._clean_text(content)[:10000]
            else:
                logger.error(f"File object has no read() method: {type(file)}")
                return ""
        except Exception as e:
            logger.error(f"Error extracting text: {e}")
            return ""

    @staticmethod
    def _extract_pdf_text(file) -> str:
        """Extract text from PDF using PyPDF2, fallback to PyMuPDF if needed."""
        # Try PyPDF2
        try:
            # Ensure binary mode
            if hasattr(file, 'open'):
                file.open('rb')
            file.seek(0)
            reader = PdfReader(file)
            texts = []
            for page in reader.pages:
                try:
                    t = page.extract_text() or ""
                except Exception:
                    t = ""
                if t:
                    texts.append(t)
            if hasattr(file, 'close'):
                try: file.close()
                except Exception: pass
            if texts:
                return "\n".join(texts)
        except Exception as e:
            logger.warning(f"PyPDF2 failed, falling back (err: {e})")
        finally:
            try:
                if hasattr(file, 'open'):
                    file.close()
            except Exception:
                pass

        # Fallback to PyMuPDF
        if fitz is not None:
            try:
                path = getattr(file, 'path', None)
                if path:
                    with fitz.open(path) as doc:
                        return "\n".join([page.get_text() for page in doc])
            except Exception as e:
                logger.error(f"PyMuPDF extraction error: {e}")

        # Last resort: decode bytes
        try:
            file.seek(0)
            data = file.read()
            return data.decode('utf-8', errors='ignore')
        except Exception:
            return ""

    @staticmethod
    def _clean_text(text: str) -> str:
        """Remove non-printable characters and collapse whitespace."""
        try:
            # Replace non-printable/control characters
            text = re.sub(r"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]", " ", text)
            # Remove repeated whitespace/newlines
            text = re.sub(r"\s+", " ", text).strip()
            # Remove some common PDF artifacts if present
            text = text.replace("%PDF", " ")
            text = re.sub(r"\b(startxref|endobj|xref|obj|%%EOF)\b", " ", text, flags=re.IGNORECASE)
            return text
        except Exception:
            return text


# -------------------------------------------------------
# Summarization
# -------------------------------------------------------
class EnhancedSummarizer:
    """Generate summaries using Google Gemini AI."""

    def __init__(self):
        api_key = config("GEMINI_API_KEY", default=None)
        if api_key:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel("gemini-pro")
        else:
            logger.warning("GEMINI_API_KEY not configured, summarization will be limited")
            self.model = None

    def generate_summary(self, text: str) -> str:
        """Return a concise 3–5 sentence summary of the text."""
        try:
            if not text or len(text.strip()) < 50:
                return "Text too short to summarize."

            if not self.model:
                return self._simple_summary(text)

            prompt = (
                "Please provide a concise summary of the following document. "
                "The summary should be 3–5 sentences, professional, and highlight key points.\n\n"
                f"Document text:\n{text[:3000]}"
            )
            response = self.model.generate_content(prompt)

            if response and response.text:
                summary = response.text.strip()
                summary = self._postprocess_summary(text, summary)
                logger.info(f"Gemini summary generated ({len(summary)} chars)")
                return summary

            logger.warning("Gemini API returned empty response, using fallback")
            return self._postprocess_summary(text, self._simple_summary(text))

        except Exception as e:
            logger.error(f"Gemini summarization error: {e}")
            return self._postprocess_summary(text, self._simple_summary(text))

    def _simple_summary(self, text: str) -> str:
        """Fallback extractive summary."""
        try:
            sentences = [s.strip() for s in re.split(r"[.!?]+", text) if len(s.strip()) > 20]
            if len(sentences) <= 3:
                return (text[:500] + "...") if len(text) > 500 else text

            parts = [sentences[0], sentences[len(sentences)//2], sentences[-1]]
            summary = " ".join(parts)
            return summary[:1000] + "..." if len(summary) > 1000 else summary
        except Exception as e:
            logger.error(f"Simple summary error: {e}")
            return text[:300] + "..." if len(text) > 300 else text

    def _postprocess_summary(self, original_text: str, summary: str) -> str:
        """Ensure the summary is concise and not a near-duplicate of the source."""
        try:
            if not summary:
                return "No summary available."
            # Clean summary
            summary = TextExtractor._clean_text(summary)
            # If summary is virtually the same as the source start, fallback
            if summary[:400].strip() == TextExtractor._clean_text(original_text)[:400].strip():
                summary = self._simple_summary(original_text)
            # Limit to first 5 sentences
            sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", summary) if s.strip()]
            trimmed = " ".join(sentences[:5]) if sentences else summary
            # Cap total length
            if len(trimmed) > 1200:
                trimmed = trimmed[:1200].rsplit(' ', 1)[0] + '...'
            return trimmed
        except Exception:
            return summary[:1200] + ('...' if len(summary) > 1200 else '')


# -------------------------------------------------------
# Document Classification (Hugging Face Zero-Shot)
# -------------------------------------------------------
class DocumentClassifier:
    """Classify documents into predefined categories using Hugging Face."""

    def __init__(self):
        self.labels = [
            "finance",
            "hr",
            "contracts",
            "legal",
            "technical_reports",
            "invoices",
            "uncategorized",
        ]
        self.classifier = pipeline("zero-shot-classification",
                                   model="facebook/bart-large-mnli")

    def classify_document(self, text: str, filename: str = None) -> Tuple[str, float]:
        """
        Return (category, confidence) using only the zero-shot classifier.
        """
        if not text or len(text.strip()) < 20:
            logger.warning("Text too short for classification")
            return "uncategorized", 0.0
        try:
            result = self.classifier(text, candidate_labels=self.labels, multi_label=False)
            return result["labels"][0], float(result["scores"][0])
        except Exception as e:
            logger.error(f"Hugging Face classification error: {e}")
            return "uncategorized", 0.0


# -------------------------------------------------------
# Main Processing
# -------------------------------------------------------
class EnhancedDocumentProcessor:
    """
    Full pipeline: extract text, classify, summarize, and save results.
    """

    @staticmethod
    def process_classify_and_summarize(document):
        try:
            logger.info(f"Processing document {document.id} - {document.title}")

            if not document.file:
                msg = "No file attached."
                logger.warning(msg)
                document.summary = msg
                document.save(update_fields=["summary"])
                return

            text = TextExtractor.extract_text(document.file)
            if not text or len(text.strip()) < 10:
                msg = "Could not extract readable text."
                logger.warning(msg)
                document.summary = msg
                document.save(update_fields=["summary"])
                return

            # --- Classification ---
            classifier = DocumentClassifier()
            category, confidence = classifier.classify_document(text, document.file.name)
            document.category = category
            document.confidence_score = confidence
            logger.info(f"Classified as '{category}' (confidence {confidence:.2f})")

            # --- Summarization ---
            summarizer = EnhancedSummarizer()
            summary = summarizer.generate_summary(text)
            document.summary = summary

            # Save all updates
            document.save(update_fields=["category", "confidence_score", "summary"])
            logger.info(
                f"Document {document.id} processed successfully: "
                f"Category={category}, Summary length={len(summary)}"
            )

        except Exception as e:
            logger.error(f"Processing error: {e}")
            document.summary = f"Processing failed: {str(e)[:200]}..."
            document.save(update_fields=["summary"])
            raise
