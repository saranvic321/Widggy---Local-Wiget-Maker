# widggy Fun Pack 2.0

Six interactive widgets starring Bloop, now redrawn as a full character (arms, feet, moods and poses). They follow your Windows light/dark theme. They need **widggy 0.5.1 or later** (0.8.0 recommended).

## Import

widggy → **My Widgets → Import** → choose `widggy-fun-pack.widggy.json`. That imports all six. You can also import any single file.
You'll see what each widget is allowed to do before anything is added.

## The widgets

| Widget | Best size | Uses | How to play |
|---|---|---|---|
| **Blink Battle** | Large | Camera | Press *Start staring*. Bloop does everything it can to make you blink. Beat its stare to win. Afterwards it makes you rest your eyes for 20 seconds. It challenges you again every 20 minutes. |
| **Clap to Complete** | Large | Microphone | Press *Start listening*. Clap twice to finish the top task, three times to undo. The sensitivity slider sets how loud a clap needs to be. Beeps, typing and talking are ignored. |
| **Bribe the Mascot** | Medium | — | Bloop sits on your clock. *I drank a glass* buys 45 minutes of clock. Press and hold Bloop for a sneaky 3-second peek (it notices). Double-click the clock to switch between 12 and 24 hours. |
| **Widget Takeover** | Medium | Your other widgets | About once a week Bloop escapes and tilts, nibbles, flips or slimes your other desktop widgets. Win Whack-a-Bloop or Copy Bloop to restore them. *Unleash it now* lets you test it. A takeover always ends by itself after 2 hours. |
| **Stretch Copycat** | Large | Camera | Five stretches, about 2 minutes. Copy Bloop's pose and hold it for 4 seconds while the bar is green. Stand far enough back that your shoulders and hands are in view. |
| **Focus Shield** | Medium | Camera + microphone | Eyes on screen, quiet room, sitting still: the shield charges to full in 5 minutes. Once it's full, widggy holds notifications from your other widgets. Look away, get loud or fidget for 5 seconds and it cracks. |

## Privacy

- Widgets never open the camera or microphone themselves. widggy opens them only after you press Start, shows a red dot on the widget while it does, and passes in small frames or sound levels. Nothing is recorded, saved or sent.
- Blink Battle, Stretch Copycat and Focus Shield's eye check use an on-device vision model (MediaPipe). The first run downloads it once, from cdn.jsdelivr.net and storage.googleapis.com, so it needs internet. After that it runs on your PC.
  Offline, Blink Battle offers **Honor mode** (press Space when you blink), and Focus Shield falls back to the quiet and still checks only.
- Focus Shield holds widggy notifications only. Turning on Windows' own Do Not Disturb is planned.

## If something's off

- "Access was blocked": Windows Settings → Privacy & security → Camera / Microphone → turn on *Let desktop apps access…*.
- Claps not detected: raise the sensitivity. Claps detected when you didn't clap: lower it.
- Stretch scores feel low: step back, improve the lighting, and keep both hands in view.
