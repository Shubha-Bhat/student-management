
import strawberry
from datetime import date, datetime
from typing import Optional

from app.database import SessionLocal
from app.models import Student


@strawberry.type
class StudentType:
    student_id: int
    first_name: str
    last_name: str
    email: str
    phone: Optional[str]
    date_of_birth: Optional[date]
    created_at: Optional[datetime]



@strawberry.type
class StudentPage:
    students: list[StudentType]
    total_count: int
    current_page: int
    page_size: int
    total_pages: int

@strawberry.input
class CreateStudentInput:
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None


@strawberry.input
class UpdateStudentInput:
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None

@strawberry.type
class Query:


    @strawberry.field
    def students(
        self,
        page: int = 1,
        page_size: int = 10,
        last_name: Optional[str] = None
    ) -> StudentPage:

        if page < 1:
            raise ValueError("Page must be at least 1")

        if page_size < 1 or page_size > 100:
            raise ValueError("Page size must be between 1 and 100")

        session = SessionLocal()

        try:
        # Start the student query
            query = session.query(Student)

        # Apply search filter if provided
            if last_name:
                query = query.filter(
                    Student.last_name.ilike(f"%{last_name}%")
    )

        # Get total matching student count
            total_count = query.count()

        # Apply pagination
            students = (
                query
                .order_by(Student.student_id)
                .offset((page - 1) * page_size)
                .limit(page_size)
                .all()
            )

            total_pages = (total_count + page_size - 1) // page_size

            student_list = [
                StudentType(
                    student_id=s.student_id,
                    first_name=s.first_name,
                    last_name=s.last_name,
                    email=s.email,
                    phone=s.phone,
                    date_of_birth=s.date_of_birth,
                    created_at=s.created_at
                )
                for s in students
            ]

            return StudentPage(
                students=student_list,
                total_count=total_count,
                current_page=page,
                page_size=page_size,
                total_pages=total_pages
            )

        finally:
            session.close()



@strawberry.type
class Mutation:

    # CREATE STUDENT
    @strawberry.mutation
    def create_student(self, input: CreateStudentInput) -> StudentType:

        session = SessionLocal()

        try:
            student = Student(
                first_name=input.first_name,
                last_name=input.last_name,
                email=input.email,
                phone=input.phone,
                date_of_birth=input.date_of_birth
            )

            session.add(student)
            session.commit()
            session.refresh(student)

            return StudentType(
                student_id=student.student_id,
                first_name=student.first_name,
                last_name=student.last_name,
                email=student.email,
                phone=student.phone,
                date_of_birth=student.date_of_birth,
                created_at=student.created_at
            )

        finally:
            session.close()

    # UPDATE STUDENT
    @strawberry.mutation
    def update_student(
        self,
        student_id: int,
        input: UpdateStudentInput
    ) -> Optional[StudentType]:

        session = SessionLocal()

        try:
            student = session.query(Student).filter(
                Student.student_id == student_id
            ).first()

            if student is None:
                return None

            if input.first_name is not None:
                student.first_name = input.first_name

            if input.last_name is not None:
                student.last_name = input.last_name

            if input.email is not None:
                student.email = input.email

            if input.phone is not None:
                student.phone = input.phone

            if input.date_of_birth is not None:
                student.date_of_birth = input.date_of_birth

            session.commit()
            session.refresh(student)

            return StudentType(
                student_id=student.student_id,
                first_name=student.first_name,
                last_name=student.last_name,
                email=student.email,
                phone=student.phone,
                date_of_birth=student.date_of_birth,
                created_at=student.created_at
            )

        finally:
            session.close()

    # DELETE STUDENT
    @strawberry.mutation
    def delete_student(self, student_id: int) -> bool:

        session = SessionLocal()

        try:
            student = session.query(Student).filter(
                Student.student_id == student_id
            ).first()

            if student is None:
                return False

            session.delete(student)
            session.commit()

            return True

        finally:
            session.close()


schema = strawberry.Schema(
    query=Query,
    mutation=Mutation
)
