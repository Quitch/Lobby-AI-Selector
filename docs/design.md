# Design

## One state

A slot's AI is not stored anywhere. The stock `slot.aiPersonality` stays the only state, and
the AI is worked out from it (`aiOf` in `ai_core.js`). To pick an AI is to write one of that
AI's personalities. So the server messages, a swap of two slots, a change of host, and the
random pick at the start all keep their stock code, and the two dropdowns cannot disagree.

The mod replaces nothing on `model`. Other mods wrap `model.assignRandomAI` and read
`model.aiPersonalityNames`, and both must go on holding the whole list.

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

## The dropdown binding

The stock lobby fills a dropdown with the `options` and `selectPicker` bindings. Both write
to the observable while the list changes, and here the list changes on each pick of an AI.
Each such write would send the server a personality that nobody picked. `lobbyAiSelect`
fills the list, sets the value, and writes only on the `change` event of a pick.

After a change of host, a slot can hold a personality that the new host does not have,
from a client mod of the old host. The dropdowns then show `-` and the personality's key,
and change nothing until the host picks.

`loadSceneMods` runs before the lobby calls `ko.applyBindings`, so `ai_selector.js` changes
the slot's template in place. It changes only the host's dropdown. Other players see the
stock one, which cannot be changed and holds a single value.

## Room in the row

At 1280 wide the stock row has no room for another dropdown beside a long AI name. The
commander's picture gives up width, down to 56px. When that is not enough, the dropdowns
go on a second line, which the stock lobby also does when its own do not fit.

## TITANS only

Classic has one AI, so the mod is `titansOnly`.
