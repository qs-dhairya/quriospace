# Study Desk browser verification

## Core journeys

- Open `/projects/study-desk/` and confirm the overview renders without page errors.
- Add a schoolwork task, view it in My Work, mark it complete and reload the page.
- Confirm task data persists in localStorage under `curiospace:study-desk:v1`.
- Add a flashcard, flip it, start a mini quiz and reload to confirm persistence.
- Generate a study plan for a subject and topic.
- Start, pause and reset the focus timer.
- Open each built-in mind game, submit an answer and move to the next puzzle.
- Change the nickname, welcome message and accent theme; reload and confirm settings persist.
- Check that no AI helper controls or Turnstile integration are present and that the app makes no external network requests.
- Check desktop and narrow mobile layouts for horizontal overflow.

## Data

Use invented sample tasks, topics and flashcards only. The app uses browser-local storage; do not enter private school or identity information during Preview testing.

## Reporting

Record the Preview URL and tested commit. Separate automated checks from interactive browser observations. Do not claim browser verification unless the UI was actually exercised.
