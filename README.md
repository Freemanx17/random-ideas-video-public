# Random ideas video — public render

مستودع عام مخصص لرندر فيديوهات Random ideas في GitHub Actions، على غرار `wellness-public`.

المصدر الخاص `random-ideas-video` يبقى مكان العمل والمسودات. لا يُزامَن إلى هنا إلا محتوى جاهز للرندر والنشر، لأن كل ملف في هذا المستودع ظاهر للجميع.

- HyperFrames مثبّت بدقة على `0.10.46` في `package.json` و`package-lock.json`.
- telemetry معطّل في سكربتات الفحص والرندر.
- artifact الفيديو يُحتفظ به 3 أيام فقط.
- لا أسرار ولا مفاتيح في هذا المستودع.

## التشغيل

المتطلبات: Node.js 22.19+ وFFmpeg. أول فحص أو رندر قد ينزّل Chrome Headless Shell.

```bash
npm ci --ignore-scripts
npm run check
npm run snapshot
npm run render
```

الناتج الافتراضي: `renders/random-ideas-intro.mp4`.
