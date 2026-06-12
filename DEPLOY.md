# 🚀 دليل النشر - Deploy to Render (Free Domain)

## 🎯 الخطوة 1: أنشئ حساب على Render

1. افتح: https://render.com
2. سجل دخول بـ GitHub أو Google (مجاني)

---

## 🎯 الخطوة 2: أنشئ GitHub Repository

1. افتح: https://github.com/new
2. اسم الـ repo: `tajlbari`
3. اختر **Public**
4. انشئ الـ repo

---

## 🎯 الخطوة 3: ارفع المشروع

افتح Terminal في مجلد المشروع:

```bash
cd tajlbari

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Tajlbari AR Menu"

# Add remote (replace with your GitHub repo URL)
git remote add origin https://github.com/YOUR_USERNAME/tajlbari.git

# Push
git push -u origin main
```

---

## 🎯 الخطوة 4: انشر على Render

### طريقة 1: Via Dashboard (الأسهل)

1. افتح: https://dashboard.render.com
2. اضغط **New +** → **Web Service**
3. Connect GitHub repo: `tajlbari`
4. املأ البيانات:

| الحقل | القيمة |
|-------|--------|
| Name | `tajlbari` |
| Runtime | `Node` |
| Build Command | `echo 'No build needed'` |
| Start Command | `node test-server.js` |
| Plan | **Free** |

5. اضغط **Create Web Service**
6. انتظر 2-3 دقائق...

### طريقة 2: Via Blueprint (render.yaml)

1. افتح: https://dashboard.render.com/blueprints
2. اضغط **New Blueprint Instance**
3. Connect GitHub repo: `tajlbari`
4. Render يقرأ `render.yaml` تلقائياً
5. اضغط **Apply**

---

## 🎯 الخطوة 5: احصل على الدومين المجاني

بعد النجاح، Render يعطيك دومين مجاني:

```
https://tajlbari.onrender.com
```

### تغيير اسم الدومين:
1. في Dashboard → Settings
2. غير Name إلى أي اسم تبي
3. مثلاً: `my-restaurant` → `https://my-restaurant.onrender.com`

---

## 🎯 الخطوة 6: اختبار المنشور

افتح المتصفح:

```
https://tajlbari.onrender.com
```

### الروابط:

| الرابط | الوصف |
|--------|-------|
| `/` | Landing Page |
| `/menu/...` | منيو الزبون |
| `/login` | لوحة التحكم |
| `/ar-demo` | AR 3D |
| `/food-analyzer` | AI تحليل الطعام |
| `/health` | API Health |

---

## ⚠️ ملاحظات Free Tier

| الميزة | التفاصيل |
|--------|----------|
| **Spin-down** | بعد 15 دقيقة عدم استخدام، السيرفر ينام |
| **Wake-up** | أول طلب يستغرق 30-60 ثانية للاستيقاظ |
| **Bandwidth** | 100 GB/شهر |
| **Storage** | SSD |
| **Custom Domain** | مدعوم (تقدر تربط دومينك الخاص) |

---

## 🔄 تحديث المشروع

لما تعدّل شي:

```bash
cd tajlbari
git add .
git commit -m "Update: ..."
git push
```

Render ينشر تلقائياً (Auto-deploy)!

---

## 🆘 troubleshooting

### السيرفر ما يشتغل؟
- تحقق من `render.yaml` موجود في root
- تحقق من `package.json` موجود
- تحقق من Logs في Render Dashboard

### الـ API ما يشتغل؟
- تأكد CORS مفعل (موجود في test-server.js)
- تأكد من URL — يستخدم `window.location.origin`

### الصور ما تظهر؟
- الصور في Seed data هي external URLs (Unsplash) — ما تحتاج hosting

---

## 🎉 مبروك!

مشروعك الآن على الإنترنت بـ **دومين مجاني**!

```
https://tajlbari.onrender.com
```

شارك الرابط مع الزبائن والمطاعم! 🚀
