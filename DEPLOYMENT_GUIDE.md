# 🚀 Vercel Deployment Guide

या प्रोजेक्टचे २ भाग आहेत:
1. **Frontend (React + Vite)** -> Vercel वर चालतो.
2. **Backend (Node.js + Express + MongoDB)** -> Vercel Serverless किंवा Render / Railway वर चालतो.

---

## 🌟 पद्धत 1: GitHub द्वारे Vercel वर Deploy (सर्वात सोपी पद्धत)

1. **हा प्रोजेक्ट GitHub वर Push करा:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit for School Bus Management System"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
   git push -u origin main
   ```

2. **[Vercel Dashboard](https://vercel.com/dashboard) वर जा:**
   - **"Add New..."** -> **"Project"** निवडा.
   - तुमचे GitHub Repository इंपोर्ट (Import) करा.

3. **Frontend Settings (Root Directory):**
   - **Root Directory:** `frontend` निवडा.
   - **Framework Preset:** `Vite` (आपोआप येईल).
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

4. **Environment Variables टाका:**
   - `VITE_API_BASE_URL` = तुमच्या Backend ची Live URL (उदा. Render/Railway वरील URL किंवा स्थानिक चाचणीसाठी)

5. **"Deploy" वर क्लिक करा!**
   - 1 मिनिटात तुमची Frontend Live Link तयार होईल! 🎉

---

## 🌟 Backend कुठे Deploy करायचा? (Render / Railway - 100% Free):
1. **[render.com](https://render.com)** वर जा.
2. **"New Web Service"** निवडा आणि GitHub repo जोडा.
3. **Root Directory:** `backend`
4. **Build Command:** `npm install`
5. **Start Command:** `node server.js`
6. **Environment Variables:**
   - `MONGO_URI` = `mongodb+srv://harshaljagdale40_db_user:Harshal029622@cluster0.ddhzlo2.mongodb.net/school_bus_management?retryWrites=true&w=majority`
   - `PORT` = `5000`
   - `JWT_SECRET` = `dev_school_bus_secret_change_in_production`
   - `CLIENT_URL` = तुमची Vercel ची Frontend URL
