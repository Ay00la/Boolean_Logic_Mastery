# Boolean Logic Mastery

A small browser-based game for practising Boolean expressions. Choose a level,
solve randomly generated questions, and build a streak of correct answers to
move through the game.

## Contents

- `index.html` — page structure
- `style.css` — layout, colours, and responsive styling
- `script.js` — question generation, answer checking, and game logic
- `README.txt` — project information and setup notes

## Features

- Six levels, from basic logical operators to complex Boolean expressions
- Four distinct answer choices for every question
- Randomly shuffled answer positions
- Green feedback for correct answers and red feedback for incorrect answers
- Five consecutive correct answers required to advance
- Streak resets after an incorrect answer
- Response-time tracking without a time limit
- Session totals and a performance report by level
- Explanations and a review list for incorrect answers
- Option to choose a starting level or end the session

## Levels

| Level | Topic | Practice |
| --- | --- | --- |
| 1 | AND operator | `&&` |
| 2 | OR operator | `||` |
| 3 | NOT operator | `!` and double negation |
| 4 | Combined logical operators | `&&`, `||`, and `!` |
| 5 | Comparison and logical operators | Numeric comparisons with Boolean logic |
| 6 | Complex Boolean expressions | Comparisons, parentheses, and combined operators |

## Getting Started

1. Download or clone the project.
2. Keep `index.html`, `style.css`, and `script.js` in the same folder.
3. Open `index.html` in a modern web browser.
4. Choose a starting level and select **Start practice**.

No installation or additional software is needed.

## Built With

- HTML
- CSS (Flexbox)
- Vanilla JavaScript

The game uses separate source files, traditional JavaScript functions, and
standard DOM methods. It does not use external libraries, frameworks, or
`eval()`.

## Notes and Limitations

- The choices are `true`, `false`, `undefined`, and `null`. Generated
  expressions return Boolean values, so `undefined` and `null` act as
  distractors.
- Results and incorrect-answer history are kept for the current session only.
  They are cleared when a new session starts and are not stored permanently.
- JavaScript must be enabled in the browser.
