# Twenty One Pilots-quiz (Quizmotor)

Detta är ett quiz om bandet Twenty One Pilots, byggt som en quizmotor i JavaScript. Frågorna ligger i en egen JSON-fil och ritas ut på webbsidan av koden, så att samma motor kan användas för ett helt annat frågepaket utan att koden behöver ändras.

## Vad programmet gör

1. Hämtar frågorna från `questions.json` med `fetch`.
2. Sedan visar en fråga i taget, som tex "Fråga 1 av 11".
3. Tar emot svaret när man trycker på **Svara** (formuläret skickas utan att sidan laddas om).
4. Svaret rättas mot datan och visar sen om det blev rätt eller fel. Vid fel visas det rätta svaret.
5. Till sist går man vidare med **Nästa fråga** och poängen visas när alla frågor är besvarade.

Om frågefilen saknas, är trasig eller är tom visas ett felmeddelande på sidan i stället för att programmet kraschar.

## Så startar du programmet

Programmet måste köras via en webbserver. Webbläsaren tillåter inte `fetch` av `questions.json` när man öppnar `index.html` direkt från disken (`file://`).

1. Installera tillägget **Live Server** i VS Code.
2. Öppna projektmappen i VS Code.
3. Högerklicka på `index.html` och välj **Open with Live Server** (eller klicka på **Go Live** längst ner till höger).
4. Sidan öppnas i webbläsaren, vanligtvis på `http://127.0.0.1:5500`.

Teckensnitten (Big Shoulders Display och Courier Prime) hämtas från Google Fonts, så man behöver vara uppkopplad för att se dem. Utan internet används reservtypsnitt.

## Filerna

| Fil | Innehåll |
|---|---|
| `index.html` | Sidans struktur. Själva frågorna ritas av JavaScript i `<div id="quiz">`. |
| `style.css` | Utseende (färger, typsnitt, layout). |
| `quiz.js` | All logik: hämta data, rätta, rita ut och hantera händelser. |
| `questions.json` | Frågorna och svaren (data, inte HTML). |

## Hur frågefilen är uppbyggd

`questions.json` är en array av objekt. Varje fråga har minst `id`, `type` och `text`, plus det som frågetypen behöver.

| `type` | Fält | Inmatning | `answer` |
|---|---|---|---|
| `single` | `options` | Radioknappar | Index för rätt alternativ, till exempel `2` |
| `multiple` | `options` | Kryssrutor | Lista med index, till exempel `[0, 2]` |
| `text` | | Textfält | Rätt svar som text, till exempel `"Dema"` |
| `boolean` | | Två radioknappar (Sant/Falskt) | `true` eller `false` |
| `scale` | `min`, `max` | Reglage | Saknas (undersökningsfråga) |

Exempel:

json
[
  { "id": 1, "type": "single", "text": "Vilken stad kommer bandet ifrån?", "options": ["Columbus, Ohio", "Seattle, Washington"], "answer": 0 }
  
  { "id": 2, "type": "multiple", "text": "Vilka är album?", "options": ["Vessel", "Trees", "Blurryface"], "answer": [0, 2] }
  
  { "id": 3, "type": "text", "text": "Vad heter staden i berättelsen?", "answer": "Dema" }
  
  { "id": 4, "type": "boolean", "text": "Har bandet en 'lore'?", "answer": true }
  
  { "id": 5, "type": "scale", "text": "Hur mycket gillar du bandet?", "min": 1, "max": 5 }
]

- `answer` är alltid ett **index** eller ett **värde i datan**, aldrig texten på en knapp.
- Frågor utan `answer` (som `scale`) är undersökningsfrågor. De rättas inte och ger ingen poäng.
- Textsvar jämförs utan hänsyn till stora och små bokstäver och utan blanksteg före och efter.

## Så hänger koden ihop

- **State:** `currentIndex` (vilken fråga som visas) och `userAnswers` (svaren hittills).
- **Hämta data:** `loadQuestions` hämtar och kontrollerar filen, och `init` startar programmet.
- **Rättning:** `checkAnswer` rättar ett svar, `countScore` räknar poäng och `getCorrectText` ger det rätta svaret som text.
- **Rendering:** `renderQuestion` och `renderInputs` bygger formuläret för en fråga, `renderCurrent`, `renderFeedback` och `renderResult` ritar ut sidans olika lägen.
- **Händelser:** `readAnswer` läser av formuläret. En `submit`-lyssnare och en `click`-lyssnare på `#quiz` hanterar allt (delegering med `closest`), i stället för en lyssnare per knapp.

## Vad som inte fungerar eller saknas

- Om man trycker på **Svara** utan att ha valt något händer ingenting, och inget felmeddelande visas.
- Textfrågor kräver exakt samma stavning som i datan (bortsett från stora och små bokstäver). Flera godkända svar stöds inte.
- Det finns ingen knapp för att spela om. Man får ladda om sidan.
- Svar på undersökningsfrågor sammanställs inte.
- Programmet är inte tillgänglighetstestat med skärmläsare, och tangentbordsstöd utöver vanlig tabbning finns inte.
- Texter från frågefilen sätts in med `innerHTML`, så filen bör komma från en pålitlig källa.
- Programmet klarar inte Open Trivia DB:s datastruktur utan en omvandling.

## Källor och hjälp

- Delar av koden bygger på lärarens kodexempel i kursen (till exempel `fetch` med `await`, rendering med template literals och delegering med `closest`).
- Jag har använt AI som stöd för att förstå och bygga koden, och har gått igenom den så att jag kan förklara den med egna ord.
- Kursmaterialet som javascript.info och MDN
- Typsnitten kommer från Google Fonts (Big Shoulders Display och Courier Prime)
- Alla frågor är skrivna av min egen kunskap
