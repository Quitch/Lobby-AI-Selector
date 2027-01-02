# CHANGELOG

## v1.0.1 - 2027-01-02

- Works with the lobby changes in the PA build after 124763
- In that build, other players who have the mod see the AI dropdown too, and only the host can change it

## v1.0.0 - 2027-01-01

- Initial release: each AI slot in the lobby has an AI dropdown, and the personality dropdown lists only that AI's personalities
- Queller and Penchant personalities show without the `Q` and `AIP` in their names
- Random is its own entry in the AI dropdown, and still picks from every AI when the game starts
- Each AI remembers the personality you last used with it
- The next AI you add starts on the AI and personality you picked last, even when that was a random one
- If the AI you picked last comes from a mod that is now off, the next AI you add is a TITANS one, not an Idle one
