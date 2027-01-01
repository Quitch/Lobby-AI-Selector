// The stock lobby keeps the personality that the host used last, in
// model.previousAIPersonality, and gives it to the next AI. This adds the
// personality used last with each AI, and keeps both to what the host chose.
(function () {
  const core = window.lobbyAiSelectorCore;
  const previous = model.previousAIPersonality;
  const lastUsed = ko
    .observable({})
    .extend({ local: "lobby_ai_selector_last_used" });
  let hostChoice = true;

  const remember = (name) => {
    if (hostChoice) {
      lastUsed(core.remember(lastUsed(), name, model.aiPersonalities()));
    }
  };

  const personalityFor = (ai) =>
    core.personalityFor(ai, model.aiPersonalities(), lastUsed());

  const withoutRemembering = (run) => {
    const choice = previous();
    hostChoice = false;
    try {
      return run();
    } finally {
      previous(choice);
      hostChoice = true;
    }
  };

  previous.subscribe(remember);
  // Other mods may still have personalities to add.
  setTimeout(() => remember(previous()));

  // To start the game is to replace each random AI with the one it picks, which
  // the stock lobby then remembers in place of Random.
  const startGame = model.startGame;
  model.startGame = function (...args) {
    return withoutRemembering(() => startGame.apply(this, args));
  };

  // The stock lobby adds an AI with no personality when the last one came from
  // a mod that is now off.
  const addAI = model.addAI;
  model.addAI = function (...args) {
    return withoutRemembering(() => {
      if (!core.aiOf(previous(), model.aiPersonalities())) {
        previous(personalityFor(core.TITANS));
      }
      return addAI.apply(this, args);
    });
  };

  window.lobbyAiSelectorLastUsed = { personalityFor };
})();
