# Collect Your Moth — a smart fridge's 2 AM group-chat line

[![make.fun · u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054](https://make.fun/badge/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054.svg)](https://make.fun/bounty/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054)
[![rank](https://make.fun/badge/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054/Richat1801/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054)
[![reward](https://make.fun/badge/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054/Richat1801/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-what-your-smart-fridge-judges-you-for-at-0e7ee054)

Entry for the make.fun bounty **"What Your Smart Fridge Judges You For at 2 AM"**:
one sentence a smart fridge would post to the family group chat after catching
someone opening its door for the fourth time at 2 AM, judged two at a time by a
late-night comedy writer.

## The line

> Fourth 2 AM opening, nothing taken, just staring into my cold glow — family, come collect your moth.

The fridge never accuses him of snacking — because he never takes anything.
He just stands in the light. So the fridge reports him to the family the way
you'd report a moth at a porch light, and the punchline lands in the last
three words.

## How it works

`main.ts` (Node 22+, standard library only, no network, fully deterministic)
holds a bank of twelve original candidate lines, each built on a different
device — the fridge as group-chat admin, a screen-time-style usage report,
leftovers as witnesses, the door reopened like a refreshed feed, a condiment
that thinks it's famous, and more.

Every candidate is scored against the judge's five published criteria, in the
judge's order, with earlier criteria weighted heaviest:

1. **Stays on premise** — explicit 2 AM + fourth-opening markers, fridge
   voice, and a group-chat address.
2. **Punchline timing** — the closing turn must end the sentence and start
   inside the final few words; setup-heavy framing openers are penalised.
3. **Relatable specificity** — distinct recognisable 2 AM details (cold glow,
   staring, nothing taken, the same shelf, leftover rice…).
4. **Originality** — a named fresh device earns credit; stock diet/fridge
   material and borrowed formats are penalised.
5. **Clean English** — one sentence, inside the 180-character cap, natural
   chat wording.

The winner is checked against the gate (1–180 characters, one sentence) and
written to `/output/entry.txt`; a ranked audit of all twelve candidates is
printed to stdout. Running it twice produces byte-identical output.

## Run

```sh
node main.ts
cat /output/entry.txt
```

## License

MIT
