
from sqlalchemy import Column, Integer, String, Date, TIMESTAMP
from sqlalchemy.sql import func

from app.database import Base


class Student(Base):

    __tablename__ = "students"

    student_id = Column(Integer, primary_key=True, index=True)

    first_name = Column(String(100), nullable=False)

    last_name = Column(String(100), nullable=False)

    email = Column(String(150), unique=True, nullable=False, index=True)

    phone = Column(String(15))

    date_of_birth = Column(Date)

    created_at = Column(TIMESTAMP, server_default=func.now())
