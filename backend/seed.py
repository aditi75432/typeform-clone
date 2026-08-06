# backend/seed.py
from database import SessionLocal, engine, Base
import models
import json
from datetime import datetime, timedelta

def seed_database():
    db = SessionLocal()

    # Clear existing data to prevent duplicates on multiple runs
    db.query(models.Answer).delete()
    db.query(models.FormResponse).delete()
    db.query(models.Question).delete()
    db.query(models.Form).delete()
    db.query(models.User).delete()
    
    print("Database cleared. Injecting seed data...")

    # 1. Create Default User
    user = models.User(email="creator@typeformclone.com", name="Demo Creator")
    db.add(user)
    db.commit()
    db.refresh(user)

    # 2. Create a Demo Form
    form = models.Form(
        title="Software Engineering Satisfaction Survey",
        is_published=True,
        owner_id=user.id
    )
    db.add(form)
    db.commit()
    db.refresh(form)

    # 3. Create Questions
    questions = [
        models.Question(
            form_id=form.id,
            type="short_text",
            title="What is your name?",
            description="We'd love to know who we're talking to.",
            is_required=True,
            order=0,
            properties={}
        ),
        models.Question(
            form_id=form.id,
            type="multiple_choice",
            title="Which framework do you enjoy working with the most?",
            description="Pick your favorite frontend tool.",
            is_required=True,
            order=1,
            properties={"choices": ["React / Next.js", "Vue / Nuxt", "Angular", "Svelte"]}
        ),
        models.Question(
            form_id=form.id,
            type="rating",
            title="How would you rate your current work-life balance?",
            description="1 is terrible, 5 is fantastic.",
            is_required=False,
            order=2,
            properties={}
        ),
        models.Question(
            form_id=form.id,
            type="long_text",
            title="What is the biggest challenge in your day-to-day work?",
            description="Be honest, we've all been there.",
            is_required=False,
            order=3,
            properties={}
        )
    ]
    db.add_all(questions)
    db.commit()

    # 4. Create Mock Responses
    # Fetch questions back to get their generated IDs
    db_questions = db.query(models.Question).filter(models.Question.form_id == form.id).order_by(models.Question.order).all()
    q_name, q_framework, q_rating, q_challenge = db_questions

    responses_data = [
        {
            "completed": True,
            "date": datetime.now() - timedelta(days=2),
            "answers": [
                (q_name.id, "Alice Engineer"),
                (q_framework.id, "React / Next.js"),
                (q_rating.id, "4"),
                (q_challenge.id, "Managing complex state across deeply nested components.")
            ]
        },
        {
            "completed": True,
            "date": datetime.now() - timedelta(days=1),
            "answers": [
                (q_name.id, "Bob Coder"),
                (q_framework.id, "Svelte"),
                (q_rating.id, "5"),
                (q_challenge.id, "Dealing with legacy CSS styling.")
            ]
        },
        {
            "completed": False,
            "date": datetime.now() - timedelta(hours=5),
            "answers": [
                (q_name.id, "Charlie Dev"),
                (q_framework.id, "Vue / Nuxt")
                # Stopped filling out the form here
            ]
        }
    ]

    for rd in responses_data:
        response = models.FormResponse(
            form_id=form.id,
            is_completed=rd["completed"],
            submitted_at=rd["date"]
        )
        db.add(response)
        db.commit()
        db.refresh(response)

        for q_id, val in rd["answers"]:
            answer = models.Answer(
                response_id=response.id,
                question_id=q_id,
                value=val
            )
            db.add(answer)
        db.commit()

    print("✅ Seed data successfully injected!")
    print(f"Demo Form ID: {form.id}")

    db.close()

if __name__ == "__main__":
    seed_database()