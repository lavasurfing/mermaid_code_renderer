from fastapi import FastAPI
from pydantic import BaseModel

from app.models.user import Base, engine
from app.routers.auth import router as auth_router

app = FastAPI(docs_url="/docs", redoc_url="/redoc", title="My FastAPI Application", description="This is a sample FastAPI application.", version="1.0.0")
app.include_router(auth_router)


class Item(BaseModel):
    name: str
    description: str = None
    price: float
    tax: float = None


@app.get("/")
def read_root():
    return {"message": "Hello, World!"}


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000, log_level="info")

