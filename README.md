# منصة UST للمحاضرات · UST Lectures Platform

**الرابط:** https://ust-nour.github.io · **Live:** https://ust-nour.github.io
**الوصف:** منصة مستقلة لمحاضرات ومقررات وملفات طلاب جامعة العلوم والتقانة — أقسام وتخصصات وسنوات وفصول ومواد، مجانية وتعمل على الهاتف.
**الأقسام:** الهندسة · الحاسوب · الطبي · التخصصات الأدبية — 17 تخصصًا، 30 مادة، 89 ملفًا.
**Topics:** ust · sudan · university · lectures · courses · students · education · arabic

> مبادرة طلابية غير رسمية. لا تمثل جامعة العلوم والتقانة ولا بوابتها الرسمية، ولا تنشر نتائج أو درجات أو أي بيانات شخصية.
> An unofficial student initiative. It does not represent the University of Science and Technology or its official portal, and publishes no grades, results or personal data.

## عن المنصة · About

منصة UST — محاضرات نور ومحاضرات التقانة — من عمل وإشراف محمد نور (Mohammed Nour).
منصة ويب عربية واحدة تعرض المحاضرات والمقررات والملفات في مسار واضح: القسم، ثم التخصص، ثم السنة الدراسية، ثم الفصل، ثم المادة. لا تحتاج تسجيلًا لقراءة المقررات أو تنزيل الملفات، ولا تُجمع أي بيانات شخصية.

A single Arabic web platform that organises lectures, courses and files along one clear path: department → specialisation → academic year → semester → subject. Reading courses and downloading files needs no account, and no personal data is collected.

## البنية · Structure

- `/` — التطبيق التفاعلي (React + Vite) مع البحث والتنقل.
- `/specializations/<id>/` — صفحة ثابتة لكل تخصص (17).
- `/courses/<id>/` — صفحة ثابتة لكل مادة (30) مع ملفاتها وروابطها.
- `/sitemap.xml` — 48 رابطًا · `/robots.txt` · `/llms.txt` — ملخص للمنصة.
- `/catalog.json` و`/catalog/subject-*.json` — الكتالوج المنشور الذي تُبنى منه الصفحات.

## الأقسام والتخصصات · Departments and specialisations

- **قسم الهندسة:** الهندسة المعمارية، الطبية الحيوية، المدنية، الكهربائية، الكيميائية، الميكاترونكس، الاتصالات، هندسة البرمجيات.
- **قسم الحاسوب:** هندسة الحاسوب، علوم الحاسوب، نظم المعلومات، تقانة المعلومات.
- **القسم الطبي:** الصيدلة، الطب والجراحة، طب الأسنان، علوم التمريض، علوم المختبرات الطبية.
- **قسم التخصصات الأدبية.**

## التشغيل · Running locally

```bash
npm install
npm run dev      # development
npm run build    # production build into dist/
```

## الترخيص والاستخدام · Licence and use

المحتوى العلمي ملك أصحابه وأعضاء هيئة التدريس. الكود للاستفادة الطلابية غير التجارية.
Course material belongs to its authors and teaching staff. The code is shared for non-commercial student use.
