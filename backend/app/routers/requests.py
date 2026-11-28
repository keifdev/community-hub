from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import uuid
from datetime import datetime

router = APIRouter(prefix="/requests", tags=["Requests"])

@router.get("/")
def get_all_requests(db: Session = Depends(get_db)):
    requests = db.query(models.Request).all()
    
    result = []
    for req in requests:
        result.append({
            "id": req.id,
            "type": req.type,
            "requester": req.requester_id,  # Maps to requester_id
            "description": req.description,
            "status": req.status,
            "priority": req.priority,
            "assigned_to": req.assigned_to,
            "request_date": req.request_date,
            "created_at": req.created_at,
            "updated_at": req.updated_at
        })
    return result

@router.post("/")
def create_request(request_data: dict, db: Session = Depends(get_db)):
    # Get requester name from frontend
    requester_name = request_data.get("requester")
    
    # Try to find an existing member with this name
    # Split name into first and last (simple approach)
    name_parts = requester_name.split(' ', 1) if requester_name else ["", ""]
    first_name = name_parts[0] if len(name_parts) > 0 else ""
    last_name = name_parts[1] if len(name_parts) > 1 else ""
    
    # Look for existing member
    member = None
    if first_name:
        member = db.query(models.Member).filter(
            models.Member.first_name.ilike(f"%{first_name}%")
        ).first()
    
    # If no member found, create one
    if not member:
        member = models.Member(
            id=uuid.uuid4(),
            member_id=f"KKM-{uuid.uuid4().hex[:6].upper()}",
            first_name=first_name or requester_name,
            last_name=last_name or "",
            status="Active"
        )
        db.add(member)
        db.commit()
        db.refresh(member)
    
    new_request = models.Request(
        id=uuid.uuid4(),
        type=request_data.get("type"),
        requester_id=member.id,  # Use the member's UUID
        description=request_data.get("description"),
        priority=request_data.get("priority", "Medium"),
        status=request_data.get("status", "Pending"),
        request_date=datetime.strptime(request_data.get("request_date"), "%Y-%m-%d").date() if request_data.get("request_date") else datetime.now().date(),
    )
    db.add(new_request)
    db.commit()
    db.refresh(new_request)
    return new_request

@router.put("/{request_id}")
def update_request(request_id: str, request_data: dict, db: Session = Depends(get_db)):
    req = db.query(models.Request).filter(models.Request.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    for key, value in request_data.items():
        setattr(req, key, value)
    
    db.commit()
    db.refresh(req)
    return req

@router.delete("/{request_id}")
def delete_request(request_id: str, db: Session = Depends(get_db)):
    req = db.query(models.Request).filter(models.Request.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    db.delete(req)
    db.commit()
    return {"message": "Request deleted successfully"}