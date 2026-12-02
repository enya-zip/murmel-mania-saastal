# Murmel Mania: 15 adventures

The existing generated cover, marmot and alpine landscape anchor the collection.
New boards use the same warm stone, pine green, snow blue and honey accents.
15 distinct mechanics, no locked game cards. Tour shuffles without repeats,
has 3 tour lives, and raises difficulty after games 5 and 10.
Every game has a pre-round instruction, visible goal, time limit, pause and result.
Progress is local to the device: 45 stars, best tour score and completed tours.
The original jumping game is retained as a bonus.

Touch: canvas capture with cancellation cleanup; the game view never scrolls.
Only the library and long overlays scroll internally. Buttons are at least 44px.
Audio: the existing 192-second composition continues across all games.

Validation:
- node app/scripts/check-logic.mjs
- node app/tests/logic.node.mjs
- node app/tests/expedition.node.mjs (45 winning paths across all difficulties)
- node app/tests/expedition.browser.cjs [base URL]
  Uses the sandbox-provided Playwright. Starts and pauses all 15 games,
  completes touch and drag wins, checks persistence, sound and small screens.
