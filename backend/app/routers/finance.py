from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models
import uuid
from datetime import datetime

router = APIRouter(prefix="/finance", tags=["Finance"])

@router.get("/income")
def get_income(db: Session = Depends(get_db)):
    income = db.query(models.IncomeTransaction).all()
    return income

@router.get("/expenses")
def get_expenses(db: Session = Depends(get_db)):
    expenses = db.query(models.ExpenseTransaction).all()
    return expenses

@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    total_income = db.query(models.IncomeTransaction).with_entities(models.IncomeTransaction.amount).all()
    total_expenses = db.query(models.ExpenseTransaction).with_entities(models.ExpenseTransaction.amount).all()
    
    return {
        "totalIncome": sum([float(i[0]) for i in total_income]) if total_income else 0,
        "totalExpenses": sum([float(e[0]) for e in total_expenses]) if total_expenses else 0,
    }

@router.post("/income")
def create_income(income_data: dict, db: Session = Depends(get_db)):
    # Get or create category
    category_name = income_data.get("category", "Offerings")
    category = db.query(models.FinancialCategory).filter(
        models.FinancialCategory.name == category_name,
        models.FinancialCategory.type == "income"
    ).first()
    
    if not category:
        category = models.FinancialCategory(
            id=uuid.uuid4(),
            name=category_name,
            type="income"
        )
        db.add(category)
        db.commit()
        db.refresh(category)
    
    new_income = models.IncomeTransaction(
        id=uuid.uuid4(),
        transaction_id=f"INC-{uuid.uuid4().hex[:6].upper()}",
        category_id=category.id,
        amount=income_data.get("amount"),
        description=income_data.get("description"),
        transaction_date=datetime.strptime(income_data.get("transaction_date"), "%Y-%m-%d").date(),
    )
    db.add(new_income)
    db.commit()
    db.refresh(new_income)
    return new_income

@router.post("/expenses")
def create_expense(expense_data: dict, db: Session = Depends(get_db)):
    # Get or create category
    category_name = expense_data.get("category", "Utilities")
    category = db.query(models.FinancialCategory).filter(
        models.FinancialCategory.name == category_name,
        models.FinancialCategory.type == "expense"
    ).first()
    
    if not category:
        category = models.FinancialCategory(
            id=uuid.uuid4(),
            name=category_name,
            type="expense"
        )
        db.add(category)
        db.commit()
        db.refresh(category)
    
    new_expense = models.ExpenseTransaction(
        id=uuid.uuid4(),
        transaction_id=f"EXP-{uuid.uuid4().hex[:6].upper()}",
        category_id=category.id,
        amount=expense_data.get("amount"),
        description=expense_data.get("description"),
        transaction_date=datetime.strptime(expense_data.get("transaction_date"), "%Y-%m-%d").date(),
    )
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    return new_expense

# Add DELETE endpoints for income and expenses
@router.delete("/income/{transaction_id}")
def delete_income(transaction_id: str, db: Session = Depends(get_db)):
    income = db.query(models.IncomeTransaction).filter(
        models.IncomeTransaction.id == transaction_id
    ).first()
    
    if not income:
        raise HTTPException(status_code=404, detail="Income transaction not found")
    
    db.delete(income)
    db.commit()
    return {"message": "Income transaction deleted successfully"}

@router.delete("/expenses/{transaction_id}")
def delete_expense(transaction_id: str, db: Session = Depends(get_db)):
    expense = db.query(models.ExpenseTransaction).filter(
        models.ExpenseTransaction.id == transaction_id
    ).first()
    
    if not expense:
        raise HTTPException(status_code=404, detail="Expense transaction not found")
    
    db.delete(expense)
    db.commit()
    return {"message": "Expense transaction deleted successfully"}