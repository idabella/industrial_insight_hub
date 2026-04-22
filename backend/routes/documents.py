"""
Knowledge Base router — searchable document list.
"""

import json
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from backend.database import get_session
from backend.models import Document, DocumentCreate, DocumentRead

router = APIRouter(prefix="/api/documents", tags=["documents"])


def _doc_to_read(d: Document) -> DocumentRead:
    return DocumentRead(
        id=d.id,
        title=d.title,
        type=d.type,
        category=d.category,
        excerpt=d.excerpt,
        machines=json.loads(d.machines_json),
        date=d.date,
        author=d.author,
    )


@router.get("", response_model=List[DocumentRead])
def list_documents(
    q: Optional[str] = None,
    category: Optional[str] = None,
    session: Session = Depends(get_session),
):
    docs = session.exec(select(Document)).all()

    if q:
        ql = q.lower()
        docs = [
            d for d in docs
            if ql in d.title.lower()
            or ql in d.excerpt.lower()
            or ql in d.machines_json.lower()
        ]

    if category and category not in ("All", "Documents"):
        docs = [d for d in docs if d.category == category]

    return [_doc_to_read(d) for d in docs]


@router.get("/{doc_id}", response_model=DocumentRead)
def get_document(doc_id: str, session: Session = Depends(get_session)):
    d = session.get(Document, doc_id)
    if not d:
        raise HTTPException(status_code=404, detail="Document not found")
    return _doc_to_read(d)


@router.post("", response_model=DocumentRead, status_code=201)
def create_document(doc: DocumentCreate, session: Session = Depends(get_session)):
    db_doc = Document.model_validate(doc)
    session.add(db_doc)
    session.commit()
    session.refresh(db_doc)
    return _doc_to_read(db_doc)
