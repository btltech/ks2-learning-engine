# Recorded voice

Lessons, questions, answers, explanations and activities in English are read by a recorded British voice (Kokoro, `bf_emma`).
Each text is recorded once. The file is named after its words, so the site can work out which file to play:
`audio/lessons/<set>/<2 letters>/<24 letters>.mp3` in the `demiwuraks2-app-audio` storage, served by `/api/lesson-audio/…`.

If a recording is missing, or the storage is not reachable, the site reads the text with the voices it already had.
Recordings are never used for names, MiRa, SATs practice or languages.

## Making the recordings

You need Node, ffmpeg and a Cloudflare login (`npx wrangler login`). Choose a working folder outside the repository.

```sh
npm ci
bash scripts/voice/run.sh ~/demiwura-voice        # lists, records and checks. Safe to stop and start again
node scripts/voice/upload.mjs ~/demiwura-voice    # sends new recordings to the storage
```

Add a number after the folder to choose how many copies run at once (6 if you leave it out).

## After changing words

Run both commands again. Only new or changed texts are recorded and sent. Until then, the changed text uses the backup voice.

If you change only how a text is said (in `say.mjs`), its file name stays the same and the old recording stays in use. Change the wording too, so that it gets a new name.

To record everything again, for example in another voice, raise `RECORDING_SET` in `utils/recordingKey.ts`.

## Files

- `data/lessons/` – the fixed lesson wording. `data/reviewedLessons.ts` hands it to the site.
- `scripts/voice/texts.ts` – collects every text to record.
- `scripts/voice/say.mjs`, `speakable.mjs` – turn symbols, sums and units into words.
- `utils/spokenAnswers.ts` – when a question asks for the right spelling, each answer is read and then spelled out. The site and the recorder share it.
- `scripts/voice/record.mjs` – records. Phrases of up to five words are spoken inside a sentence and cut out, because the voice adds a stray sound to very short phrases. Spelled answers are joined from one clip of each letter, because letters said in a row blur.
- `scripts/voice/check.mjs` – lists missing recordings and any with an unusual length.
- `services/recordedSpeech.ts` – plays recordings on the site.
