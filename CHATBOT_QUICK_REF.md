# 🤖 EATSY AI Chatbot - Quick Reference

## ⚡ Quick Setup (5 minutes)

### Step 1: Get API Key
```
Go to: https://aistudio.google.com/app/apikeys
Sign in with Google → Create API Key → Copy
```

### Step 2: Add to .env
```
Open: FRONTEND/.env
Find: VITE_GEMINI_API_KEY=your_gemini_api_key_here
Replace with: VITE_GEMINI_API_KEY=AIza_your_key_here
Save and restart dev server
```

### Step 3: Test
```
npm run dev  (or bun run dev)
Click chat icon → Ask "What food do you recommend?"
```

✅ Done! AI is now active!

---

## 📝 What Changed

| Component | Change | Impact |
|-----------|--------|--------|
| **gemini.js** | Added dynamic AI response generation | Natural language support |
| **Chatbot.jsx** | Integrated Gemini API calls | AI-powered responses |
| **.env** | Uncommented API key variable | Ready for configuration |

---

## 🎯 AI Features

### Smart Understanding
- Recognizes: "Where's my order?", "Track order", "Order status" → Order tracking
- Recognizes: "Food recs", "What should I eat?", "Suggest" → Recommendations
- Recognizes: "Contact", "Support", "Help" → Customer service
- Recognizes: Free input → Sends to AI for intelligent response

### Fallback Mode
- If API key invalid or Gemini unavailable
- Switches to keyword-based responses
- Preset buttons always work
- Zero downtime

---

## 🎨 Design Integration

All EATSY colors applied:
- Primary gradient: `#FF6B6B → #FF6B6B` (red)
- Accent: `#FFD166` (yellow)
- Backgrounds: Dark glassmorphism
- Animations: Smooth fade-ins and bounce effects

---

## 🔐 Security Notes

1. **Never commit .env to Git** ✅ (.gitignore protects it)
2. **Rotate API keys** - Do quarterly for production
3. **Monitor usage** - Check Google Cloud Console for rate limits
4. **No data storage** - Each message is independent

---

## 🚀 Testing Queries

Try these to test AI:

```
"What's your best pizza?"
"I want something healthy to eat"
"Recommend me a restaurant with Indian food"
"Can I order at midnight?"
"What's the delivery fee?"
"How long does delivery take?"
```

---

## 📊 File Structure

```
FRONTEND/
├── .env                           (API key here)
├── src/
│   ├── lib/
│   │   └── gemini.js             (AI engine)
│   └── components/
│       └── Chatbot.jsx           (UI + integration)
```

---

## 🆘 Quick Fixes

**"AI not responding?"**
→ Check `.env` has valid API key and `npm run dev` restarted

**"Preset buttons don't work?"**
→ Check network, reload page

**"Rate limit error?"**
→ Wait 5 min, or upgrade Google Gemini plan

**"Console shows error?"**
→ Verify API key at https://aistudio.google.com/app/apikeys

---

## 📞 Support

- Google Gemini Docs: https://ai.google.dev/
- API Keys: https://aistudio.google.com/app/apikeys
- Status: https://status.cloud.google.com/

---

**Version:** 2.0 (AI-Powered)  
**Status:** ✅ Ready to Use  
**Last Updated:** November 15, 2025
