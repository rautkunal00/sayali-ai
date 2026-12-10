import uuid
import random
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, Token, SendVerificationOtp, OtpSent, VerificationOtp
from app.core.security import verify_password, get_password_hash, create_access_token
from app.config import settings
from app.utils.logging import logger

router = APIRouter(prefix="/auth", tags=["Authentication"])

OTP_TTL_MINUTES = 5

def send_otp_email(email: str, otp: str):
    smtp_user = settings.GMAIL_USER
    smtp_password = settings.GMAIL_PASSWORD
    if not smtp_user or not smtp_password:
        return
    msg = MIMEMultipart('alternative')
    msg['From'] = smtp_user
    msg['To'] = email
    msg['Subject'] = "Your Sayali AI Verification Code"
    body = f"Your verification code is: {otp}\n\nThis code expires in {OTP_TTL_MINUTES} minutes."
    msg.attach(MIMEText(body, 'plain'))
    try:
        with smtplib.SMTP('smtp.gmail.com', 587) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.sendmail(smtp_user, email, msg.as_string())
    except Exception as exc:
        logger.warning(f"Failed to send OTP email to {email}: {exc}")

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.execute(select(User).where(User.email == user_in.email)).scalar_one_or_none()
    if existing_user:
      raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    hashed_pwd = get_password_hash(user_in.password)
    new_user = User(
        id=user_id,
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=hashed_pwd,
        role=user_in.role,
        is_active=True,
        is_verified=False,
        is_superuser=(user_in.role == "admin")
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/send-verification-otp", response_model=OtpSent)
def send_verification_otp(otp_data: SendVerificationOtp, db: Session = Depends(get_db)):
    user = db.execute(select(User).where(User.email == otp_data.email)).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    otp = str(random.randint(100000, 999999))
    user.verification_otp = otp
    user.otp_expires_at = datetime.utcnow() + timedelta(minutes=OTP_TTL_MINUTES)
    db.commit()
    
    send_otp_email(user.email, otp)
    return OtpSent(message="Verification OTP sent to your email")

@router.post("/verify-otp")
def verify_otp(otp_data: VerificationOtp, db: Session = Depends(get_db)):
    user = db.execute(select(User).where(User.email == otp_data.email)).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if not user.verification_otp or user.verification_otp != otp_data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    if user.otp_expires_at and user.otp_expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP expired")
    
    user.is_verified = True
    user.verification_otp = None
    user.otp_expires_at = None
    db.commit()
    
    access_token = create_access_token(data={"sub": user.email, "role": user.role})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/get-otp")
def get_otp(email: str, db: Session = Depends(get_db)):
    # DEBUG-ONLY. Off by default; when enabled it exposes a live OTP to any
    # unauthenticated caller, so it must never be turned on in production.
    if not settings.DEBUG_MODE:
        raise HTTPException(status_code=403, detail="Debug endpoints disabled")
    logger.warning(f"get-otp accessed for {email} (DEBUG_MODE enabled)")
    user = db.execute(select(User).where(User.email == email)).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"otp": user.verification_otp, "expires_at": str(user.otp_expires_at)}

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.execute(select(User).where(User.email == form_data.username)).scalar_one_or_none()
    if not user or not verify_password(form_data.password, user.hashed_password):
      raise HTTPException(status_code=400, detail="Incorrect email or password")
    if not user.is_active:
      raise HTTPException(status_code=400, detail="Inactive user account")
    if not user.is_verified:
      raise HTTPException(status_code=400, detail="Please verify your email first")
    
    access_token = create_access_token(data={"sub": user.email, "role": user.role})
    return {"access_token": access_token, "token_type": "bearer"}