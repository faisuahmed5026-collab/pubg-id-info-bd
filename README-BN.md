# PUBG ID INFO BD — সহজ সেটআপ গাইড

এটি একটি responsive PUBG Mobile Player ID lookup website starter। এতে Frontend, Cloudflare Pages Backend Function এবং Demo Mode আছে।

## গুরুত্বপূর্ণ সীমাবদ্ধতা

- PUBG Mobile-এর জন্য উন্মুক্ত অফিসিয়াল Player Stats API ধরে নেওয়া যাবে না।
- এই প্রজেক্টে কোনো PUBG private API, account login, password, OTP, email, phone, IP বা OpenID সংগ্রহ করা হয় না।
- `1234567890` হলো শুধু কাল্পনিক Demo ID। Demo profile বাস্তব PUBG অ্যাকাউন্ট নয়।
- Live lookup চালু করতে হলে এমন provider লাগবে যার PUBG Mobile data সরবরাহের অধিকার ও documented API access আছে।
- Provider-এর response contract আলাদা হলে `functions/api/player/[id].js`-এ adapter পরিবর্তন করতে হবে।

## ফ্রি-তে অনলাইনে প্রকাশ: Cloudflare Pages + GitHub

### ধাপ ১ — ফাইল প্রস্তুত
ZIP ফাইল Extract করুন। `index.html`, `styles.css`, `app.js`, `functions` এবং `_routes.json` একই project root-এ থাকতে হবে।

### ধাপ ২ — GitHub account
1. https://github.com এ গিয়ে ফ্রি account খুলুন বা sign in করুন।
2. `pubg-id-info-bd` নামে একটি নতুন Public বা Private repository তৈরি করুন।
3. এই ZIP-এর ভেতরের ফাইলগুলো repository-তে upload করুন।

### ধাপ ৩ — Cloudflare Pages deploy
1. https://dash.cloudflare.com এ ফ্রি account খুলুন।
2. Workers & Pages → Create → Pages → Connect to Git নির্বাচন করুন।
3. GitHub account connect করে `pubg-id-info-bd` repository বেছে নিন।
4. Framework preset: `None`
5. Build command: ফাঁকা রাখুন
6. Build output directory: `/` অথবা `.` (Cloudflare UI যেটি গ্রহণ করে)
7. Save and Deploy চাপুন।

Deploy হলে Cloudflare একটি `*.pages.dev` ঠিকানা দেবে। সেটি খুলে পরীক্ষা করুন।

### ধাপ ৪ — Demo পরীক্ষা
ওয়েবসাইটে `1234567890` লিখে Search করুন। এটি fictional demo profile দেখাবে। অন্য ID দিলে live API configure না থাকলে “Live lookup is not configured yet” দেখাবে—এটাই প্রত্যাশিত আচরণ।

## Live API যুক্ত করার নিয়ম

1. আগে provider-এর কাছ থেকে লিখিত অনুমতি, API documentation, মূল্য/সীমা এবং data-use terms যাচাই করুন।
2. Provider-কে জিজ্ঞেস করুন তাদের endpoint কি ID দিয়ে public PUBG Mobile profile lookup সমর্থন করে এবং response schema কী।
3. Provider contract এই starter-এর expected format-এর সঙ্গে মিলিয়ে নিন:
   ```json
   {
     "success": true,
     "player": {
       "id": "1234567890",
       "name": "PLAYER NAME",
       "level": 75,
       "rank": "Crown",
       "region": "BD",
       "clan": "CLAN NAME",
       "collection": 1000,
       "season": "Season"
     }
   }
   ```
4. Cloudflare Pages → Settings → Variables and Secrets-এ:
   - `PLAYER_API_URL`: provider endpoint; `{id}` placeholder থাকতে হবে।
   - `PLAYER_API_KEY`: provider secret key (Secret হিসেবে সংরক্ষণ করুন)।
5. চাইলে `ENABLE_DEMO` = `false` সেট করে demo route বন্ধ করুন।
6. Provider-এর actual response আলাদা হলে developer দিয়ে adapter ঠিক করান। API key কখনো `app.js` বা HTML-এ বসাবেন না।

## ফাইল কাঠামো

```text
pubg-id-info-bd/
├── index.html
├── styles.css
├── app.js
├── _routes.json
└── functions/
    └── api/
        └── player/
            └── [id].js
```

## নিরাপত্তা ও নীতি
- শুধু অনুমোদিত, non-sensitive public profile fields দেখান।
- Rate limit ও error handling রাখা হয়েছে।
- Provider API key server-side secret হিসেবে রাখুন।
- PUBG MOBILE-এর নিজস্ব ব্র্যান্ড/লোগো ব্যবহার করলে trademark ও brand guideline যাচাই করুন।
- Privacy Policy, Terms এবং যোগাযোগের তথ্য প্রকাশের আগে যোগ করুন।
- কোনো ব্যক্তিগত account data, login token বা credential সংগ্রহ করবেন না।
