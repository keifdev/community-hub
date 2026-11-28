from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import uuid
from datetime import datetime

router = APIRouter(prefix="/announcements", tags=["Announcements"])

@router.get("/")
def get_all_announcements(db: Session = Depends(get_db)):
    announcements = db.query(models.Announcement).all()
    
    # Convert to dict format for frontend - MAP author_id to author
    result = []
    for ann in announcements:
        result.append({
            "id": ann.id,
            "title": ann.title,
            "content": ann.content,
            "author": ann.author_id,  # Database has author_id
            "status": ann.status or "Draft",
            "tags": ["General"],
            "target_ministry_id": ann.target_ministry_id,
            "published_at": ann.published_at,
            "created_at": ann.created_at,
            "updated_at": ann.updated_at
        })
    return result

@router.post("/")
def create_announcement(announcement_data: dict, db: Session = Depends(get_db)):
    # Get author_id (for now, use None since we don't have user system fully set up)
    author_id = announcement_data.get("author_id")
    
    new_announcement = models.Announcement(
        id=uuid.uuid4(),
        title=announcement_data.get("title"),
        content=announcement_data.get("content"),
        author_id=author_id,  # Use author_id
        status=announcement_data.get("status", "Draft"),
        published_at=datetime.now() if announcement_data.get("status") == "Published" else None,
    )
    db.add(new_announcement)
    db.commit()
    db.refresh(new_announcement)
    return new_announcement

@router.put("/{announcement_id}")
def update_announcement(announcement_id: str, announcement_data: dict, db: Session = Depends(get_db)):
    announcement = db.query(models.Announcement).filter(models.Announcement.id == announcement_id).first()
    if not announcement:
        raise HTTPException(status_code=404, detail="Announcement not found")
    
    for key, value in announcement_data.items():
        if key == "status" and value == "Published" and announcement.status != "Published":
            announcement.published_at = datetime.now()
        setattr(announcement, key, value)
    
    db.commit()
    db.refresh(announcement)
    return announcement

@router.delete("/{announcement_id}")
def delete_announcement(announcement_id: str, db: Session = Depends(get_db)):
    announcement = db.query(models.Announcement).filter(models.Announcement.id == announcement_id).first()
    if not announcement:
        raise HTTPException(status_code=404, detail="Announcement not found")
    
    db.delete(announcement)
    db.commit()
    return {"message": "Announcement deleted successfully"}