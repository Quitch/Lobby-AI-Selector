"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const core = require("../ui/mods/com.pa.quitch.lobby-ai-selector/new_game/ai_core.js");

// In the order the lobby holds them: the game's own list, then what mods add.
const personalities = {
  Idle: {},
  Easy: {},
  Normal: { personality_tags: ["Default"] },
  Random: {},
  qBronze: {
    ai_path: "/pa/ai_queller/q_bronze",
    personality_tags: ["queller"],
  },
  qUber: { ai_path: "/pa/ai_queller/q_uber", personality_tags: ["queller"] },
  qRandom: {},
  qUberRandom: {},
  aipTank: { personality_tags: ["Default", "PenchantAI"] },
  aipRandom: { personality_tags: ["PenchantAI"] },
  Harrow: { ai_path: "/pa/ai_harrow", personality_tags: ["Harrow"] },
};

describe("aiOf", () => {
  const cases = {
    Normal: "titans",
    Idle: "titans",
    Random: "random",
    qBronze: "queller",
    qRandom: "queller",
    qUberRandom: "queller",
    aipTank: "penchant",
    aipRandom: "penchant",
    Harrow: "harrow",
  };
  for (const [name, ai] of Object.entries(cases)) {
    it(`puts ${name} with ${ai}`, () => {
      assert.equal(core.aiOf(name, personalities), ai);
    });
  }

  it("gives nothing for a personality that is not in the list", () => {
    assert.equal(core.aiOf("qGold", personalities), undefined);
    assert.equal(core.aiOf(undefined, personalities), undefined);
    assert.equal(core.aiOf("toString", personalities), undefined);
  });

  it("names an AI it does not know after its folder", () => {
    const aiOf = (path) => core.aiOf("x", { x: { ai_path: path } });
    assert.equal(aiOf("/pa/ai_steel_rain/hard/"), "steel_rain");
    assert.equal(aiOf("/pa/rival"), "rival");
  });

  it("puts a personality that names the game's own folder with TITANS", () => {
    for (const path of ["/pa/ai", "/pa/ai/", ""]) {
      assert.equal(core.aiOf("x", { x: { ai_path: path } }), "titans");
    }
  });
});

describe("withUnknown", () => {
  const unknown = {
    name: "aipRush",
    display_name: "!LOC:AIP Rush",
    personality_tags: ["PenchantAI"],
  };

  it("adds a personality that is not in the list, after the others", () => {
    const all = core.withUnknown(personalities, unknown);
    assert.equal(core.aiOf("aipRush", all), "penchant");
    assert.deepEqual(core.personalitiesOf("penchant", all), [
      "aipTank",
      "aipRandom",
      "aipRush",
    ]);
    assert.equal(Object.hasOwn(personalities, "aipRush"), false);
  });

  it("gives an AI that no listed personality has", () => {
    const all = core.withUnknown({ Normal: {} }, unknown);
    assert.deepEqual(core.listAis(all), ["titans", "penchant"]);
  });

  it("leaves out a field of the wrong type", () => {
    for (const odd of [5, {}, null, { toString: 1 }, [{ toString: 1 }]]) {
      const all = core.withUnknown(personalities, {
        name: "odd",
        display_name: odd,
        personality_tags: odd,
        ai_path: odd,
      });
      assert.equal(all.odd.display_name, "odd");
      assert.equal(core.aiOf("odd", all), "titans");
      assert.equal(
        core.withUnknown(personalities, { ...unknown, name: odd }),
        personalities
      );
    }
  });

  it("keeps a name that is a list of texts", () => {
    const label = ["!LOC:Normal", "+"];
    const all = core.withUnknown({}, { ...unknown, display_name: label });
    assert.equal(all.aipRush.display_name, label);
  });

  it("lists an AI whose folder is named after an object's own property", () => {
    const all = core.withUnknown(personalities, {
      name: "odd",
      ai_path: "/pa/constructor/x",
    });
    assert.equal(core.listAis(all).includes("constructor"), true);
    assert.equal(core.aiName("constructor"), "Constructor");
  });

  it("keeps the list when there is nothing to add", () => {
    for (const none of [undefined, {}, { name: "Normal", ai_path: "/pa/x" }]) {
      assert.equal(core.withUnknown(personalities, none), personalities);
    }
  });
});

describe("aiName", () => {
  it("writes the name as players know it", () => {
    assert.deepEqual(
      ["titans", "queller", "penchant", "harrow", "random", "steel_rain"].map(
        core.aiName
      ),
      ["TITANS", "Queller", "Penchant", "Harrow", "Random", "Steel Rain"]
    );
  });
});

describe("listAis", () => {
  it("puts TITANS first, Random last, and the rest in order of name", () => {
    assert.deepEqual(core.listAis(personalities), [
      "titans",
      "harrow",
      "penchant",
      "queller",
      "random",
    ]);
  });

  it("leaves out an AI that has no personality", () => {
    assert.deepEqual(core.listAis({ qUber: personalities.qUber }), ["queller"]);
  });
});

describe("personalitiesOf", () => {
  it("lists one AI's personalities in the lobby's order", () => {
    const of = (ai) => core.personalitiesOf(ai, personalities);
    assert.deepEqual(of("titans"), ["Idle", "Easy", "Normal"]);
    assert.deepEqual(of("queller"), [
      "qBronze",
      "qUber",
      "qRandom",
      "qUberRandom",
    ]);
    assert.deepEqual(of("random"), ["Random"]);
    assert.deepEqual(of(undefined), []);
  });
});

describe("personalityFor", () => {
  const pick = (ai, lastUsed) =>
    core.personalityFor(ai, personalities, lastUsed);

  it("is the personality used last with the AI", () => {
    const lastUsed = { titans: "Easy", queller: "qUberRandom" };
    assert.equal(pick("titans", lastUsed), "Easy");
    assert.equal(pick("queller", lastUsed), "qUberRandom");
  });

  it("is Normal for TITANS and the first in the list for the others at first", () => {
    for (const lastUsed of [{}, null, undefined, "x"]) {
      assert.equal(pick("titans", lastUsed), "Normal");
      assert.equal(pick("queller", lastUsed), "qBronze");
      assert.equal(pick("random", lastUsed), "Random");
    }
  });

  it("passes over a personality that the AI no longer has", () => {
    assert.equal(pick("queller", { queller: "qGold" }), "qBronze");
    assert.equal(pick("queller", { queller: "Normal" }), "qBronze");
  });
});

describe("remember", () => {
  const remember = (lastUsed, name) =>
    core.remember(lastUsed, name, personalities);

  it("keeps one personality for each AI", () => {
    const first = remember({}, "qUber");
    const second = remember(first, "Easy");
    assert.deepEqual(second, { queller: "qUber", titans: "Easy" });
    assert.deepEqual(remember(second, "qRandom"), {
      queller: "qRandom",
      titans: "Easy",
    });
    assert.deepEqual(first, { queller: "qUber" });
  });

  it("ignores a personality that is not in the list", () => {
    const lastUsed = { titans: "Easy" };
    assert.equal(remember(lastUsed, "qGold"), lastUsed);
    assert.equal(remember(lastUsed, undefined), lastUsed);
  });

  it("starts again when what was stored is not a record", () => {
    assert.deepEqual(remember(null, "Easy"), { titans: "Easy" });
  });
});

describe("personalityLabel", () => {
  const cases = [
    ["queller", "Q-Uber Rush", "Uber Rush"],
    ["queller", "Anfibio Q", "Anfibio"],
    ["queller", "Q-oro", "Oro"],
    ["queller", "Взвод Q-Uber", "Взвод Q-Uber"],
    ["penchant", "AIP Fast Tech", "Fast Tech"],
    ["penchant", "AIP-Panzer", "Panzer"],
    ["penchant", "Anfibio AIP", "Anfibio"],
    ["titans", "Normal+", "Normal+"],
    ["harrow", "Harrow", "Harrow"],
    ["steel_rain", "Q-Uber", "Q-Uber"],
  ];
  for (const [ai, translated, label] of cases) {
    it(`shows ${ai}'s "${translated}" as "${label}"`, () => {
      assert.equal(core.personalityLabel(ai, translated), label);
    });
  }
});
