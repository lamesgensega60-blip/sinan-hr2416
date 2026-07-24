# Sinan HR Backend (Express + Neon Postgres)

## 1. Neon Database
1. https://neon.tech ግቡ → **New Project** → ስም ስጡት
2. **Connection string**ን ኮፒ ያድርጉ (`postgresql://...`)
3. Neon Console → **SQL Editor** ውስጥ `schema.sql` ፋይል ውስጥ ያለውን ኮድ ሙሉ ኮፒ አድርገው ይለጥፉ → **Run**

## 2. Render Deployment
1. https://render.com ግቡ → **New +** → **Web Service**
2. ይህን ኮድ የያዘ GitHub repo ያገናኙ (ወይም ፋይሎቹን በቀጥታ ይስቀሉ)
3. ቅንብሮች፦
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. **Environment Variables** ውስጥ ይጨምሩ፦
   - `DATABASE_URL` = ከNeon የገለበጡት connection string
5. **Create Web Service** ተጫኑ

ከጥቂት ደቂቃ በኋላ የሚሰራ URL ያገኛሉ (ለምሳሌ `https://sinan-hr-backend.onrender.com`)። ይህንን URL ወደ frontend ፋይል ውስጥ `API_BASE` ቦታ ይለጥፉ።

**ማስታወሻ:** Render ነጻ እቅድ ላይ፣ ላፍታ ጥቅም ላይ ካልዋለ አገልግሎቱ ይተኛል (spins down)፤ ከ15 ደቂቃ እረፍት በኋላ የመጀመሪያው ጥያቄ 30-60 ሰከንድ ሊወስድ ይችላል — ይሄ የተለመደ ነው።
