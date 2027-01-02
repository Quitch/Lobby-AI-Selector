# Design

## One state

A slot's AI is not stored anywhere. The stock `slot.aiPersonality` stays the only state, and
the AI is worked out from it (`aiOf` in `ai_core.js`). To pick an AI is to write one of that
AI's personalities. So the server messages, a swap of two slots, a change of host, and the
random pick at the start all keep their stock code, and the two dropdowns cannot disagree.

The mod leaves `model.assignRandomAI` and `model.aiPersonalityNames` alone. Other mods wrap the
first and read the second, and both must go on covering every AI. The mod wraps only
`model.startGame` and `model.addAI`, for the reasons under "What is remembered".

## Which AI a personality belongs to

No personality declares its AI, and the game's own Queller list is not ours to change, so
`aiOf` infers it. The first match wins:

| Evidence                               | AI                     |
| -------------------------------------- | ---------------------- |
| The name is `Random`                   | Random                 |
| The name is `qRandom` or `qUberRandom` | Queller                |
| `personality_tags` holds `PenchantAI`  | Penchant               |
| `ai_path` is missing, or is `/pa/ai`   | TITANS                 |
| `ai_path` is `/pa/ai_<name>/…`         | `<name>`, made a title |

- The random entries of the game and of Queller AI carry neither a path nor a tag.
- Penchant runs on the TITANS AI's files, so it has no path of its own.
- An AI mod that we have never seen gets its own entry from its folder name.

`Random` is the lobby's pick across every AI, so it is an AI of its own with one
personality. Queller's and Penchant's random picks stay in their AI's list.

## Names without the prefix

Queller and Penchant put `Q` and `AIP` in each name to set them apart in the single stock
list, which the AI dropdown makes redundant. The prefix comes off the translated text, not
the key, because a translation exists only for the whole name. Each language places it in
its own way: `AIP-Panzer` in German, `Anfibio AIP` in Spanish. A name that holds it
anywhere else, such as the Russian `Взвод Q-Uber`, stays whole.

## What is remembered

The stock `model.previousAIPersonality` already holds the last personality that the host
used, in `localStorage`, and `model.addAI` gives it to the next AI. The AI follows from the
personality, so it needs no record of its own. `last_used.js` adds two things.

**The last personality of each AI.** It subscribes to `previousAIPersonality`, so it records
each choice of the host, whichever code made it, in `lobby_ai_selector_last_used`. A pick of
an AI selects that personality. An AI with no record gives `Normal` for TITANS, and the
first in the list for the others.

**Two guards.** The stock lobby writes to `previousAIPersonality` or reads it where the host
chose nothing:

- `startGame` replaces each random personality with the one it picks, and so remembers that
  one in place of the random entry. The guard is on `startGame`, not on `assignRandomAI`,
  because Penchant and Harrow wrap `assignRandomAI` and can write outside our wrapper.
- `addAI` sends no personality at all when the last one came from a mod that is now off,
  and the slot then shows Idle. The guard gives the AI the last TITANS personality.

Both put `previousAIPersonality` back afterwards, so the host's choice is still there when
the mod is on again.

After build 124763 the stock lobby no longer makes either write itself: it keeps the random
entry, and adds `Normal` where the last personality is gone. The guards stay, because
Penchant still writes to the slot as the game starts, and because the last TITANS
personality is closer to what the host chose than `Normal` is.

## The dropdown binding

The stock lobby fills a dropdown with the `options` and `selectPicker` bindings. Both write
to the observable while the list changes, and here the list changes on each pick of an AI.
Each such write would send the server a personality that nobody picked. `lobbyAiSelect`
fills the list, sets the value, and writes only on the `change` event of a pick.

A slot can hold a personality that this player does not have, such as one from a client mod
of an earlier host. After build 124763 the slot keeps the whole personality in
`unknownAIPersonality`, so the dropdowns show its AI and its name. Up to 124763 the slot has
at most its key, so the dropdowns show `-` for the AI, and the key or `-` for the
personality. Nothing changes until the host picks.

`loadSceneMods` runs before the lobby calls `ko.applyBindings`, so `ai_selector.js` changes
the slot's template in place. Up to build 124763 the other players have a dropdown of their
own, with the class `disabled`. It cannot be changed and holds a single value, and the mod
leaves it alone. Later builds have one dropdown for everyone, so the other players see the
mod's dropdowns too. `lobbyAiSelect` disables them for a player who is not the host. A
separate `enable` binding would not do, because the picker shows the change only after a
refresh.

## Room in the row

At 1280 wide the stock row has no room for another dropdown beside a long AI name. The
commander's picture gives up width, down to 56px. When that is not enough, the dropdowns
go on a second line, which the stock lobby also does when its own do not fit.

## TITANS only

Classic has one AI, so the mod is `titansOnly`.
