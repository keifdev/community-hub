from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import json
import logging

router = APIRouter(prefix="/audit-logs", tags=["Audit Logs"])
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@router.get("/")
def get_all_audit_logs(db: Session = Depends(get_db)):
    try:
        logs = db.query(models.AuditLog).order_by(models.AuditLog.created_at.desc()).all()
        
        # Convert to dict format for frontend
        result = []
        for log in logs:
            # Handle JSONB details - convert to string if needed
            details = log.details
            if isinstance(details, dict):
                details = json.dumps(details)
            elif details is None:
                details = ""
            
            result.append({
                "id": log.id,
                "user": log.user_id,  # Database has user_id
                "action": log.action,
                "module": log.module,
                "record": log.record_id,  # Database has record_id
                "details": details,
                "created_at": log.created_at
            })
        
        logger.info(f"Found {len(result)} audit logs")
        return result
    except Exception as e:
        logger.error(f"Error fetching audit logs: {str(e)}")
        # Return empty array instead of failing
        return []

@router.get("/export")
def export_audit_logs(db: Session = Depends(get_db)):
    try:
        logs = db.query(models.AuditLog).all()
        import csv
        import io
        
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Timestamp", "User", "Action", "Module", "Details"])
        
        for log in logs:
            details = log.details
            if isinstance(details, dict):
                details = json.dumps(details)
            elif details is None:
                details = ""
            
            writer.writerow([
                log.created_at, 
                log.user_id, 
                log.action, 
                log.module, 
                details
            ])
        
        return output.getvalue()
    except Exception as e:
        logger.error(f"Error exporting audit logs: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")