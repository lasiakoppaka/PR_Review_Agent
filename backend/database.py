from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime
from dotenv import load_dotenv
import os

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class Review(Base):
    __tablename__ = "reviews"
    id = Column(Integer, primary_key=True, index=True)
    pr_url = Column(String, nullable=False)
    pr_title = Column(String, nullable=False)
    review_text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)

def save_review(pr_url: str, pr_title: str, review_text: str):
    db = SessionLocal()
    review = Review(pr_url=pr_url, pr_title=pr_title, review_text=review_text)
    db.add(review)
    db.commit()
    db.close()

def get_all_reviews():
    db = SessionLocal()
    reviews = db.query(Review).order_by(Review.created_at.desc()).all()
    db.close()
    return [
        {
            "id": r.id,
            "pr_url": r.pr_url,
            "pr_title": r.pr_title,
            "review_text": r.review_text,
            "created_at": r.created_at.isoformat()
        }
        for r in reviews
    ]