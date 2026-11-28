from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import uuid
from datetime import datetime

router = APIRouter(prefix="/events", tags=["Events"])

@router.get("/")
def get_all_events(db: Session = Depends(get_db)):
    events = db.query(models.Event).all()
    return events

@router.post("/")
def create_event(event_data: dict, db: Session = Depends(get_db)):
    new_event = models.Event(
        id=uuid.uuid4(),
        title=event_data.get("title"),
        description=event_data.get("description"),
        location=event_data.get("location"),
        start_date=datetime.fromisoformat(event_data.get("start_date").replace('Z', '+00:00')),
        capacity=event_data.get("capacity", 0),
        status=event_data.get("status", "Upcoming"),
    )
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    return new_event

@router.put("/{event_id}")
def update_event(event_id: str, event_data: dict, db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    for key, value in event_data.items():
        if key == "start_date" and value:
            value = datetime.fromisoformat(value.replace('Z', '+00:00'))
        setattr(event, key, value)
    
    db.commit()
    db.refresh(event)
    return event

@router.delete("/{event_id}")
def delete_event(event_id: str, db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    db.delete(event)
    db.commit()
    return {"message": "Event deleted successfully"}