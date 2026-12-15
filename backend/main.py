
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter

from app.schema import schema

app = FastAPI(title="Student Management System")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://student-management-je4j.vercel.app",
    "https://ambitious-stone-015956b10.3.azurestaticapps.net"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect GraphQL
graphql_app = GraphQLRouter(schema)

app.include_router(graphql_app, prefix="/graphql")
