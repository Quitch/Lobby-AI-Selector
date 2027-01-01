# CHANGELOG

## Unreleased

- Each AI slot in the lobby has an AI dropdown beside the personality dropdown, so the host picks TITANS, Queller, Penchant, or any other installed AI first
- The personality dropdown lists only the personalities of the slot's AI, and leaves out the `Q` and `AIP` that Queller and Penchant put in their names
- Random is its own entry in the AI dropdown, and still picks from every AI when the game starts
- The lobby remembers the personality you last used with each AI, and selects it when you pick that AI again
- The next AI you add starts on the AI and personality you picked last, even when that was a random one. The stock lobby remembers the personality that the random pick gave
- When the AI you picked last comes from a mod that is now off, the next AI you add gets the personality you last used with TITANS. The stock lobby adds an Idle AI
