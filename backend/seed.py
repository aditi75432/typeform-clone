# backend/seed.py
from database import SessionLocal, engine, Base
import models
from datetime import datetime, timedelta
import random

def seed_database():
    """
    Populate database with sample forms and responses for demonstration.
    This creates realistic demo data showcasing all question types.
    """
    
    
    # 1. Rebuild the tables with the absolute latest schema
    models.Base.metadata.create_all(bind=engine)

    db = SessionLocal()



    # 2. Safely check for existing data or schema mismatches
    try:
        existing_forms = db.query(models.Form).count()
        if existing_forms > 0:
            print("Database already has data. Skipping seed process...")
            db.close()
            return
    except Exception as e:
        print(f"Schema mismatch detected ({e}). Rebuilding database schema...")
        db.close()
        models.Base.metadata.drop_all(bind=engine)
        models.Base.metadata.create_all(bind=engine)
        db = SessionLocal()

    # 3. Clear and inject fresh seed data
    db.query(models.Answer).delete()
    db.query(models.FormResponse).delete()
    db.query(models.Question).delete()
    db.query(models.Form).delete()
    
    print("Injecting fresh seed data...")

    # ==========================================
    # CREATE THE DEFAULT USER FIRST
    # ==========================================
    default_user = models.User(email="creator@typeformclone.com", name="Default Creator")
    db.add(default_user)
    db.commit()
    db.refresh(default_user)

   

    # ==========================================
    # FORM 1: Software Engineering Survey
    # ==========================================
    form1 = models.Form(
        title="Software Engineering Satisfaction Survey",
        is_published=True,
        owner_id=default_user.id
    )
    db.add(form1)
    db.commit()
    db.refresh(form1)

    questions1 = [
        models.Question(
            form_id=form1.id,
            type="short_text",
            title="What is your name?",
            description="We'd love to know who we're talking to.",
            is_required=True,
            order=0,
            properties={}
        ),
        models.Question(
            form_id=form1.id,
            type="email",
            title="What's your email?",
            description="So we can follow up with you.",
            is_required=True,
            order=1,
            properties={}
        ),
        models.Question(
            form_id=form1.id,
            type="multiple_choice",
            title="Which framework do you enjoy working with the most?",
            description="Pick your favorite frontend tool.",
            is_required=True,
            order=2,
            properties={"choices": ["React / Next.js", "Vue / Nuxt", "Angular", "Svelte"]}
        ),
        models.Question(
            form_id=form1.id,
            type="rating",
            title="How would you rate your current work-life balance?",
            description="1 is terrible, 5 is fantastic.",
            is_required=True,
            order=3,
            properties={"scale": 5}
        ),
        models.Question(
            form_id=form1.id,
            type="yes_no",
            title="Do you work remotely?",
            description="",
            is_required=True,
            order=4,
            properties={}
        ),
        models.Question(
            form_id=form1.id,
            type="long_text",
            title="What is the biggest challenge in your day-to-day work?",
            description="Be honest, we've all been there.",
            is_required=False,
            order=5,
            properties={}
        )
    ]
    db.add_all(questions1)
    db.commit()

    # Get question IDs
    db_questions1 = db.query(models.Question).filter(models.Question.form_id == form1.id).order_by(models.Question.order).all()

    responses_data1 = [
        {
            "name": "Alice Engineer",
            "email": "alice@tech.com",
            "framework": "React / Next.js",
            "rating": "4",
            "remote": "Yes",
            "challenge": "Managing complex state across deeply nested components."
        },
        {
            "name": "Bob Coder",
            "email": "bob@dev.com",
            "framework": "Vue / Nuxt",
            "rating": "5",
            "remote": "Yes",
            "challenge": "Keeping up with the constant tool changes in the ecosystem."
        },
        {
            "name": "Charlie Davis",
            "email": "charlie@company.com",
            "framework": "Angular",
            "rating": "3",
            "remote": "No",
            "challenge": "Legacy codebase maintenance and refactoring."
        }
    ]

    for rd in responses_data1:
        response = models.FormResponse(
            form_id=form1.id,
            is_completed=True,
            submitted_at=datetime.now() - timedelta(days=random.randint(0, 30))
        )
        db.add(response)
        db.commit()
        db.refresh(response)

        answers = [
            models.Answer(response_id=response.id, question_id=db_questions1[0].id, value=rd["name"]),
            models.Answer(response_id=response.id, question_id=db_questions1[1].id, value=rd["email"]),
            models.Answer(response_id=response.id, question_id=db_questions1[2].id, value=rd["framework"]),
            models.Answer(response_id=response.id, question_id=db_questions1[3].id, value=rd["rating"]),
            models.Answer(response_id=response.id, question_id=db_questions1[4].id, value=rd["remote"]),
            models.Answer(response_id=response.id, question_id=db_questions1[5].id, value=rd["challenge"])
        ]
        db.add_all(answers)
        db.commit()

    # ==========================================
    # FORM 2: Product Feedback (Showcase all types)
    # ==========================================
    form2 = models.Form(
        title="Product Feedback Form",
        is_published=True,
        owner_id=default_user.id
    )
    db.add(form2)
    db.commit()
    db.refresh(form2)

    questions2 = [
        models.Question(
            form_id=form2.id,
            type="short_text",
            title="Product name",
            description="Which product are you providing feedback for?",
            is_required=True,
            order=0,
            properties={}
        ),
        models.Question(
            form_id=form2.id,
            type="dropdown",
            title="How frequently do you use it?",
            description="",
            is_required=True,
            order=1,
            properties={"choices": ["Daily", "Weekly", "Monthly", "Rarely"]}
        ),
        models.Question(
            form_id=form2.id,
            type="checkbox",
            title="Which features do you use? (Select all that apply)",
            description="",
            is_required=False,
            order=2,
            properties={"choices": ["Authentication", "Analytics", "Dashboard", "Reporting", "API Access"]}
        ),
        models.Question(
            form_id=form2.id,
            type="number",
            title="How many users in your team?",
            description="",
            is_required=False,
            order=3,
            properties={}
        ),
        models.Question(
            form_id=form2.id,
            type="rating",
            title="Overall satisfaction",
            description="1 = Not at all, 5 = Extremely satisfied",
            is_required=True,
            order=4,
            properties={"scale": 5}
        )
    ]
    db.add_all(questions2)
    db.commit()

    db_questions2 = db.query(models.Question).filter(models.Question.form_id == form2.id).order_by(models.Question.order).all()

    responses_data2 = [
        {
            "product": "Pro Plan",
            "frequency": "Daily",
            "features": "Authentication, Analytics, Dashboard",
            "users": "12",
            "satisfaction": "5"
        },
        {
            "product": "Basic Plan",
            "frequency": "Weekly",
            "features": "Authentication",
            "users": "3",
            "satisfaction": "4"
        },
        {
            "product": "Pro Plan",
            "frequency": "Daily",
            "features": "Analytics, Reporting, API Access",
            "users": "25",
            "satisfaction": "4"
        }
    ]

    for rd in responses_data2:
        response = models.FormResponse(
            form_id=form2.id,
            is_completed=True,
            submitted_at=datetime.now() - timedelta(days=random.randint(0, 20))
        )
        db.add(response)
        db.commit()
        db.refresh(response)

        answers = [
            models.Answer(response_id=response.id, question_id=db_questions2[0].id, value=rd["product"]),
            models.Answer(response_id=response.id, question_id=db_questions2[1].id, value=rd["frequency"]),
            models.Answer(response_id=response.id, question_id=db_questions2[2].id, value=rd["features"]),
            models.Answer(response_id=response.id, question_id=db_questions2[3].id, value=rd["users"]),
            models.Answer(response_id=response.id, question_id=db_questions2[4].id, value=rd["satisfaction"])
        ]
        db.add_all(answers)
        db.commit()

    # ==========================================
    # FORM 3: Event Registration (Another example)
    # ==========================================
    form3 = models.Form(
        title="Tech Conference Registration",
        is_published=True,
        owner_id=default_user.id
    )
    db.add(form3)
    db.commit()
    db.refresh(form3)

    questions3 = [
        models.Question(
            form_id=form3.id,
            type="short_text",
            title="Full Name",
            is_required=True,
            order=0,
            properties={}
        ),
        models.Question(
            form_id=form3.id,
            type="email",
            title="Email Address",
            is_required=True,
            order=1,
            properties={}
        ),
        models.Question(
            form_id=form3.id,
            type="dropdown",
            title="Which track are you interested in?",
            is_required=True,
            order=2,
            properties={"choices": ["Frontend", "Backend", "DevOps", "Security", "Product"]}
        ),
        models.Question(
            form_id=form3.id,
            type="yes_no",
            title="Will you attend the networking dinner?",
            is_required=True,
            order=3,
            properties={}
        )
    ]
    db.add_all(questions3)
    db.commit()

    db_questions3 = db.query(models.Question).filter(models.Question.form_id == form3.id).order_by(models.Question.order).all()

    responses_data3 = [
        {"name": "Diana Smith", "email": "diana@company.com", "track": "Frontend", "dinner": "Yes"},
        {"name": "Eve Johnson", "email": "eve@startup.com", "track": "Backend", "dinner": "No"},
        {"name": "Frank Brown", "email": "frank@corp.com", "track": "DevOps", "dinner": "Yes"},
    ]

    for rd in responses_data3:
        response = models.FormResponse(
            form_id=form3.id,
            is_completed=True,
            submitted_at=datetime.now() - timedelta(days=random.randint(0, 10))
        )
        db.add(response)
        db.commit()
        db.refresh(response)

        answers = [
            models.Answer(response_id=response.id, question_id=db_questions3[0].id, value=rd["name"]),
            models.Answer(response_id=response.id, question_id=db_questions3[1].id, value=rd["email"]),
            models.Answer(response_id=response.id, question_id=db_questions3[2].id, value=rd["track"]),
            models.Answer(response_id=response.id, question_id=db_questions3[3].id, value=rd["dinner"])
        ]
        db.add_all(answers)
        db.commit()

    # ==========================================
    # FORM 4: Empty Draft Form (for testing)
    # ==========================================
    form4 = models.Form(
        title="My Draft Form",
        is_published=False,
        owner_id=default_user.id
    )
    db.add(form4)
    db.commit()

    print("\n✅ Seed data successfully injected!")
    print("📋 Created 3 published forms with sample responses:")
    print(f"   - Form 1 ID: {form1.id} - Software Engineering Survey (6 questions, 3 responses)")
    print(f"   - Form 2 ID: {form2.id} - Product Feedback (5 questions, 3 responses)")
    print(f"   - Form 3 ID: {form3.id} - Tech Conference Registration (4 questions, 3 responses)")
    print(f"   - Form 4 ID: {form4.id} - Draft Form (empty, unpublished)")
    print("\n🎯 Total: 10 sample responses across published forms")
    print("📊 Test the respondent flow by visiting: /to/1, /to/2, or /to/3")
    print("📈 Test results dashboard by visiting: /results/1, /results/2, or /results/3")

    db.close()

if __name__ == "__main__":
    seed_database()
