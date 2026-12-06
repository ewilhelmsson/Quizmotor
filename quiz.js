// ---------- Hämta data (steg 5) ----------

// Namnet på filen med frågor. Det skrivs med stora bokstäver eftersom det är en konstant som aldrig ändras (const).
const QUESTIONS_URL = "questions.json";

// Listan med alla frågor. Den är tom från början och fylls i när loadQuestions() har hämtat filen. 
// Därför är det let och inte const, variabeln får ett nytt värde senare.
let questions = [];

// Hämtar och kontrollerar frågorna. Kastar ett fel med ett begripligt meddelande om något går fel, så att init kan visa det för användaren.
// "async" betyder att funktionen kan vänta på saker med "await".
// Att hämta en fil tar tid, och med await stannar bara den här funktionen och väntar, inte hela sidan.
async function loadQuestions() {
  let response;

  // Fel 1: själva anropet misslyckas (till exempel ingen server, eller sidan öppnades utan Live Server). Då kastar fetch ett fel som fångas.
  try {
    response = await fetch(QUESTIONS_URL);
  } catch (_error) {
  // throw avbryter funktionen och skickar felet vidare till init()
    throw new Error("Kunde inte nå frågefilen. Är sidan öppnad med Live Server?");
  }

  // Fel 2: servern svarade, men med ett felsvar. response.ok är true för lyckade svar och false för till exempel 404 (filen finns inte).
  if (!response.ok) {
    throw new Error(`Kunde inte hämta frågorna (${response.status}). Finns filen ${QUESTIONS_URL}?`);
  }

  // Fel 3: filen finns men är inte giltig JSON (till exempel ett kommatecken för mycket). Då misslyckas response.json() och felet fångas.
  let data;
  try {
    data = await response.json();
  } catch (_error) {
    throw new Error("Frågefilen är trasig. Kontrollera att JSON-filen är rätt skriven.");
  }

  // Fel 4: JSON är giltig men innehåller inte en lista med frågor, eller listan är tom. Då finns inget att visa.
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Frågefilen innehåller inga frågor.");
  }

  // Allt gick bra: ge tillbaka frågorna
  return data;
}


// ---------- Logik (steg 1) ----------

// Ger tillbaka frågan på en viss plats i listan. Första frågan har index 0.
function getQuestion(index) {
  return questions[index];
}

// Rättar ett svar. Ger tillbaka:
//   true  = rätt svar
//   false = fel svar
//   null  = frågan ska inte rättas (undersökningsfråga utan "answer")
// Svaret jämförs alltid mot datan (index eller värde), aldrig mot texten i en knapp.
function checkAnswer(question, userAnswer) {
  if (question.answer === undefined) {
    return null; // undersökningsfråga, rättas inte
  }

  // Textsvar: gör båda till små bokstäver så att "Dema" och "dema" räknas lika
  if (question.type === "text") {
    return question.answer.toLowerCase() === userAnswer.toLowerCase();
  }

  // Flerval: två listor är aldrig === varandra i JavaScript, även om de innehåller samma saker. Därför görs de om till text och jämförs.
  if (question.type === "multiple") {
    // [...lista] gör en kopia. Det behövs eftersom sort() ändrar listan den anropas på, och man vill inte ändra originalen i frågedatan.
    // sort() gör att ordningen inte spelar roll, join() gör om listan till text.
    return [...question.answer].sort().join() === [...userAnswer].sort().join();
  }

  // single och boolean: ett enkelt tal (index) eller true/false
  return question.answer === userAnswer;
}

// Räknar hur många svar som är rätt. Går igenom alla frågor.
function countScore(questions, userAnswers) {
  let score = 0; // finns i hela funktionen, så vi kan returnera den efter loopen

  // En vanlig for-loop används eftersom vi behöver numret i för att hämta både frågan och svaret på samma plats.
  for (let i = 0; i < questions.length; i++) {
    // === true betyder att null (undersökningsfrågor) inte ger poäng
    if (checkAnswer(questions[i], userAnswers[i]) === true) {
      score++; // öka med 1
    }
  }

  return score;
}

// Ger det rätta svaret som text som en människa kan läsa. Används när någon svarat fel och ska få se vad som var rätt.
function getCorrectText(question) {
  if (question.type === "single") {
    // answer är ett index, så man slår upp alternativet på den platsen
    return question.options[question.answer];
  }
  if (question.type === "multiple") {
    // Gör om varje index till sin text och sätt ihop dem med kommatecken
    return question.answer
      .map(index => question.options[index])
      .join(", ");
  }
  if (question.type === "boolean") {
    return question.answer ? "Sant" : "Falskt";
  }
  return question.answer; // text
}


// ---------- Rendering (steg 2 och 3) ----------

// Elementet på sidan där allt ritas ut (<div id="quiz"> i index.html)
const quizElement = document.querySelector("#quiz");

// State, alltså det programmet behöver komma ihåg:
let currentIndex = 0;     // vilken fråga som visas just nu
const userAnswers = [];   // användarens svar, i samma ordning som frågorna
// (const, men push() får ändra innehållet)

// Bygger HTML för ETT svarsalternativ: en label med en input i.
// Samma funktion används för radioknappar och kryssrutor, så koden behöver inte upprepas för varje frågetyp.
//   inputType = "radio" eller "checkbox"
//   value     = det som skickas med när formuläret läses av
//   label     = texten som användaren ser
function renderChoice(inputType, value, label) {
  return `
    <label>
      <input type="${inputType}" name="answer" value="${value}">
      ${label}
    </label>
  `;
}

// Bygger rätt inmatning beroende på frågetyp
function renderInputs(question) {
  // single = radioknappar (välj en), multiple = kryssrutor (välj flera)
  if (question.type === "single" || question.type === "multiple") {
    // ? : är en kort if-sats: om single, välj "radio", annars "checkbox"
    const inputType = question.type === "single" ? "radio" : "checkbox";
    return question.options
      // map gör en HTML-bit för varje alternativ. index blir value,
      // så att vi kan jämföra med "answer" i datan senare.
      .map((option, index) => renderChoice(inputType, index, option))
      // join("") slår ihop alla bitar till en enda text
      .join("");
  }
  if (question.type === "boolean") {
    // Två radioknappar. Värdena är texterna "true" och "false", eftersom HTML alltid lagrar värden som text.
    return renderChoice("radio", "true", "Sant") + renderChoice("radio", "false", "Falskt");
  }
  if (question.type === "text") {
    return `<input type="text" name="answer">`;
  }
  if (question.type === "scale") {
    // Ett reglage mellan min och max från frågan
    return `<input type="range" name="answer" min="${question.min}" max="${question.max}">`;
  }
  return ""; // okänd frågetyp: visa ingen inmatning
}

// Bygger hela formuläret för en fråga. Allt ligger i ETT <form>, så att "Svara"-knappen skickar formuläret (submit-händelsen).
function renderQuestion(question) {
  return `
    <form>
      <h2>${question.text}</h2>
      ${renderInputs(question)}
      <button type="submit">Svara</button>
    </form>
  `;
}

// Ritar ut den fråga som currentIndex pekar på.
// Att sätta innerHTML ersätter allt som låg i #quiz tidigare.
function renderCurrent() {
  const question = getQuestion(currentIndex);
  quizElement.innerHTML = `
    <p class="progress">Fråga ${currentIndex + 1} av ${questions.length}</p>
    ${renderQuestion(question)}
  `;
  // currentIndex + 1 eftersom vi börjar räkna på 1 men listan börjar på 0
}

// Visar om svaret var rätt eller fel, med en knapp för att gå vidare
function renderFeedback(question, isCorrect) {
  const message = isCorrect
    ? "Rätt!"
    : `Fel. Rätt svar: ${getCorrectText(question)}`;
  // Är det sista frågan ska knappen heta "Visa resultat"
  const isLast = currentIndex === questions.length - 1;

  quizElement.innerHTML = `
    <p class="progress">Fråga ${currentIndex + 1} av ${questions.length}</p>
    <h2>${question.text}</h2>
    <p class="feedback ${isCorrect ? "correct" : "wrong"}">${message}</p>
    <button type="button" data-action="next">${isLast ? "Visa resultat" : "Nästa fråga"}</button>
  `;
  // type="button" gör att knappen INTE skickar något formulär.
  // data-action="next" är en markering som click-lyssnaren längre ner letar efter.
}

// Visar slutresultatet
function renderResult() {
  const score = countScore(questions, userAnswers);
// filter ger en ny lista med bara de frågor som har ett facit, så att undersökningsfrågor inte räknas med i "av ..."
  const gradedCount = questions.filter(question => question.answer !== undefined).length;
  quizElement.innerHTML = `
    <h2>Klart!</h2>
    <p>Du fick ${score} av ${gradedCount} rätt.</p>
  `;
}

// Visar ett vanligt meddelande, till exempel "Laddar frågor..."
function renderMessage(text) {
  quizElement.innerHTML = `<p class="progress">${text}</p>`;
}

// Visar ett felmeddelande i ett rött fält
function renderError(text) {
  quizElement.innerHTML = `<p class="feedback wrong">${text}</p>`;
}


// ---------- Läsa av, rätta och gå vidare (steg 4) ----------

// Läser av formuläret och ger tillbaka svaret i samma form som "answer" ser ut i datan, eller null om användaren inte har svarat.
// Värden från ett formulär är alltid text, så de måste göras om till rätt typ innan de kan jämföras med facit.
function readAnswer(question, form) {
  if (question.type === "multiple") {
    // Hitta ALLA ikryssade rutor (querySelectorAll ger en lista)
    const checked = form.querySelectorAll('input[name="answer"]:checked');
    if (checked.length === 0) {
      return null; // ingen ruta ikryssad
    }
    // [...checked] gör om listan till en vanlig array, och map + Number gör om varje värde från text till tal
    return [...checked].map(input => Number(input.value));
  }

  if (question.type === "text") {
    // trim() tar bort blanksteg i början och slutet
    const text = form.querySelector('input[name="answer"]').value.trim();
    return text === "" ? null : text; // tomt fält räknas som "inget svar"
  }

  if (question.type === "scale") {
    return Number(form.querySelector('input[name="answer"]').value);
  }

  // single och boolean använder radioknappar. :checked hittar den som är vald.
  const checked = form.querySelector('input[name="answer"]:checked');
  if (checked === null) {
    return null; // ingen vald
  }
  if (question.type === "single") {
    // "2" (text) blir 2 (tal). Annars skulle "2" === 2 bli false.
    return Number(checked.value);
  }
  if (question.type === "boolean") {
    // Texten "true" blir det riktiga värdet true (och allt annat blir false)
    return checked.value === "true";
  }
  return null;
}

// Går till nästa fråga, eller visar resultatet om det inte finns fler
function goToNext() {
  currentIndex++; // öka med 1
  if (currentIndex < questions.length) {
    renderCurrent();
  } else {
    renderResult();
  }
}

// Lyssnar på när formuläret skickas ("Svara"-knappen).
// Lyssnaren sitter på #quiz och inte på själva formuläret. Formuläret ritas om för varje fråga, men #quiz finns kvar hela tiden. 
// Händelsen "bubblar" upp från formuläret till #quiz, så vi hittar den ändå.
quizElement.addEventListener("submit", (event) => {
  // Stoppa webbläsarens vanliga beteende (att ladda om sidan)
  event.preventDefault();

  const question = getQuestion(currentIndex);
  // event.target är det formulär som skickades
  const answer = readAnswer(question, event.target);

  if (answer === null) {
    return; // inget svar: avbryt och gör ingenting
  }

  userAnswers.push(answer); // spara svaret sist i listan

  const isCorrect = checkAnswer(question, answer);
  if (isCorrect === null) {
    goToNext(); // undersökningsfråga: ingen rättning att visa
  } else {
    renderFeedback(question, isCorrect);
  }
});

// En enda lyssnare för alla knappar med data-action (delegering).
// closest() letar uppåt från det som klickades efter en matchande knapp, så det fungerar även om man klickar på något inuti knappen.
// Hittas ingen knapp blir resultatet null och inget händer.
quizElement.addEventListener("click", (event) => {
  if (event.target.closest('button[data-action="next"]')) {
    goToNext();
  }
});


// ---------- Start ----------

// Startar programmet. async eftersom den väntar på loadQuestions().
async function init() {
  renderMessage("Laddar frågor...");
  try {
    // await: vänta tills frågorna är hämtade innan vi går vidare
    questions = await loadQuestions();
    renderCurrent();
  } catch (error) {
    // Alla fel som loadQuestions() kastade (throw) hamnar här.
    console.error(error);      // skriv felet i konsolen
    renderError(error.message); // visa meddelandet för användaren på sidan
  }
}

// Här börjar allt: anropa init()
init();