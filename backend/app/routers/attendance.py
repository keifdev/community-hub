from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import uuid
from datetime import datetime
import logging

router = APIRouter(prefix="/attendance", tags=["Attendance"])
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@router.get("/")
def get_all_attendance(db: Session = Depends(get_db)):
    try:
        attendance = db.query(models.Attendance).all()
        
        # Convert to dict format for frontend
        result = []
        for att in attendance:
            # Get member name
            member = db.query(models.Member).filter(models.Member.id == att.member_id).first()
            member_name = f"{member.first_name} {member.last_name}" if member else "Unknown"
            
            # Get event name
            event = db.query(models.Event).filter(models.Event.id == att.event_id).first()
            event_name = event.title if event else "Unknown Event"
            
            result.append({
                "id": att.id,
                "member_id": att.member_id,
                "member_name": member_name,
                "event_id": att.event_id,
                "event_name": event_name,
                "status": att.status,
                "checked_in_at": att.checked_in_at,
                "created_at": att.created_at
            })
        return result
    except Exception as e:
        logger.error(f"Error getting attendance: {str(e)}")
        return []

@router.post("/")
def create_attendance(attendance_data: dict, db: Session = Depends(get_db)):
    try:
        # Check if member exists
        member_id = attendance_data.get("member_id")
        if not member_id:
            # If no member_id, try to find by name
            member_name = attendance_data.get("member_name")
            if member_name:
                # Try to find member by name
                member = db.query(models.Member).filter(
                    models.Member.first_name + ' ' + models.Member.last_name == member_name
                ).first()
                if member:
                    member_id = member.id
                else:
                    # Create a new member
                    name_parts = member_name.split(' ', 1)
                    first_name = name_parts[0] if len(name_parts) > 0 else member_name
                    last_name = name_parts[1] if len(name_parts) > 1 else ""
                    
                    new_member = models.Member(
                        id=uuid.uuid4(),
                        member_id=f"KKM-{uuid.uuid4().hex[:6].upper()}",
                        first_name=first_name,
                        last_name=last_name,
                        status="Active"
                    )
                    db.add(new_member)
                    db.commit()
                    db.refresh(new_member)
                    member_id = new_member.id
        
        if not member_id:
            raise HTTPException(status_code=400, detail="Member ID or name required")
        
        # Check if event exists, if not create a default one
        event_id = attendance_data.get("event_id")
        if not event_id:
            # Create a default event if none exists
            event = db.query(models.Event).first()
            if not event:
                event = models.Event(
                    id=uuid.uuid4(),
                    title="Sunday Service",
                    description="Weekly Sunday Service",
                    start_date=datetime.now(),
                    status="Upcoming"
                )
                db.add(event)
                db.commit()
                db.refresh(event)
            event_id = event.id
        
        # Create attendance record
        new_attendance = models.Attendance(
            id=uuid.uuid4(),
            event_id=event_id,
            member_id=member_id,
            status=attendance_data.get("status", "present"),
            checked_in_at=datetime.now(),
            recorded_by=attendance_data.get("recorded_by")
        )
        db.add(new_attendance)
        db.commit()
        db.refresh(new_attendance)
        
        # Get member name for response
        member = db.query(models.Member).filter(models.Member.id == member_id).first()
        member_name = f"{member.first_name} {member.last_name}" if member else "Unknown"
        
        return {
            "id": new_attendance.id,
            "member_id": new_attendance.member_id,
            "member_name": member_name,
            "event_id": new_attendance.event_id,
            "status": new_attendance.status,
            "checked_in_at": new_attendance.checked_in_at,
            "message": f"{member_name} checked in successfully!"
        }
    except Exception as e:
        logger.error(f"Error creating attendance: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{attendance_id}")
def update_attendance(attendance_id: str, attendance_data: dict, db: Session = Depends(get_db)):
    attendance = db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()
    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    
    if "status" in attendance_data:
        attendance.status = attendance_data["status"]
    
    db.commit()
    db.refresh(attendance)
    return attendance

@router.delete("/{attendance_id}")
def delete_attendance(attendance_id: str, db: Session = Depends(get_db)):
    attendance = db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()
    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    
    db.delete(attendance)
    db.commit()
    return {"message": "Attendance record deleted successfully"}