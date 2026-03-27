# MarketPulse — הוראות העלאה ל-Vercel

## מבנה הפרויקט
```
marketpulse/
├── public/
│   └── index.html        ← האתר הראשי
├── api/
│   ├── sectors.js        ← API לסקטורים (Yahoo Finance ETFs)
│   └── screener.js       ← API לסורק מניות (Yahoo Finance)
├── vercel.json           ← הגדרות Vercel
└── README.md
```

## צעד 1 — צור Repository ב-GitHub

1. היכנס ל-github.com
2. לחץ על **"New"** (כפתור ירוק)
3. שם: `marketpulse`
4. בחר **Public**
5. לחץ **Create repository**

## צעד 2 — העלה את הקבצים

בדף ה-repository החדש:
1. לחץ **"uploading an existing file"**
2. גרור את כל תיקיית `marketpulse` (או העלה קובץ אחרי קובץ)
3. **חשוב:** שמור על מבנה התיקיות:
   - `public/index.html`
   - `api/sectors.js`
   - `api/screener.js`
   - `vercel.json`
4. לחץ **Commit changes**

## צעד 3 — חבר ל-Vercel

1. היכנס ל-vercel.com
2. לחץ **"Add New Project"**
3. בחר את ה-repository `marketpulse`
4. לחץ **Deploy**
5. המתן ~1 דקה

## צעד 4 — האתר חי! 🎉

Vercel ייתן לך כתובת כמו:
`https://marketpulse-xxx.vercel.app`

## נתונים
- **סקטורים:** מבוסס על ETF-ים של SPDR (XLK, XLV, XLF...)
- **מניות:** Yahoo Finance API ישיר
- **עדכון:** כל 15 דקות (cache של Vercel)
- **מגבלות:** ללא מגבלות כמות — חינמי לחלוטין
