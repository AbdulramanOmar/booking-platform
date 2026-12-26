# منصة بريميوم للشقق الفندقية (Premium Stays)

منصة حجز وإيجار مباشر للشقق الفندقية والمفروشة مبنية بالكامل باستخدام **Next.js 16 (App Router)** للواجهة الأمامية والخلفية، مع قاعدة بيانات **Neon PostgreSQL** عبر **Prisma 7**، مع دعم كامل للغتين العربية (`RTL`) والإنجليزية (`LTR`).

---

## التقنيات المستخدمة

- **الإطار الأساسي**: Next.js `16.5.3` (App Router + Turbopack + `cacheComponents` + `partialPrefetching`)
- **الواجهة**: React `19.3.1` + Tailwind CSS v4 + خط `Alexandria` من `next/font/google` + أيقونات `lucide-react`
- **قاعدة البيانات والـ ORM**: Neon PostgreSQL + Prisma ORM `7.10.1` + Driver Adapter `@prisma/adapter-pg` و`pg`
- **المصادقة والجلسات**: ملفات تعريف ارتباط `HttpOnly` موقّعة بـ HMAC-SHA256 وتجزئة كلمات المرور باستخدام `node:crypto` (`scryptSync`)

---

## كيف تم استخدام Next.js في المشروع

### 1. التوجيه والصفحات المتعددة (App Router)
تم تقسيم المنصة إلى صفحات مستقلة عبر مجلد `app/`:
- `/` ([app/page.tsx](app/page.tsx)): الصفحة الرئيسية (Navbar، Hero مع شريط البحث، شريط الـ Onboarding، المدن، خطط الإيجار، أبرز الوحدات، المجمعات، الإحصائيات، وخطوات الحجز).
- `/apartments` ([app/apartments/page.tsx](app/apartments/page.tsx)): استكشاف كافة الشقق مع تصفية فورية حسب المدينة، نوع الشقة، التواريخ، فئة الإيجار، والسعر.
- `/apartments/[slug]` ([app/apartments/[slug]/page.tsx](app/apartments/%5Bslug%5D/page.tsx)): صفحة تفاصيل الشقة المولّدة مسبقاً بـ `generateStaticParams`، مع معرض صور، مواصفات، التواريخ المحجوزة، حاسبة الليالي والخصومات، وزر واتساب مباشر.
- `/destinations` ([app/destinations/page.tsx](app/destinations/page.tsx)): الوجهات والمجمعات السكنية المتاحة للإيجار والمؤجرة بالكامل.
- `/bookings` ([app/bookings/page.tsx](app/bookings/page.tsx)): بوابة الضيف لاستعراض حجوزات الحساب أو البحث برمز الحجز (`PRM-...`) وتعديل التواريخ أو الإلغاء.
- `/onboarding` ([app/onboarding/page.tsx](app/onboarding/page.tsx)): معالج إعداد الإقامة من 4 خطوات لحفظ تفضيلات الضيف وترشيح الوحدات المناسبة.
- `/about` ([app/about/page.tsx](app/about/page.tsx)) و`/contact` ([app/contact/page.tsx](app/contact/page.tsx)): نبذة عن المنصة وصفحة التواصل والاستشارات.

### 2. الأداء والتخزين المؤقت (`Cache Components` + `use cache`)
في [next.config.ts](next.config.ts) تم تفعيل:
```ts
cacheComponents: true,
partialPrefetching: true,
```
وفي [lib/data.ts](lib/data.ts) تم استخدام توجيه `"use cache"` مع `cacheLife("minutes")` و`cacheTag("projects" / "units")` لقراءة المشاريع والوحدات بكفاءة وتقديم هيكل الصفحة فوراً مع حدود `<Suspense>`. وعند إنشاء أو تعديل أو إلغاء أي حجز في [app/api/bookings/route.ts](app/api/bookings/route.ts)، يتم استدعاء `revalidateTag("units", "max")` لتحديث البيانات فوراً.

### 3. الواجهة الخلفية عبر Route Handlers (`app/api/*`)
تم بناء واجهات البرمجة داخل `app/api/` باستخدام `NextRequest` و`NextResponse`:
- `GET /api/projects` ([app/api/projects/route.ts](app/api/projects/route.ts)): جلب المجمعات مع التصفية بالحالة والفئة.
- `GET /api/units` ([app/api/units/route.ts](app/api/units/route.ts)): البحث عن الوحدات بالمدينة، نوع الوحدة، عدد الضيوف، والتحقق من خلو التواريخ من حجوزات متداخلة.
- `GET / POST / PATCH /api/bookings` ([app/api/bookings/route.ts](app/api/bookings/route.ts)): استعراض الحجوزات (بالحساب المسجّل أو كوكيز الضيف أو رمز الحجز)، إنشاء حجز جديد مع التحقق من عدم الحجز قبل اليوم ومنع تعارض التواريخ واحتساب خصومات `10%` (7+ ليالٍ) و`20%` (30+ ليلة) في [lib/pricing.ts](lib/pricing.ts)، وتعديل التواريخ أو الإلغاء.
- `GET / POST /api/onboarding` ([app/api/onboarding/route.ts](app/api/onboarding/route.ts)): حفظ وتحديث ملف تفضيلات الضيف وإرجاع الوحدات المطابقة.
- `POST /api/inquiries` ([app/api/inquiries/route.ts](app/api/inquiries/route.ts)): حفظ استفسارات صفحة التواصل في قاعدة البيانات.
- `POST /api/auth/login` و`POST /api/auth/register` و`GET / DELETE /api/auth/me`: تسجيل الدخول، إنشاء حساب وربط حجوزاته السابقة بالبريد، وقراءة/إنهاء الجلسة.

---

## كيف تم استخدام Prisma 7 مع Neon PostgreSQL

### 1. الإعداد والاتصال (`prisma7.config.ts` و`lib/prisma.ts`)
يعتمد Prisma 7 على ملف إعداد خارجي وDriver Adapter للاتصال المباشر بـ PostgreSQL:
- في [prisma7.config.ts](prisma7.config.ts) (و[prisma.config.ts](prisma.config.ts)): قراءة متغير البيئة `DB_URL` (أو `DATABASE_URL`) وتحديد مسار المخطط `prisma/schema.prisma` وأمر البذر `tsx prisma/seed.ts`.
- في [lib/prisma.ts](lib/prisma.ts): استخدام `@prisma/adapter-pg` مع `PrismaClient` المولّد في `src/generated/prisma/client` وتخزين نسخة واحدة على `globalThis` لتجنب استنزاف اتصالات قاعدة البيانات أثناء التطوير.

### 2. مخطط قاعدة البيانات ([prisma/schema.prisma](prisma/schema.prisma))
تم تعريف 5 نماذج رئيسية مرتبطة بعلاقات واضحة وفهارس (`@@index`) لتسريع الاستعلامات:
1. **`User`**: حسابات الضيوف (`bookings`, `onboarding`).
2. **`OnboardingProfile`**: تفضيلات الضيف (هدف الإقامة، المدن المفضلة، نوع الشقة، الميزانية القصوى، أسلوب الدخول، والخدمات الإضافية).
3. **`Project`**: المجمعات السكنية الفندقية الحالية والمؤجرة بالكامل.
4. **`Unit`**: الوحدات والشقق الفندقية المرتبطة بكل مشروع مع الأسعار والمواصفات والمرافق والصور.
5. **`Booking`**: الحجوزات المرتبطة بالوحدة والمستخدم مع رمز الحجز الفريد `bookingCode`، التواريخ، الليالي، الخصم، رسوم التنظيف، وطريقة الدفع.
6. **`Inquiry`**: رسائل وطلبات التواصل والاستشارات.

### 3. البذر (`prisma/seed.ts`)
يقوم [prisma/seed.ts](prisma/seed.ts) بتهيئة قاعدة بيانات Neon بـ **9 مشاريع**، **18 وحدة إيجار** عبر 6 مدن (الرياض، جدة، دبي، لندن، باريس، الدوحة)، مستخدم تجريبي (`guest@premiumstays.com` / `Guest123!`)، و**3 حجوزات مستقبلية**.

---

## أوامر التشغيل والتطوير

1. مزامنة المخطط وتوليد عميل Prisma:
```bash
npx prisma db push
npx prisma generate
```

2. بذر البيانات الأولية في Neon:
```bash
npx tsx prisma/seed.ts
```

3. تشغيل خادم التطوير:
```bash
npm run dev
```

4. الفحص والبناء الإنتاجي:
```bash
npm run lint
npm run build
npm run start
```
