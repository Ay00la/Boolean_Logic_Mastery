// These settings control level progression and the available answer options.
const REQUIRED_STREAK = 5;
const levelNames = [
    "AND operator",
    "OR operator",
    "NOT operator",
    "Combined logical operators",
    "Comparison and logical operators",
    "Complex Boolean expressions"
];
const answerChoices = ["true", "false", "undefined", "null"];

let level = 0;
let streak = 0;
let question;
let previousId = "";
let acceptingAnswers = false;
let finished = false;
let startTime = 0;
let nextTimer;
let records = [];
let missedQuestions = [];
let lastExplanation = "";

// These helper functions create random values, shuffle lists, and format Booleans.
function randomInteger(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomBoolean() {
    return randomInteger(0, 1) === 1;
}

function shuffle(values) {
    for (let i = values.length - 1; i > 0; i--) {
        let j = randomInteger(0, i);
        let temp = values[i];
        values[i] = values[j];
        values[j] = temp;
    }
}

function booleanText(value) {
    return value ? "true" : "false";
}

// This function prepares four different options and mixes their positions.
function makeChoices(answer) {
    let choices = answerChoices.slice();
    shuffle(choices);

    if (choices.indexOf(answer) === -1) {
        choices[0] = answer;
        shuffle(choices);
    }
    return choices;
}

// This function creates a random numeric comparison and works out its result.
function generateComparison() {
    let first = randomInteger(1, 20);
    let second = randomInteger(1, 20);
    let operators = [">", "<", "===", "!==", ">=", "<="];
    let operator = operators[randomInteger(0, operators.length - 1)];
    let result;

    if (operator === ">") {
        result = first > second;
    } else if (operator === "<") {
        result = first < second;
    } else if (operator === "===") {
        result = first === second;
    } else if (operator === "!==") {
        result = first !== second;
    } else if (operator === ">=") {
        result = first >= second;
    } else {
        result = first <= second;
    }

    return {
        text: first + " " + operator + " " + second,
        value: result
    };
}

// These three functions build questions for AND, OR, and NOT practice.
function generateAndQuestion() {
    let first = randomBoolean();
    let second = randomBoolean();
    let answer = first && second;

    return {
        id: "and-" + first + "-" + second,
        prompt: "(" + booleanText(first) + " && " +
            booleanText(second) + ")",
        answer: booleanText(answer),
        explanation: "&& is true only when both values are true. " +
            booleanText(first) + " AND " + booleanText(second) +
            " gives " + booleanText(answer) + "."
    };
}

function generateOrQuestion() {
    let first = randomBoolean();
    let second = randomBoolean();
    let answer = first || second;

    return {
        id: "or-" + first + "-" + second,
        prompt: "(" + booleanText(first) + " || " +
            booleanText(second) + ")",
        answer: booleanText(answer),
        explanation: "|| is true when at least one value is true. " +
            booleanText(first) + " OR " + booleanText(second) +
            " gives " + booleanText(answer) + "."
    };
}

function generateNotQuestion() {
    let first = randomBoolean();
    let doubleNot = randomBoolean();
    let answer = doubleNot ? !!first : !first;
    let prompt = (doubleNot ? "!!" : "!") + booleanText(first);
    let explanation = doubleNot
        ? "The first ! reverses the value and the second ! reverses " +
            "it again. The result is " + booleanText(answer) + "."
        : "! reverses a Boolean value. NOT " + booleanText(first) +
            " gives " + booleanText(answer) + ".";

    return {
        id: "not-" + prompt,
        prompt: prompt,
        answer: booleanText(answer),
        explanation: explanation
    };
}

// This function combines logical operators in a few different arrangements.
function generateCombinedQuestion() {
    let first = randomBoolean();
    let second = randomBoolean();
    let third = randomBoolean();
    let pattern = randomInteger(0, 2);
    let answer;
    let prompt;
    let explanation;

    if (pattern === 0) {
        answer = (first && second) || third;
        prompt = "(" + booleanText(first) + " && " +
            booleanText(second) + ") || " + booleanText(third);
    } else if (pattern === 1) {
        answer = first || (second && third);
        prompt = booleanText(first) + " || (" +
            booleanText(second) + " && " + booleanText(third) + ")";
    } else {
        answer = !(first && second) || third;
        prompt = "!(" + booleanText(first) + " && " +
            booleanText(second) + ") || " + booleanText(third);
    }

    explanation = "Work through the expression inside parentheses first, " +
        "then apply !, &&, and || in the order shown. The final result is " +
        booleanText(answer) + ".";

    return {
        id: "combined-" + prompt,
        prompt: prompt,
        answer: booleanText(answer),
        explanation: explanation
    };
}

// This function joins a comparison result with another Boolean value.
function generateComparisonQuestion() {
    let comparison = generateComparison();
    let value = randomBoolean();
    let useAnd = randomBoolean();
    let answer = useAnd
        ? comparison.value && value
        : comparison.value || value;
    let operator = useAnd ? "&&" : "||";
    let prompt = "(" + comparison.text + ") " + operator + " " +
        booleanText(value);

    return {
        id: "comparison-" + prompt,
        prompt: prompt,
        answer: booleanText(answer),
        explanation: comparison.text + " evaluates to " +
            booleanText(comparison.value) + ". Combining that result with " +
            booleanText(value) + " using " + operator +
            " gives " + booleanText(answer) + "."
    };
}

// This function builds longer expressions from comparisons and logical operators.
function generateComplexQuestion() {
    let first = generateComparison();
    let second = generateComparison();
    let third = randomBoolean();
    let fourth = randomBoolean();
    let answer;
    let prompt;

    if (randomBoolean()) {
        answer = !(first.value && third) || (second.value || fourth);
        prompt = "!(" + first.text + " && " + booleanText(third) +
            ") || (" + second.text + " || " + booleanText(fourth) + ")";
    } else {
        answer = (first.value || third) && !(second.value && fourth);
        prompt = "(" + first.text + " || " + booleanText(third) +
            ") && !(" + second.text + " && " + booleanText(fourth) + ")";
    }

    return {
        id: "complex-" + prompt,
        prompt: prompt,
        answer: booleanText(answer),
        explanation: "Evaluate both comparisons first, then work through " +
            "the parentheses and apply !, &&, and ||. The final result is " +
            booleanText(answer) + "."
    };
}

// This function selects the question generator for the current level.
function generateQuestion(difficulty) {
    let newQuestion;

    if (difficulty === 0) {
        newQuestion = generateAndQuestion();
    } else if (difficulty === 1) {
        newQuestion = generateOrQuestion();
    } else if (difficulty === 2) {
        newQuestion = generateNotQuestion();
    } else if (difficulty === 3) {
        newQuestion = generateCombinedQuestion();
    } else if (difficulty === 4) {
        newQuestion = generateComparisonQuestion();
    } else {
        newQuestion = generateComplexQuestion();
    }

    newQuestion.choices = makeChoices(newQuestion.answer);
    return newQuestion;
}

// This function resets the session and starts at the selected level.
function startGame() {
    clearTimeout(nextTimer);
    level = Number(document.getElementById("startLevel").value);
    streak = 0;
    records = [];
    missedQuestions = [];
    previousId = "";
    finished = false;

    document.getElementById("setup").hidden = true;
    document.getElementById("game").hidden = false;
    document.getElementById("report").hidden = true;
    document.getElementById("review").hidden = true;
    document.getElementById("explanation").hidden = true;
    document.getElementById("reportButton").textContent = "Show statistics";
    document.getElementById("end").textContent = "End practice";
    document.getElementById("lastTime").textContent = "Last response: —";
    document.getElementById("reviewButton").textContent =
        "Review incorrect answers";
    showQuestion();
}

// This function displays a fresh question and starts measuring response time.
function showQuestion() {
    do {
        question = generateQuestion(level);
    } while (question.id === previousId);

    previousId = question.id;
    document.getElementById("question").textContent = question.prompt;
    document.getElementById("feedback").textContent = "";
    document.getElementById("feedback").className = "";
    document.getElementById("explanation").hidden = true;
    document.getElementById("explanationButton").disabled = true;

    let container = document.getElementById("choices");
    container.innerHTML = "";

    for (let i = 0; i < question.choices.length; i++) {
        let button = document.createElement("button");
        button.className = "choice";
        button.textContent = question.choices[i];
        button.addEventListener("click", checkAnswer);
        container.appendChild(button);
    }

    updateDisplay();
    acceptingAnswers = true;
    startTime = Date.now();
}

// This function checks the selected option, updates the streak, and saves the attempt.
function checkAnswer(event) {
    if (!acceptingAnswers) {
        return;
    }

    acceptingAnswers = false;
    let responseTime = (Date.now() - startTime) / 1000;
    let selected = event.currentTarget;
    let correct = selected.textContent === question.answer;
    let buttons = document.getElementById("choices").children;

    for (let i = 0; i < buttons.length; i++) {
        buttons[i].disabled = true;
        if (buttons[i].textContent === question.answer) {
            buttons[i].className = "choice correct";
        }
    }

    let feedback = document.getElementById("feedback");
    let delay = 1200;

    if (correct) {
        streak++;
        feedback.className = "success";
        feedback.textContent = streak === REQUIRED_STREAK
            ? "Excellent! Level completed!"
            : "Correct! Well done!";
        if (streak === REQUIRED_STREAK) {
            delay = 1600;
        }
    } else {
        streak = 0;
        selected.className = "choice incorrect";
        feedback.className = "error";
        feedback.textContent = "Incorrect. The correct answer is " +
            question.answer + ". Your streak has been reset.";
        missedQuestions.push({
            level: level,
            prompt: question.prompt,
            answer: question.answer,
            selected: selected.textContent
        });
        delay = 2500;
    }

    lastExplanation = question.explanation;
    document.getElementById("explanationButton").disabled = false;
    records.push({
        level: level,
        prompt: question.prompt,
        answer: question.answer,
        selected: selected.textContent,
        correct: correct,
        time: responseTime,
        passed: streak === REQUIRED_STREAK
    });

    document.getElementById("lastTime").textContent =
        "Last response: " + responseTime.toFixed(1) + " s";
    updateDisplay();
    nextTimer = setTimeout(nextQuestion, delay);
}

// This function advances the level after five correct answers in a row.
function nextQuestion() {
    if (streak === REQUIRED_STREAK) {
        if (level === levelNames.length - 1) {
            endSession(true);
            return;
        }
        level++;
        streak = 0;
        previousId = "";
    }
    showQuestion();
}

// These functions show the explanation and the student's missed questions.
function toggleExplanation() {
    let panel = document.getElementById("explanation");
    panel.hidden = !panel.hidden;
    document.getElementById("explanationText").textContent =
        lastExplanation;
}

function toggleReview() {
    let panel = document.getElementById("review");
    panel.hidden = !panel.hidden;
    document.getElementById("reviewButton").textContent = panel.hidden
        ? "Review incorrect answers"
        : "Hide incorrect answers";

    if (!panel.hidden) {
        showReview();
    }
}

// This function lists each missed expression with the student's answer and the correct one.
function showReview() {
    let body = document.getElementById("reviewBody");
    body.innerHTML = "";

    if (missedQuestions.length === 0) {
        body.textContent = "No incorrect answers yet. Keep practising!";
        return;
    }

    for (let i = 0; i < missedQuestions.length; i++) {
        let missed = missedQuestions[i];
        let item = document.createElement("div");
        let heading = document.createElement("strong");
        let selected = document.createElement("p");
        let answer = document.createElement("p");

        item.className = "review-item";
        heading.textContent = "Level " + (missed.level + 1) +
            ": " + missed.prompt;
        selected.textContent = "Your answer: " + missed.selected;
        answer.textContent = "Correct answer: " + missed.answer;
        item.appendChild(heading);
        item.appendChild(selected);
        item.appendChild(answer);
        body.appendChild(item);
    }
}

// This function calculates totals and average response time for a level or the whole session.
function calculateStats(selectedLevel) {
    let attempts = 0;
    let correct = 0;
    let totalTime = 0;
    let passed = false;

    for (let i = 0; i < records.length; i++) {
        let record = records[i];
        if (selectedLevel === -1 || record.level === selectedLevel) {
            attempts++;
            totalTime += record.time;
            if (record.correct) {
                correct++;
            }
            if (record.passed) {
                passed = true;
            }
        }
    }

    return {
        attempts: attempts,
        correct: correct,
        incorrect: attempts - correct,
        accuracy: attempts
            ? Math.round((correct / attempts) * 100) + "%"
            : "—",
        average: attempts
            ? (totalTime / attempts).toFixed(1) + " s"
            : "—",
        passed: passed
    };
}

// This function refreshes the level progress and the live session totals.
function updateDisplay() {
    document.getElementById("level").textContent =
        "Level " + (level + 1) + " / " + levelNames.length;
    document.getElementById("topic").textContent = levelNames[level];
    document.getElementById("streak").textContent =
        streak + " / " + REQUIRED_STREAK;

    let progress = document.getElementById("progress");
    progress.innerHTML = "";

    for (let i = 0; i < REQUIRED_STREAK; i++) {
        let segment = document.createElement("div");
        segment.className = i < streak
            ? "segment completed"
            : "segment";
        progress.appendChild(segment);
    }

    let stats = calculateStats(-1);
    document.getElementById("correct").textContent = stats.correct;
    document.getElementById("incorrect").textContent = stats.incorrect;
    document.getElementById("accuracy").textContent = stats.accuracy;
    document.getElementById("average").textContent = stats.average;

    if (!document.getElementById("report").hidden) {
        showReport();
    }
    if (!document.getElementById("review").hidden) {
        showReview();
    }
}

// This function fills the performance table with the results for each level.
function showReport() {
    let body = document.getElementById("reportBody");
    body.innerHTML = "";

    for (let i = 0; i < levelNames.length; i++) {
        let stats = calculateStats(i);
        if (stats.attempts > 0) {
            let values = [
                "Level " + (i + 1),
                stats.attempts,
                stats.accuracy,
                stats.average,
                stats.passed ? "Yes" : "No"
            ];
            let row = document.createElement("tr");

            for (let j = 0; j < values.length; j++) {
                let cell = document.createElement("td");
                cell.textContent = values[j];
                row.appendChild(cell);
            }
            body.appendChild(row);
        }
    }
}

// This function opens or closes the performance table.
function toggleReport() {
    let report = document.getElementById("report");
    report.hidden = !report.hidden;
    document.getElementById("reportButton").textContent = report.hidden
        ? "Show statistics"
        : "Hide statistics";

    if (!report.hidden) {
        showReport();
    }
}

// This function stops the session and displays the final results.
function endSession(completed) {
    clearTimeout(nextTimer);
    acceptingAnswers = false;
    finished = true;
    document.getElementById("choices").innerHTML = "";
    document.getElementById("feedback").textContent = "";
    document.getElementById("explanationButton").disabled = true;
    document.getElementById("question").textContent = completed
        ? "Congratulations! You completed all six levels."
        : "Session ended";
    document.getElementById("end").textContent = "New session";
    document.getElementById("report").hidden = false;
    document.getElementById("reportButton").textContent = "Hide statistics";
    showReport();
}

// This function ends the current round or returns to the setup screen for a new one.
function handleEnd() {
    if (finished) {
        document.getElementById("game").hidden = true;
        document.getElementById("setup").hidden = false;
    } else {
        endSession(false);
    }
}

// This section adds the six starting levels and connects the page buttons.
let select = document.getElementById("startLevel");

for (let i = 0; i < levelNames.length; i++) {
    let option = document.createElement("option");
    option.value = i;
    option.textContent = "Level " + (i + 1) + " — " + levelNames[i];
    select.appendChild(option);
}

document.getElementById("start").addEventListener("click", startGame);
document.getElementById("end").addEventListener("click", handleEnd);
document.getElementById("reportButton").addEventListener(
    "click", toggleReport
);
document.getElementById("explanationButton").addEventListener(
    "click", toggleExplanation
);
document.getElementById("reviewButton").addEventListener(
    "click", toggleReview
);
