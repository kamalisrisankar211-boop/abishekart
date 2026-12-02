ABISHEK PORTFOLIO — PASSWORD ONLY OWNER ACCESS

இப்போது owner-க்கு email வேண்டாம். ஒரு password மட்டும் போதும்.
Visitors-க்கு login/password கிடையாது; videos பார்க்கலாம்.
Owner மட்டும் password enter செய்து upload / replace / delete செய்யலாம்.

முக்கிய பாதுகாப்பு:
Owner password frontend code-ல் இல்லை. Supabase Edge Function server-side secret-ல் இருக்கும்.
Service role key-ஐ config.js அல்லது GitHub-ல் வைக்கக்கூடாது.

1) SUPABASE PROJECT
- https://supabase.com-ல் account செய்து New project உருவாக்கு.
- Project Settings > API-ல் Project URL மற்றும் anon/public key copy செய்.
- config.js-ல் PASTE_SUPABASE_PROJECT_URL_HERE மற்றும் PASTE_SUPABASE_ANON_PUBLIC_KEY_HERE இடங்களில் paste செய்.
- service_role key-ஐ config.js-ல் போடாதே.

2) DATABASE + STORAGE
- Supabase Dashboard > SQL Editor > New query.
- supabase_setup.sql உள்ளதை முழுவதும் paste செய்து Run செய்.
- Storage > Buckets-ல் portfolio-videos public bucket உருவானதா சரிபார். SQL இதை உருவாக்கும்.

3) OWNER PASSWORD (SERVER SECRET)
- Supabase Dashboard > Edge Functions-ல் portfolio-admin என்ற function உருவாக்கு.
- இந்த ZIP-ல் உள்ள supabase/functions/portfolio-admin/index.ts code-ஐ அந்த function-ல் deploy செய்.
- Edge Function Secrets-ல் இவை set செய்:
  OWNER_PASSWORD = உன் சொந்தமாகத் தேர்வு செய்யும் நீளமான, வலுவான password
  SUPABASE_URL = உன் Supabase Project URL
  SUPABASE_SERVICE_ROLE_KEY = Project Settings > API-ல் உள்ள service_role/secret key
- SERVICE_ROLE_KEY-ஐ Edge Function Secrets-ல் மட்டும் வை; website code / GitHub-ல் ஒருபோதும் வைக்காதே.
- Function name portfolio-admin ஆக இருக்க வேண்டும்.
- Supabase Dashboard function settings-ல் Verify JWT / JWT verification disable செய்ய வேண்டும். இந்த function தனியாக OWNER_PASSWORD-ஐ validate செய்கிறது. Password verification மற்றும் server-side secret இல்லாமல் admin operation நடக்காது.
- Function deploy செய்யும்போது Supabase CLI அல்லது Dashboard-ன் Edge Function editor/deploy flow பயன்படுத்தலாம். Dashboard editor-ல் dependency import கிடைக்காவிட்டால் Supabase CLI மூலம் deploy செய்.

4) GITHUB PAGES
- ZIP extract செய்.
- GitHub repository root-ல் இவற்றை upload செய்:
  index.html, work.html, contact.html, style.css, app.js, config.js
- supabase_setup.sql மற்றும் README_TAMIL.txt reference-க்கு வைத்துக்கொள்.
- Settings > Pages > Deploy from a branch > main > /(root) > Save.
- Edge Function source-ஐ GitHub Pages static root-க்கு upload செய்வது மட்டும் போதாது; அது Supabase Edge Function-ஆக deploy ஆக வேண்டும்.

5) TEST
- Public website open செய்தால் My Work-ல் video slots தெரியும்.
- Owner Login click செய்து Supabase secret-ல் வைத்த password enter செய்.
- Upload click > phone/laptop Files-ல் இருந்து video select செய்.
- Upload முடிந்ததும் அனைவருக்கும் video public-ஆகத் தெரியும்.
- Replace / Delete owner mode-ல் மட்டும் இருக்கும்.
- Logout செய்தால் owner controls மறையும்.

LIMITS / SECURITY NOTES
- Maximum configured file size: 500 MB. Supabase plan limits/bandwidth charges apply.
- இந்த basic Edge Function upload நேரத்தில் முழு file-ஐ request-ஆக process செய்கிறது. பெரிய files அல்லது unstable network-க்கு resumable upload architecture தேவைப்படலாம்.
- Password-only system என்பதால் நீளமான random password தேர்வு செய்; பகிர வேண்டாம். Edge Function-க்கு additional rate limiting/CAPTCHA production hardening-ஆக சேர்க்கலாம்.
- GitHub-ல் anon/public key மட்டும் இருக்கலாம். Service role key மற்றும் OWNER_PASSWORD அங்கே இருக்கக்கூடாது.
