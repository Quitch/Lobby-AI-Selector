(function () {
  const TITANS = "titans";
  const RANDOM = "random";

  // The game and Queller AI give Queller's random picks no ai_path and no tag.
  const AI_OF_NAME = {
    Random: RANDOM,
    qRandom: "queller",
    qUberRandom: "queller",
  };
  // Penchant AI runs on the TITANS AI's files, so only its tag tells it apart.
  const AI_OF_TAG = { PenchantAI: "penchant" };
  const AI_NAMES = { [TITANS]: "TITANS" };
  const PREFIXES = {
    queller: /^Q[ -]|[ -]Q$/,
    penchant: /^AIP[ -]|[ -]AIP$/,
  };

  function aiOfPath(path) {
    const folder = String(path)
      .replace(/^\/pa\//, "")
      .split("/")[0];
    return folder === "ai" ? TITANS : folder.replace(/^ai_/, "");
  }

  function aiOf(name, personalities) {
    if (!Object.hasOwn(personalities, name)) {
      return undefined;
    }
    if (Object.hasOwn(AI_OF_NAME, name)) {
      return AI_OF_NAME[name];
    }
    const { ai_path: path, personality_tags: tags } = personalities[name];
    const tag = Object.keys(AI_OF_TAG).find((known) => tags?.includes(known));
    return tag ? AI_OF_TAG[tag] : aiOfPath(path || "/pa/ai");
  }

  const isText = (value) => typeof value === "string";
  const isTextList = (value) => Array.isArray(value) && value.every(isText);

  // Adds the personality of a slot's AI when only another player has it. The
  // server passes it on unchecked, so a field of the wrong type is left out.
  function withUnknown(personalities, unknown) {
    const {
      name,
      display_name: label,
      personality_tags: tags,
      ai_path: path,
    } = unknown ?? {};
    if (!name || !isText(name) || Object.hasOwn(personalities, name)) {
      return personalities;
    }
    return {
      ...personalities,
      [name]: {
        display_name: isText(label) || isTextList(label) ? label : name,
        personality_tags: isTextList(tags) ? tags : [],
        ai_path: isText(path) ? path : "",
      },
    };
  }

  function aiName(ai) {
    return Object.hasOwn(AI_NAMES, ai)
      ? AI_NAMES[ai]
      : ai
          .split(/[_-]+/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
  }

  function listAis(personalities) {
    const found = new Set(
      Object.keys(personalities).map((name) => aiOf(name, personalities))
    );
    const others = [...found]
      .filter((ai) => ai !== TITANS && ai !== RANDOM)
      .sort((a, b) => aiName(a).localeCompare(aiName(b)));
    return [TITANS, ...others, RANDOM].filter((ai) => found.has(ai));
  }

  function personalitiesOf(ai, personalities) {
    return Object.keys(personalities).filter(
      (name) => aiOf(name, personalities) === ai
    );
  }

  // lastUsed holds the name of the personality used last with each AI.
  function personalityFor(ai, personalities, lastUsed) {
    const names = personalitiesOf(ai, personalities);
    return (
      [lastUsed?.[ai], "Normal"].find((name) => names.includes(name)) ??
      names[0]
    );
  }

  function remember(lastUsed, name, personalities) {
    const ai = aiOf(name, personalities);
    return ai ? { ...lastUsed, [ai]: name } : lastUsed;
  }

  // Takes the translated name: each language puts the AI's tag before or after
  // it in its own way. A name with the tag elsewhere stays whole.
  function personalityLabel(ai, translated) {
    const label = Object.hasOwn(PREFIXES, ai)
      ? translated.replace(PREFIXES[ai], "")
      : translated;
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  const core = {
    TITANS,
    aiOf,
    withUnknown,
    aiName,
    listAis,
    personalitiesOf,
    personalityFor,
    remember,
    personalityLabel,
  };

  if (typeof module === "undefined") {
    window.lobbyAiSelectorCore = core;
  } else {
    module.exports = core;
  }
})();
