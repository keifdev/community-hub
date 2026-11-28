from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import uuid

router = APIRouter(prefix="/members", tags=["Members"])

@router.get("/")
def get_all_members(db: Session = Depends(get_db)):
    members = db.query(models.Member).all()
    return members

@router.get("/{member_id}")
def get_member(member_id: str, db: Session = Depends(get_db)):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return member

@router.post("/")
def create_member(member_data: dict, db: Session = Depends(get_db)):
    member_id = member_data.get("member_id") or f"KKM-{uuid.uuid4().hex[:6].upper()}"
    
    new_member = models.Member(
        id=uuid.uuid4(),
        member_id=member_id,
        first_name=member_data.get("first_name"),
        middle_name=member_data.get("middle_name"),
        last_name=member_data.get("last_name"),
        contact_number=member_data.get("contact_number"),
        email=member_data.get("email"),
        status=member_data.get("status", "Active"),
    )
    db.add(new_member)
    db.commit()
    db.refresh(new_member)
    return new_member

@router.put("/{member_id}")
def update_member(member_id: str, member_data: dict, db: Session = Depends(get_db)):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    
    if "first_name" in member_data:
        member.first_name = member_data["first_name"]
    if "last_name" in member_data:
        member.last_name = member_data["last_name"]
    if "contact_number" in member_data:
        member.contact_number = member_data["contact_number"]
    if "status" in member_data:
        member.status = member_data["status"]
    if "email" in member_data:
        member.email = member_data["email"]
    
    db.commit()
    db.refresh(member)
    return member

@router.delete("/{member_id}")
def delete_member(member_id: str, db: Session = Depends(get_db)):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    
    db.delete(member)
    db.commit()
    return {"message": "Member deleted successfully", "id": member_id}