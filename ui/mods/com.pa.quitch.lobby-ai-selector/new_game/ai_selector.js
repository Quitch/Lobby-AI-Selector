(function () {
  const core = window.lobbyAiSelectorCore;
  const lastUsed = window.lobbyAiSelectorLastUsed;

  // Builds up to 124763 have no slot.unknownAIPersonality.
  const personalitiesFor = (slot) =>
    core.withUnknown(model.aiPersonalities(), slot.unknownAIPersonality?.());

  const aiOf = (slot) =>
    core.aiOf(slot.aiPersonality(), personalitiesFor(slot));

  const aiPicker = (slot) => ({
    choices: () =>
      core.listAis(personalitiesFor(slot)).map((ai) => ({
        value: ai,
        text: loc("!LOC:" + core.aiName(ai)),
      })),
    value: () => aiOf(slot),
    pick: (ai) => slot.aiPersonality(lastUsed.personalityFor(ai)),
  });

  const personalityPicker = (slot) => ({
    choices: () => {
      const ai = aiOf(slot);
      const personalities = personalitiesFor(slot);
      return core.personalitiesOf(ai, personalities).map((name) => ({
        value: name,
        text: core.personalityLabel(
          ai,
          loc(personalities[name].display_name) || name
        ),
      }));
    },
    value: () => slot.aiPersonality(),
    pick: (name) => slot.aiPersonality(name),
  });

  // The stock options and selectPicker bindings write to the observable while
  // they fill the list, which would send the server a personality that nobody
  // picked each time the list changes. This one writes only on a pick.
  ko.bindingHandlers.lobbyAiSelect = {
    init: (element, valueAccessor) => {
      $(element)
        .addClass("selectpicker")
        .selectpicker()
        .on("change", () => valueAccessor().pick(element.value));
    },
    update: (element, valueAccessor) => {
      const { choices, value } = valueAccessor();
      const offered = choices();
      const current = value();
      const known = offered.some((choice) => choice.value === current);
      // A host can take over a slot whose AI comes from a mod that they lack.
      // With nothing selected, the picker would show its first entry instead.
      if (!known) {
        offered.unshift({ value: "", text: current ?? "-" });
      }
      element.replaceChildren(
        ...offered.map((choice) => new Option(choice.text, choice.value))
      );
      element.value = known ? current : "";
      element.disabled = !model.canChangeSettings();
      $(element).selectpicker("refresh");
    },
  };

  const personality = $(".form-control-personality:not(.disabled)").has(
    "select[data-bind*='slot.aiPersonality']"
  );
  if (!personality.length) {
    console.warn(
      "Lobby AI Selector: the lobby has no personality dropdown to change"
    );
  }

  personality.each((index, element) => {
    const ai = $(element).clone().addClass("lobby-ai-selector-ai");
    $(element)
      .find("select")
      .attr(
        "data-bind",
        "lobbyAiSelect: lobbyAiSelector.personalityPicker(slot)"
      );
    ai.find("select")
      .attr("data-bind", "lobbyAiSelect: lobbyAiSelector.aiPicker(slot)")
      .attr("data-width", "100%");
    // Both float right, so the later one sits to the left.
    ai.insertAfter(element);
  });

  window.lobbyAiSelector = { aiPicker, personalityPicker };
})();
