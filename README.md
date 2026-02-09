# Face Recognition QA Test System

מערכת אינטרנט לניהול תור של תמונות לזיהוי פנים.
משתמשים מקבלים תמונות מהתור, מזהים אם יש התאמה, והתמונה עוברת למצב סיום.
אם משתמש לא מסיים בזמן (60 שניות), התמונה חוזרת לתור אוטומטית.
המערכת תומכת בכמה משתמשים במקביל עם עדכונים בזמן-אמת.
כל פעולה נרשמת ומוצגת בסטטיסטיקות.
המערכת כוללת שרת (Node.js + Express + Socket.io) וממשק משתמש (React + TypeScript).
הנתונים נשמרים בקבצי JSON, ללא מסד נתונים חיצוני.
המערכת בנויה בארכיטקטורה של monorepo עם npm workspaces.
כל הקוד כתוב באנגלית עם אכיפה אוטומטית דרך ESLint ו-Git hooks.
הפרויקט כולל תיעוד מקיף ותשתית לבדיקות (ללא בדיקות מוכנות מראש).

## איך מריצים את הפרויקט

1. התקן את כל התלויות

```bash
npm run install:all
```

2. הפעל את השרת והקליינט ביחד

```bash
npm run dev
```

3. פתח דפדפן בכתובות הבאות

Frontend (ממשק משתמש): http://localhost:5173
Backend API: http://localhost:3000/api
WebSocket: ws://localhost:3000

4. התחבר עם אחד ממשתמשי הבדיקה

Username: david, Password: 1234 (משתמש רגיל)
Username: sarah, Password: 1234 (משתמש רגיל)
Username: admin, Password: admin (מנהל מערכת)

## מבנה הפרויקט

```
TestImages/
├── server/      # Backend (Node.js + Express + Socket.io)
├── client/      # Frontend (React + TypeScript + Vite)
├── shared/      # טייפים משותפים
└── docs/        # תיעוד מפורט
```

## פקודות נוספות

```bash
npm run dev:server       # הרץ רק את השרת
npm run dev:client       # הרץ רק את הקליינט
npm run build            # בנה את כל הפרויקט
npm run lint             # בדוק איכות קוד
npm run format           # פורמט קוד
npm run reset            # אפס נתונים למצב התחלתי
```

## הרצה עם Docker

```bash
docker-compose up --build     # הרץ עם Docker
```

Frontend יהיה זמין ב: http://localhost
Backend API יהיה זמין ב: http://localhost:3000/api

## תיעוד נוסף

ARCHITECTURE.md - ארכיטקטורה כללית
docs/api/ - תיעוד API מפורט
docs/development/ - מדריכי פיתוח
docs/guidelines/ - הנחיות קוד

## בדיקות

הפרויקט כולל תשתית לבדיקות אבל ללא בדיקות מוכנות.
כתיבת הבדיקות היא חלק ממשימת ה-QA.

Backend: Jest + Supertest
Frontend: Vitest + React Testing Library + Playwright

---

שים לב: המערכת משתמשת בקבצי JSON במקום מסד נתונים, לצורכי הדגמה ובדיקות.
