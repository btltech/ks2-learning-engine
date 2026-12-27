<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# KS2 Learning Engine

A free learning app for children aged 7 to 11 (Key Stage 2), with tools for parents, teachers and administrators.

**Live site:** [https://demiwuraks2.co.uk](https://demiwuraks2.co.uk)

## Documentation

- [Deployment guide](DEPLOYMENT_GUIDE.md)
- [Contributing](CONTRIBUTING.md) and [changelog](CHANGELOG.md)
- [Natural voice (Kokoro)](docs/KOKORO_TTS.md)
- [Recorded voice](docs/RECORDED_VOICE.md): how lessons and questions are recorded
- [Yoruba audio](docs/YORUBA_AUDIO_PIPELINE.md)
- [Compliance runbook](docs/COMPLIANCE_RUNBOOK.md) and [artwork licences](docs/ARTWORK_LICENCES.md)
- [iOS app](ios/README.md)
- [Old status reports](docs/archive/README.md): kept for history, and often out of date

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Create a local env file (recommended: copy [.env.example](.env.example) to `.env.local`) and set the `VITE_FIREBASE_*` keys. The Gemini key belongs only in the Cloudflare server secret `GEMINI_API_KEY`
3. Run the app:
   `npm run dev`
