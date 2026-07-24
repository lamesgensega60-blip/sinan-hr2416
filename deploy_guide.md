# Sinan HR Leave System — የማሰማራት መመሪያ

Architecture: **Vercel (frontend)** + **Render (backend API)** + **Neon (Postgres database)**

ቅደም ተከተል በጣም አስፈላጊ ነው — በዚህ ቅደም ተከተል ይስሩ፦ **Neon → Render → Vercel**

---

## 1️⃣ Neon (Database)

1. https://neon.tech → ግቡ (Sign up/Login) → **New Project** → ስም ስጡት (ለምሳሌ `sinan-hr`)
2. ፕሮጀክቱ ከተፈጠረ በኋላ **Connection String**ን ያገኛሉ (Dashboard ላይ ይታያል) — ይህንን ኮፒ አድርገው ያስቀምጡ፣ ቅርጹ እንደዚህ ነው፦
   ```
   postgresql://user:password@ep-xxxx.neon.tech/dbname?sslmode=require
   ```
3. ግራ ሜኑ ላይ **SQL Editor** ተጫኑ
4. ከ`backend/schema.sql` ፋይል ውስጥ ያለውን ኮድ ሙሉ ኮፒ አድርገው በSQL Editor ውስጥ ይለጥፉ → **Run**
5. ጠረጴዛዎቹ (`accounts`, `staff`, `leave_log`) መፈጠራቸውን ያረጋግጡ (ግራ ሜኑ → Tables)

---

## 2️⃣ Render (Backend API)

1. `backend` ፎልደሩን ወደ GitHub repo ይስቀሉ (አዲስ repo ፍጠሩ፣ ፋይሎቹን push ያድርጉ)
2. https://render.com → ግቡ → **New +** → **Web Service**
3. GitHub repo-ውን ያገናኙ (ይህን `backend` ፎልደር የያዘውን)
4. ቅንብሮች፦
   - **Root Directory:** `backend` (repo ውስጥ ያለበት ፎልደር ስም ብቻ ይጻፉ)
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
5. **Environment** ታብ → **Add Environment Variable**:
   - Key: `DATABASE_URL`  Value: (ከNeon የገለበጡት connection string)
6. **Create Web Service** → ትንሽ ይጠብቁ (2-3 ደቂቃ)
7. ሲጨርስ የሚሰጥዎትን URL ኮፒ ያድርጉ (ለምሳሌ `https://sinan-hr-backend.onrender.com`)
8. ያንን URL ብራውዘር ላይ ከፍተው ይሞክሩ — `{"ok":true,"service":"sinan-hr-backend"}` የሚል ጽሁፍ ማየት አለብዎት

---

## 3️⃣ Frontend ማዘጋጀት

`frontend/sinan-staff.html` ፋይል ውስጥ ይህን መስመር ያግኙ፦
```js
const API_BASE = "https://YOUR-BACKEND.onrender.com";
```
በRender ላይ ያገኙትን URL ውስጥ ይለጥፉ (የመጨረሻ `/` ሳይኖረው)፦
```js
const API_BASE = "https://sinan-hr-backend.onrender.com";
```

---

## 4️⃣ Vercel (Frontend)

**ዘዴ ሀ — Drag & Drop (በጣም ቀላል፣ ምንም GitHub ሳያስፈልግ)**
1. https://vercel.com → ግቡ → Dashboard → **Add New** → **Project**
2. "Deploy without Git" ወይም ተመሳሳይ አማራጭ ይምረጡ፣ `frontend` ፎልደሩን ይጎትቱ/ይስቀሉ

**ዘዴ ለ — GitHub (የተሻለ፣ ወደፊት ለውጦችን በቀላሉ ለማድረግ)**
1. `frontend` ፎልደሩን ወደ GitHub repo ይስቀሉ
2. Vercel → **Add New Project** → repo-ውን ያገናኙ → **Deploy**

ከጥቂት ሰከንድ በኋላ የሚሰራ ሊንክ ያገኛሉ (ለምሳሌ `https://sinan-hr.vercel.app`) — ይህንን ለሰራተኞችዎ ያጋሩ!

---

## ✅ የመጨረሻ ማረጋገጫ

1. Vercel ሊንክዎን ይክፈቱ
2. `admin` / `admin123` ወይም `user1` / `user123` ይግቡ
3. ሰራተኛ ይመዝግቡ፣ ፈቃድ ይስጡ — ካልሰራ Browser Console (F12) ውስጥ ያለውን ስህተት ይመልከቱ

## ⚠️ ማስታወሻ
Render ነጻ እቅድ ላይ ላፍታ ጥቅም ላይ ካልዋለ ይተኛል፤ ከ15 ደቂቃ በኋላ የመጀመሪያ ጥያቄ 30-60 ሰከንድ ሊወስድ ይችላል — ይሄ የተለመደ ነው፣ እንደገና ይሞክሩ።
