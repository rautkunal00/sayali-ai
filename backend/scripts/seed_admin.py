import sys
import os
import uuid
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.models.user import User
from app.core.security import get_password_hash
from app.database import Base, engine, SessionLocal

db = SessionLocal()
try:
    Base.metadata.create_all(bind=engine)
    admin = db.query(User).filter(User.email == 'admin@sayali.ai').first()
    if not admin:
        admin = User(
            id=str(uuid.uuid4()),
            email='admin@sayali.ai',
            full_name='Admin User',
            hashed_password=get_password_hash('admin123'),
            role='admin',
            is_active=True,
            is_superuser=True
        )
        db.add(admin)
        db.commit()
        print('Admin user created: admin@sayali.ai / admin123')
    else:
        print('Admin user already exists')
finally:
    db.close()