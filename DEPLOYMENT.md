# Deployment Guide

This guide covers deploying the Typeform Clone application to production environments. We'll cover Vercel (for frontend) and Railway/Render (for backend), which are the easiest options.

## Architecture Overview

The application consists of two independent services:

```
┌─────────────────────────┐
│   Frontend (Next.js)    │
│  Deployed on Vercel     │
│   (your-app.vercel.app) │
└────────┬────────────────┘
         │
         │ HTTP API Calls
         │
┌────────▼────────────────┐
│  Backend (FastAPI)      │
│ Deployed on Railway     │
│ (your-app.railway.app)  │
└────────┬────────────────┘
         │
         │ SQL Queries
         │
┌────────▼────────────────┐
│   Database              │
│ (PostgreSQL/SQLite)     │
└─────────────────────────┘
```

## Pre-Deployment Checklist

Before deploying, ensure:

- [ ] All changes are committed to git
- [ ] `.env.local` and `.env` files are in `.gitignore`
- [ ] `requirements.txt` is updated with all backend dependencies
- [ ] Backend works locally with `python -m uvicorn main:app --reload`
- [ ] Frontend works locally with `npm run dev`
- [ ] No console errors in browser DevTools
- [ ] All tests pass (if you have any)
- [ ] Database schema is finalized
- [ ] API endpoints are tested in Swagger UI

## Backend Deployment (FastAPI)

We'll use **Railway.app** (easiest) and also cover **Render** as an alternative.

### Option 1: Railway.app (Recommended)

Railway is the simplest option for deploying FastAPI applications.

#### Step 1: Create Railway Account

1. Go to https://railway.app
2. Sign up with GitHub (recommended)
3. Grant Railway access to your GitHub account

#### Step 2: Create a New Project

1. Click "New Project"
2. Select "Deploy from GitHub"
3. Select your `typeform-clone` repository
4. Select "Approve & Deploy"

#### Step 3: Configure the Deployment

Railway should auto-detect the Python project. If not:

1. Go to your project in Railway
2. Click the service card
3. Click "Settings" tab
4. Set **Build Command**: (leave empty, Railway auto-detects)
5. Set **Start Command**: 
   ```
   pip install -r requirements.txt && uvicorn main:app --host 0.0.0.0 --port $PORT
   ```

#### Step 4: Set Environment Variables

1. In Railway project, go to "Variables"
2. Click "Add Variable"
3. Add: `DATABASE_URL` = `sqlite:///./typeform_clone.db`
   
   (Or use PostgreSQL if you want a managed database)

#### Step 5: Deploy

1. Railway automatically deploys from main branch
2. You can see deployment logs in the "Deployments" tab
3. Once deployed, you'll get a public URL like `https://your-app-abcd1234.railway.app`
4. Update your frontend to use this URL

#### Step 6: Update Frontend Environment Variable

Your backend URL is now: `https://your-app-abcd1234.railway.app`

Keep this for the next section.

### Option 2: Render.com (Alternative)

If Railway doesn't work for you, try Render.

#### Step 1: Create Render Account

1. Go to https://render.com
2. Sign up with GitHub
3. Grant Render access to your repositories

#### Step 2: Create New Web Service

1. Click "New +"
2. Select "Web Service"
3. Connect your GitHub repository
4. Select the `typeform-clone` repository

#### Step 3: Configure Service

Set the following:

- **Name**: `typeform-clone-api`
- **Environment**: `Python 3.10`
- **Build Command**: 
  ```
  pip install -r requirements.txt
  ```
- **Start Command**: 
  ```
  uvicorn backend.main:app --host 0.0.0.0 --port 8000
  ```
- **Auto-Deploy**: Enable

#### Step 4: Add Environment Variables

1. Go to "Environment"
2. Add new variable:
   - **Key**: `DATABASE_URL`
   - **Value**: `sqlite:///./typeform_clone.db`

#### Step 5: Deploy

Render automatically starts deploying. You can track progress in the logs.

Your backend URL will be: `https://typeform-clone-api.onrender.com`

### Production Database Upgrade

For production, use PostgreSQL instead of SQLite:

#### Using Railway PostgreSQL

1. In Railway project dashboard
2. Click "New"
3. Select "PostgreSQL"
4. Railway automatically connects services
5. The `DATABASE_URL` is automatically set

#### Using Render PostgreSQL

1. Create a new PostgreSQL database on Render
2. Get the connection string
3. Add to web service environment variables:
   ```
   DATABASE_URL=postgresql://user:password@host:port/dbname
   ```

#### Update Backend Code

In `backend/database.py`:

```python
import os

# Use DATABASE_URL if provided (production), otherwise SQLite (development)
database_url = os.getenv(
    "DATABASE_URL", 
    "sqlite:///./typeform_clone.db"
)

# For PostgreSQL, use psycopg2 driver
if database_url.startswith("postgresql"):
    database_url = database_url.replace(
        "postgresql://", 
        "postgresql+psycopg2://"
    )

engine = create_engine(database_url)
```

Install psycopg2:
```bash
pip install psycopg2-binary
# Add to requirements.txt
```

## Frontend Deployment (Next.js)

### Deploy to Vercel (Official Next.js Hosting)

Vercel is made by the Next.js team and has the best integration.

#### Step 1: Create Vercel Account

1. Go to https://vercel.com
2. Sign up with GitHub
3. Grant Vercel access to your repositories

#### Step 2: Import Project

1. Click "Add New..."
2. Select "Project"
3. Select your `typeform-clone` GitHub repository
4. Click "Import"

#### Step 3: Configure Project Settings

When importing, Vercel shows configuration page:

- **Framework Preset**: Next.js (auto-detected)
- **Root Directory**: `./frontend`
- **Build Command**: (use default)
- **Output Directory**: (use default)

#### Step 4: Set Environment Variables

Click "Environment Variables" and add:

```
NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
```

Replace with your actual backend URL from the previous section.

#### Step 5: Deploy

1. Click "Deploy"
2. Vercel builds and deploys automatically
3. You get a public URL like `https://typeform-clone-abc123.vercel.app`
4. Every push to `main` branch triggers auto-deploy

### Domain Setup (Optional)

To use a custom domain like `typeform.yourdomain.com`:

**For Frontend (Vercel):**
1. Go to your Vercel project settings
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

**For Backend:**
1. In Railway/Render, configure domain settings
2. Update `NEXT_PUBLIC_API_URL` to use the new backend domain

## Database Backup and Migrations

### Automated Backups

**Railway PostgreSQL:**
- Automatic daily backups
- Stored for 7 days
- Dashboard shows backup history

**Render PostgreSQL:**
- Automatic backups included
- Available in database dashboard

### Running Migrations

When you update the database schema:

```python
# In backend/main.py
from database import engine, Base

Base.metadata.create_all(bind=engine)
```

This runs automatically on server startup.

### Migrating from SQLite to PostgreSQL

1. Export SQLite data:
   ```bash
   sqlite3 typeform_clone.db ".dump" > backup.sql
   ```

2. Create new PostgreSQL database on Railway/Render

3. Set `DATABASE_URL` environment variable

4. Backend auto-creates tables on first run

5. Manually migrate data if needed (SQL scripts)

## Monitoring and Debugging

### View Deployment Logs

**Railway:**
1. Go to your project
2. Click the service
3. Click "Logs" tab
4. See real-time server logs

**Render:**
1. Go to your web service
2. Click "Logs"
3. See deployment and runtime logs

**Vercel:**
1. Go to your project
2. Click "Deployments"
3. Select a deployment
4. View build and runtime logs

### Common Issues

**Frontend can't connect to backend:**
- Check `NEXT_PUBLIC_API_URL` in Vercel environment
- Verify backend is running and responding
- Check CORS settings in `backend/main.py`

**Backend crashes on startup:**
- Check logs for errors
- Verify `DATABASE_URL` is set correctly
- Ensure `requirements.txt` has all dependencies

**Database connection refused:**
- Check database is running
- Verify connection string
- Confirm firewall allows connections

### Health Checks

Add a simple health endpoint to verify your backend is running:

```python
# In backend/main.py
@app.get("/health")
def health_check():
    return {"status": "ok"}
```

Then test with:
```bash
curl https://your-backend-url/health
```

## Performance Optimization

### Frontend

**Vercel Edge Functions** (optional):
- Deploy API routes closer to users
- Set in `vercel.json`:
  ```json
  {
    "functions": {
      "api/**/*.ts": {
        "runtime": "nodejs18.x"
      }
    }
  }
  ```

**Build Optimization:**
- Remove unused dependencies from `package.json`
- Use `npm run build` to test locally
- Analyze bundle size: `npm run build --verbose`

### Backend

**Database Optimization:**
- Add indexes on frequently queried columns
- Use connection pooling: `pool_size=10`
- Enable query logging to find slow queries

**Caching:**
- Add Redis for session caching (optional)
- Cache form metadata for public forms
- Set appropriate HTTP cache headers

## SSL/TLS Certificates

Both Vercel and Railway/Render provide **automatic SSL certificates**.

- **Vercel**: Automatic for `*.vercel.app` and custom domains
- **Railway**: Automatic for Railway domain
- **Render**: Automatic for `*.onrender.com` and custom domains

No manual configuration needed.

## Cost Estimation

### Free Tier

**Vercel:**
- 100 GB/month bandwidth free
- Unlimited deployments
- Good for production apps

**Railway:**
- $5 credit/month
- Covers small production app
- Upgrade as needed

**Render:**
- Free tier available
- Pauses inactive services
- Great for learning

### Paid Tiers

**Vercel Pro:**
- $20/month
- Faster builds
- Analytics included

**Railway:**
- Pay-as-you-go
- Typically $5-50/month
- Scales with usage

**Render:**
- From $7/month
- More expensive for production
- Good reliability

## CI/CD and Auto-Deployment

All three platforms support automatic deployment on `git push`:

### Setup Automatic Deployment

1. Connect your GitHub repository
2. Set main branch as deployment branch
3. Every push to main triggers build
4. Deployment happens automatically

### Disable Auto-Deploy (Optional)

If you want manual control:
- **Vercel**: Project Settings → Git → Deployments → Manual
- **Railway**: Project Settings → Deployments → Manual
- **Render**: Service Settings → Auto Deploy → Disable

## Rollback Strategy

If deployment breaks:

**Vercel:**
1. Go to Deployments
2. Select previous working deployment
3. Click "Redeploy"

**Railway:**
1. Go to Deployments
2. Click "Rollback" on previous version
3. Automatic restart with old code

**Render:**
1. Go to Deployments
2. Select previous deployment
3. Click "Deploy"

## Disaster Recovery

### Backup Important Data

1. **Database backups:**
   - Export regularly: `pg_dump` for PostgreSQL
   - Store in secure location
   - Test restore process

2. **Code backups:**
   - GitHub is your main backup
   - All code is version controlled
   - Can always redeploy from git

3. **User data:**
   - Implement regular database backups
   - Keep off-site copies
   - Document recovery process

### Recovery Procedure

If database is corrupted:

1. Restore from latest backup
2. Redeploy backend (no code changes needed)
3. Tell users to resubmit if needed
4. Verify data integrity

## Scaling Considerations

### Current Limitations

- SQLite doesn't scale to many concurrent users
- Single-instance FastAPI can handle ~100 req/sec
- Next.js on Vercel auto-scales

### When to Scale

Upgrade when:
- Database has >100MB data
- >1000 form responses/day
- Page load times >3 seconds
- Error rates spike

### Scaling Strategy

1. **Switch to PostgreSQL** (biggest impact)
2. **Add database read replicas** (for reporting)
3. **Enable FastAPI caching** (with Redis)
4. **Use CDN for static assets** (already Vercel)

## Security in Production

### SSL/TLS
- All connections encrypted ✓
- Automatic certificates ✓

### Environment Secrets
- Never commit `.env` files
- Use platform's secret management
- Rotate secrets regularly

### Database Security
- Use strong passwords
- Restrict network access
- Regular backups

### API Security
- CORS properly configured
- Rate limiting (optional)
- Input validation (Pydantic) ✓

## Post-Deployment

### Verify Everything Works

1. Visit your frontend URL
2. Create a test form
3. Publish and complete it
4. Check results show up
5. Export CSV

### Set Up Monitoring

**Error Tracking** (optional):
- Sentry for JavaScript errors
- Datadog for infrastructure monitoring
- Custom logging for key events

**Uptime Monitoring** (optional):
- Pingdom or StatusPage
- Monitor `/health` endpoint
- Set up alerts

### Documentation

Update your documentation with:
- Frontend URL: `https://your-frontend.vercel.app`
- Backend URL: `https://your-backend.railway.app`
- How to report issues
- Support contact information

## Troubleshooting Deployment

### Build Fails

**Check:**
1. All dependencies in `requirements.txt`
2. All npm packages in `package.json`
3. Build script errors in logs
4. Environment variables set

**Fix:**
1. Fix the error locally
2. Commit and push
3. Redeploy

### Runtime Errors

**Check logs:**
- Vercel: Deployments → Logs
- Railway: Service → Logs
- Render: Logs tab

**Common errors:**
- Missing environment variables
- Database connection failed
- Module import errors

**Fix:**
1. Read error message carefully
2. Check environment variables
3. Verify database connection
4. Restart service

### Slow Performance

**Check:**
1. Database query times (enable slow query log)
2. API response times (check logs)
3. Frontend bundle size (`npm run build`)
4. Network latency (DevTools Network tab)

**Optimize:**
1. Add database indexes
2. Implement caching
3. Reduce bundle size
4. Use CDN (Vercel already does this)

## Support and Help

### Resources

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **Render Docs**: https://render.com/docs
- **FastAPI Docs**: https://fastapi.tiangolo.com
- **Next.js Docs**: https://nextjs.org/docs

### Getting Help

1. Check the README.md
2. Read SETUP.md for local development
3. Check platform-specific documentation
4. Search GitHub issues
5. Ask in platform community forums

## Advanced Topics

### Custom Domain with HTTPS

All platforms include free HTTPS:
1. Point domain DNS to platform
2. Platform issues free certificate
3. HTTPS automatic

### Environment-Specific Configuration

Different settings for dev/staging/production:

```python
# backend/main.py
import os

DEBUG = os.getenv("DEBUG", "false") == "true"
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./typeform_clone.db")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
```

### Setting up Staging Environment

Create a staging deployment:

1. Create `staging` branch
2. Set up separate Railway/Render services
3. Deploy staging automatically from staging branch
4. Test before merging to main

---

You've now deployed your Typeform clone to production! Congratulations! Monitor your logs, handle issues quickly, and keep improving the application. Good luck!
