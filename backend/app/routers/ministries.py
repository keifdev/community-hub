from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import uuid

router = APIRouter(prefix="/ministries", tags=["Programs"])

@router.get("/")
def get_all_ministries(db: Session = Depends(get_db)):
    ministries = db.query(models.Ministry).all()
    return ministries

@router.post("/")
def create_ministry(ministry_data: dict, db: Session = Depends(get_db)):
    new_ministry = models.Ministry(
        id=uuid.uuid4(),
        name=ministry_data.get("name"),
        description=ministry_data.get("description"),
        icon=ministry_data.get("icon"),
    )
    db.add(new_ministry)
    db.commit()
    db.refresh(new_ministry)
    return new_ministry

@router.put("/{ministry_id}")
def update_ministry(ministry_id: str, ministry_data: dict, db: Session = Depends(get_db)):
    ministry = db.query(models.Ministry).filter(models.Ministry.id == ministry_id).first()
    if not ministry:
        raise HTTPException(status_code=404, detail="Ministry not found")
    
    for key, value in ministry_data.items():
        setattr(ministry, key, value)
    
    db.commit()
    db.refresh(ministry)
    return ministry

@router.delete("/{ministry_id}")
def delete_ministry(ministry_id: str, db: Session = Depends(get_db)):
    ministry = db.query(models.Ministry).filter(models.Ministry.id == ministry_id).first()
    if not ministry:
        raise HTTPException(status_code=404, detail="Ministry not found")
    
    db.delete(ministry)
    db.commit()
    return {"message": "Ministry deleted successfully"}