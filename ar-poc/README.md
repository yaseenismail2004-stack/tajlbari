# تجربة AR (Proof of Concept)

هذا المجلد يحتوي على تجربة AR مستقلة باستخدام AR.js و A-Frame.

## كيفية الاستخدام

1. افتح `index.html` على **جوالك** (يفضل Chrome على Android أو Safari على iOS)
2. اسمح للموقع بالوصول إلى الكاميرا
3. وجه الكاميرا نحو **Hiro Marker** (الصورة أدناه)
4. ستظهر بيتزا 3D على الشاشة! 🍕

## Hiro Marker

![Hiro Marker](https://raw.githubusercontent.com/AR-js-org/AR.js/master/data/images/hiro.png)

> يمكنك طباعة الصورة أو عرضها على شاشة أخرى.

## التقنية

- **AR.js**: مكتبة WebAR مفتوحة المصدر
- **A-Frame**: إطار عمل لبناء تجارب VR/AR
- **Three.js**: عرض 3D على المتصفح

## النموذج 3D

النموذج الحالي هو بيتزا بيبروني مصنوعة من الأشكال الهندسية الأساسية (primitives):
- قرص (cylinder) للقاعدة
- حلقة (torus) للقشرة
- أسطوانات صغيرة للبيبروني
- كرات للجبنة
- مستوى للريحان

## التحسينات المستقبلية

- استخدام نماذج 3D حقيقية (glTF/GLB)
- Surface Tracking بدلاً من Marker Tracking
- تكامل مع تطبيق المنيو الرئيسي
