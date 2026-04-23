(function () {
  const DAMAGE_VALUES = {
    none: 0,
    low: 8,
    medium: 13,
    high: 19
  };

  const PRIORITY_RANK = {
    fast: 0,
    normal: 1,
    slow: 2
  };

  const STATUS_TEXT = {
    Burn: "End phase: take 4 damage.",
    Bleed: "End phase: take 3 damage.",
    Shock: "Speed reduced by 3 while active."
  };

  const TAG_TEXT = {
    Guarded: "Reduce the next hit by 6, then remove.",
    Exposed: "Take +5 damage while active.",
    Marked: "Some attacks consume this for bonus damage.",
    Predictable: "Punishers gain bonus damage while this is active."
  };

  const BLOCK_MOVE = {
    id: "block",
    name: "Block",
    type: "block",
    cost: 0,
    priority: "fast",
    damage: "none",
    state_transition: null,
    notes: "Brace for impact and gain Guarded.",
    conditions: [],
    tags_apply: [{ target: "self", name: "Guarded", duration: 1 }],
    effects: [
      { type: "tag", target: "self", name: "Guarded", duration: 1 }
    ]
  };

  const MONSTER_LIBRARY = [
    {
      id: "ember-sigil",
      name: "Ember Sigil",
      hp: 84,
      speed: 9,
      theme: "Pressure through burn, tagging, and punish turns.",
      utility: {
        id: "stoke-embers",
        name: "Stoke Embers",
        type: "utility",
        cost: 1,
        priority: "normal",
        damage: "none",
        state_transition: "Flame Stance",
        notes: "Gain 2 energy and cleanse one status.",
        conditions: [],
        tags_apply: [],
        effects: [
          { type: "energy", target: "self", amount: 2 },
          { type: "cleanse-status", target: "self", count: 1 }
        ]
      },
      states: [
        {
          name: "Flame Stance",
          moves: [
            {
              id: "scorch-jab",
              name: "Scorch Jab",
              type: "attack",
              cost: 2,
              priority: "normal",
              damage: "medium",
              state_transition: "Ash Guard",
              notes: "Direct damage that leaves Burn behind.",
              conditions: [],
              tags_apply: [],
              effects: [
                { type: "status", target: "opponent", name: "Burn", duration: 2 }
              ]
            },
            {
              id: "flash-brand",
              name: "Flash Brand",
              type: "attack",
              cost: 1,
              priority: "fast",
              damage: "low",
              state_transition: "Ash Guard",
              notes: "Bonus damage if it lands first. Applies Marked.",
              conditions: ["bonus if hit first"],
              tags_apply: [{ target: "opponent", name: "Marked", duration: 2 }],
              effects: [
                { type: "tag", target: "opponent", name: "Marked", duration: 2 }
              ],
              bonusRules: [
                { type: "actsFirst", amount: 4, label: "hit first" }
              ]
            }
          ]
        },
        {
          name: "Ash Guard",
          moves: [
            {
              id: "cinder-counter",
              name: "Cinder Counter",
              type: "attack",
              cost: 2,
              priority: "fast",
              damage: "medium",
              state_transition: "Flame Stance",
              notes: "Best when moving second. Grants Guarded after resolving.",
              conditions: ["bonus if hit second"],
              tags_apply: [{ target: "self", name: "Guarded", duration: 1 }],
              effects: [
                { type: "tag", target: "self", name: "Guarded", duration: 1 }
              ],
              bonusRules: [
                { type: "actsSecond", amount: 5, label: "hit second" }
              ]
            },
            {
              id: "smoke-lure",
              name: "Smoke Lure",
              type: "utility",
              cost: 1,
              priority: "slow",
              damage: "none",
              state_transition: "Flame Stance",
              notes: "Expose the opponent and bank 1 energy.",
              conditions: [],
              tags_apply: [{ target: "opponent", name: "Exposed", duration: 2 }],
              effects: [
                { type: "tag", target: "opponent", name: "Exposed", duration: 2 },
                { type: "energy", target: "self", amount: 1 }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "mire-shell",
      name: "Mire Shell",
      hp: 96,
      speed: 6,
      theme: "Slow control shell that drains energy and punishes defense.",
      utility: {
        id: "reclaim-water",
        name: "Reclaim Water",
        type: "utility",
        cost: 1,
        priority: "normal",
        damage: "none",
        state_transition: "Bulwark",
        notes: "Gain 2 energy and clear one tag from self.",
        conditions: [],
        tags_apply: [],
        effects: [
          { type: "energy", target: "self", amount: 2 },
          { type: "cleanse-tag", target: "self", count: 1 }
        ]
      },
      states: [
        {
          name: "Bulwark",
          moves: [
            {
              id: "shell-slam",
              name: "Shell Slam",
              type: "attack",
              cost: 3,
              priority: "slow",
              damage: "high",
              state_transition: "Undertow",
              notes: "Big hit that also sets up Guarded.",
              conditions: [],
              tags_apply: [{ target: "self", name: "Guarded", duration: 1 }],
              effects: [
                { type: "tag", target: "self", name: "Guarded", duration: 1 }
              ]
            },
            {
              id: "bait-hook",
              name: "Bait Hook",
              type: "attack",
              cost: 1,
              priority: "normal",
              damage: "low",
              state_transition: "Undertow",
              notes: "Punishes blocks and applies Marked.",
              conditions: ["bonus if opponent blocked"],
              tags_apply: [{ target: "opponent", name: "Marked", duration: 2 }],
              effects: [
                { type: "tag", target: "opponent", name: "Marked", duration: 2 }
              ],
              bonusRules: [
                { type: "opponentBlocked", amount: 6, label: "punish block" }
              ]
            }
          ]
        },
        {
          name: "Undertow",
          moves: [
            {
              id: "riptide-pull",
              name: "Riptide Pull",
              type: "attack",
              cost: 2,
              priority: "normal",
              damage: "medium",
              state_transition: "Bulwark",
              notes: "Consumes Marked for extra damage and drains 1 energy.",
              conditions: ["bonus if target is Marked"],
              tags_apply: [],
              tags_consume: ["Marked"],
              effects: [
                { type: "energy", target: "opponent", amount: -1 }
              ],
              bonusRules: [
                {
                  type: "targetHasTag",
                  tag: "Marked",
                  amount: 6,
                  consume: true,
                  label: "consume Marked"
                }
              ]
            },
            {
              id: "silt-veil",
              name: "Silt Veil",
              type: "utility",
              cost: 1,
              priority: "fast",
              damage: "none",
              state_transition: "Bulwark",
              notes: "Counter-utility move that applies Exposed if the foe uses utility.",
              conditions: ["bonus effect if opponent used utility"],
              tags_apply: [{ target: "self", name: "Guarded", duration: 1 }],
              effects: [
                { type: "tag", target: "self", name: "Guarded", duration: 1 }
              ],
              bonusRules: [
                {
                  type: "opponentUsedUtility",
                  effect: { type: "tag", target: "opponent", name: "Exposed", duration: 2 },
                  label: "catch utility"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "volt-hound",
      name: "Volt Hound",
      hp: 78,
      speed: 11,
      theme: "Fast opener that shocks timing and cashes out on reads.",
      utility: {
        id: "capacitor-bark",
        name: "Capacitor Bark",
        type: "utility",
        cost: 1,
        priority: "fast",
        damage: "none",
        state_transition: "Charge",
        notes: "Gain 2 energy and Guarded.",
        conditions: [],
        tags_apply: [{ target: "self", name: "Guarded", duration: 1 }],
        effects: [
          { type: "energy", target: "self", amount: 2 },
          { type: "tag", target: "self", name: "Guarded", duration: 1 }
        ]
      },
      states: [
        {
          name: "Charge",
          moves: [
            {
              id: "arc-rush",
              name: "Arc Rush",
              type: "attack",
              cost: 2,
              priority: "fast",
              damage: "medium",
              state_transition: "Overload",
              notes: "Fast hit that spikes harder when it lands first.",
              conditions: ["bonus if hit first"],
              tags_apply: [],
              effects: [],
              bonusRules: [
                { type: "actsFirst", amount: 5, label: "beat them to it" }
              ]
            },
            {
              id: "static-snap",
              name: "Static Snap",
              type: "attack",
              cost: 1,
              priority: "normal",
              damage: "low",
              state_transition: "Overload",
              notes: "Applies Shock. Gains bonus damage into utility.",
              conditions: ["bonus if opponent used utility"],
              tags_apply: [],
              effects: [
                { type: "status", target: "opponent", name: "Shock", duration: 2 }
              ],
              bonusRules: [
                { type: "opponentUsedUtility", amount: 5, label: "catch utility" }
              ]
            }
          ]
        },
        {
          name: "Overload",
          moves: [
            {
              id: "feedback-lash",
              name: "Feedback Lash",
              type: "attack",
              cost: 3,
              priority: "slow",
              damage: "high",
              state_transition: "Charge",
              notes: "Huge hit that leaves Volt Hound Predictable.",
              conditions: [],
              tags_apply: [{ target: "self", name: "Predictable", duration: 2 }],
              effects: [
                { type: "tag", target: "self", name: "Predictable", duration: 2 }
              ]
            },
            {
              id: "ground-read",
              name: "Ground Read",
              type: "attack",
              cost: 1,
              priority: "fast",
              damage: "low",
              state_transition: "Charge",
              notes: "Punishes blocks and Predictable targets.",
              conditions: ["bonus if opponent blocked", "bonus if target is Predictable"],
              tags_apply: [],
              effects: [],
              bonusRules: [
                { type: "opponentBlocked", amount: 5, label: "punish block" },
                {
                  type: "targetHasTag",
                  tag: "Predictable",
                  amount: 6,
                  consume: true,
                  label: "punish Predictable"
                }
              ]
            }
          ]
        }
      ]
    }
  ];

  function buildMonsterMap(monsters) {
    return monsters.reduce((acc, monster) => {
      acc[monster.id] = monster;
      return acc;
    }, {});
  }

  const MONSTER_MAP = buildMonsterMap(MONSTER_LIBRARY);

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function getMonster(monsterId) {
    return MONSTER_MAP[monsterId];
  }

  function getStateDefinition(monster, stateName) {
    return monster.states.find((state) => state.name === stateName);
  }

  function getAvailableMoves(fighter) {
    const monster = getMonster(fighter.monsterId);
    const state = getStateDefinition(monster, fighter.state);
    return [...state.moves, monster.utility, BLOCK_MOVE];
  }

  function findMoveById(fighter, moveId) {
    return getAvailableMoves(fighter).find((move) => move.id === moveId) || BLOCK_MOVE;
  }

  function getDefaultSelectionId(fighter) {
    const affordableMove = getAvailableMoves(fighter).find((move) => move.id !== "block" && move.cost <= fighter.energy);
    return affordableMove ? affordableMove.id : BLOCK_MOVE.id;
  }

  function createFighter(monsterId, side) {
    const monster = getMonster(monsterId);
    return {
      side: side,
      monsterId: monster.id,
      name: monster.name,
      maxHp: monster.hp,
      hp: monster.hp,
      baseSpeed: monster.speed,
      energy: 5,
      state: monster.states[0].name,
      lastAction: "None",
      lastActionId: null,
      tags: [],
      statuses: [],
      pendingSelectionId: getDefaultSelectionId({
        monsterId: monster.id,
        state: monster.states[0].name,
        energy: 5
      })
    };
  }

  function createBattle(leftMonsterId, rightMonsterId) {
    return {
      turn: 1,
      complete: false,
      winner: null,
      left: createFighter(leftMonsterId, "left"),
      right: createFighter(rightMonsterId, "right"),
      notes: [
        "Pick a move for both sides. Resolution order is priority first, then current speed."
      ],
      log: [
        {
          title: "Battle ready",
          body:
            getMonster(leftMonsterId).name +
            " faces " +
            getMonster(rightMonsterId).name +
            "."
        }
      ]
    };
  }

  function getFighter(battle, side) {
    return side === "left" ? battle.left : battle.right;
  }

  function getOpponentSide(side) {
    return side === "left" ? "right" : "left";
  }

  function effectiveSpeed(fighter) {
    const shocked = fighter.statuses.some((status) => status.name === "Shock");
    return fighter.baseSpeed - (shocked ? 3 : 0);
  }

  function hasTag(fighter, tagName) {
    return fighter.tags.some((tag) => tag.name === tagName);
  }

  function removeTag(fighter, tagName) {
    const index = fighter.tags.findIndex((tag) => tag.name === tagName);
    if (index >= 0) {
      fighter.tags.splice(index, 1);
      return true;
    }
    return false;
  }

  function addTag(fighter, tagName, duration) {
    const existing = fighter.tags.find((tag) => tag.name === tagName);
    if (existing) {
      existing.duration = Math.max(existing.duration, duration);
      return;
    }

    fighter.tags.push({
      name: tagName,
      duration: duration
    });
  }

  function addStatus(fighter, statusName, duration) {
    const existing = fighter.statuses.find((status) => status.name === statusName);
    if (existing) {
      existing.duration = Math.max(existing.duration, duration);
      return;
    }

    fighter.statuses.push({
      name: statusName,
      duration: duration
    });
  }

  function cleanseItems(collection, count) {
    if (!count) {
      return [];
    }

    return collection.splice(0, count).map((item) => item.name);
  }

  function normalizeAction(fighter, moveId) {
    const chosenMove = findMoveById(fighter, moveId);
    if (fighter.energy <= 0) {
      return {
        move: BLOCK_MOVE,
        forced: true,
        reason: "0 energy forces Block."
      };
    }

    if (chosenMove.cost > fighter.energy) {
      return {
        move: BLOCK_MOVE,
        forced: true,
        reason: "Insufficient energy forces Block."
      };
    }

    return {
      move: chosenMove,
      forced: false,
      reason: null
    };
  }

  function compareActions(a, b) {
    const priorityDiff = PRIORITY_RANK[a.move.priority] - PRIORITY_RANK[b.move.priority];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }

    const speedDiff = b.speed - a.speed;
    if (speedDiff !== 0) {
      return speedDiff;
    }

    return a.side.localeCompare(b.side);
  }

  function createActionPreview(battle, side) {
    const fighter = getFighter(battle, side);
    const normalized = normalizeAction(fighter, fighter.pendingSelectionId);
    return {
      side: side,
      fighter: fighter,
      move: normalized.move,
      forced: normalized.forced,
      reason: normalized.reason,
      speed: effectiveSpeed(fighter)
    };
  }

  function getPredictedOrder(battle) {
    return [createActionPreview(battle, "left"), createActionPreview(battle, "right")].sort(compareActions);
  }

  function describeEffect(effect) {
    if (effect.type === "tag") {
      return "Apply " + effect.name + " (" + effect.duration + ")";
    }
    if (effect.type === "status") {
      return "Apply " + effect.name + " (" + effect.duration + ")";
    }
    if (effect.type === "energy") {
      if (effect.amount >= 0) {
        return "Gain " + effect.amount + " energy";
      }
      return "Drain " + Math.abs(effect.amount) + " energy";
    }
    if (effect.type === "cleanse-status") {
      return "Cleanse " + effect.count + " status";
    }
    if (effect.type === "cleanse-tag") {
      return "Cleanse " + effect.count + " tag";
    }
    return effect.type;
  }

  function describeMove(move) {
    const snippets = [];
    snippets.push(move.priority);
    if (move.damage !== "none") {
      snippets.push(move.damage + " dmg");
    }
    if (move.state_transition) {
      snippets.push("-> " + move.state_transition);
    }
    const extraEffects = (move.effects || []).map(describeEffect);
    return snippets.concat(extraEffects).join(" | ");
  }

  function applyDamage(target, amount) {
    let total = amount;
    const notes = [];

    if (hasTag(target, "Exposed")) {
      total += 5;
      notes.push(target.name + " is Exposed (+5).");
    }

    if (hasTag(target, "Guarded")) {
      total = Math.max(0, total - 6);
      removeTag(target, "Guarded");
      notes.push(target.name + " consumed Guarded (-6).");
    }

    target.hp = clamp(target.hp - total, 0, target.maxHp);

    return {
      finalDamage: total,
      notes: notes
    };
  }

  function applyEffect(battle, source, target, effect, actionNotes) {
    const receiver = effect.target === "self" ? source : target;

    if (effect.type === "tag") {
      addTag(receiver, effect.name, effect.duration);
      actionNotes.push(receiver.name + " gains " + effect.name + " (" + effect.duration + ").");
      return;
    }

    if (effect.type === "status") {
      addStatus(receiver, effect.name, effect.duration);
      actionNotes.push(receiver.name + " gains " + effect.name + " (" + effect.duration + ").");
      return;
    }

    if (effect.type === "energy") {
      receiver.energy = clamp(receiver.energy + effect.amount, 0, 5);
      if (effect.amount >= 0) {
        actionNotes.push(receiver.name + " gains " + effect.amount + " energy.");
      } else {
        actionNotes.push(receiver.name + " loses " + Math.abs(effect.amount) + " energy.");
      }
      return;
    }

    if (effect.type === "cleanse-status") {
      const removedStatuses = cleanseItems(receiver.statuses, effect.count);
      if (removedStatuses.length) {
        actionNotes.push(receiver.name + " cleansed " + removedStatuses.join(", ") + ".");
      } else {
        actionNotes.push(receiver.name + " had no status to cleanse.");
      }
      return;
    }

    if (effect.type === "cleanse-tag") {
      const removedTags = cleanseItems(receiver.tags, effect.count);
      if (removedTags.length) {
        actionNotes.push(receiver.name + " removed " + removedTags.join(", ") + ".");
      } else {
        actionNotes.push(receiver.name + " had no tag to remove.");
      }
    }
  }

  function evaluateBonusRules(action, otherAction, orderIndex, actionNotes) {
    let bonusDamage = 0;
    const bonusEffects = [];
    const target = action.target;

    (action.move.bonusRules || []).forEach((rule) => {
      let triggered = false;

      if (rule.type === "actsFirst") {
        triggered = orderIndex === 0;
      } else if (rule.type === "actsSecond") {
        triggered = orderIndex === 1;
      } else if (rule.type === "opponentBlocked") {
        triggered = otherAction.move.type === "block";
      } else if (rule.type === "opponentUsedUtility") {
        triggered = otherAction.move.type === "utility";
      } else if (rule.type === "targetHasTag") {
        triggered = hasTag(target, rule.tag);
      }

      if (!triggered) {
        return;
      }

      if (rule.amount) {
        bonusDamage += rule.amount;
      }

      if (rule.effect) {
        bonusEffects.push(rule.effect);
      }

      if (rule.consume && rule.tag) {
        removeTag(target, rule.tag);
      }

      if (rule.label) {
        actionNotes.push(action.actor.name + " triggers " + rule.label + ".");
      }
    });

    return {
      bonusDamage: bonusDamage,
      bonusEffects: bonusEffects
    };
  }

  function runAction(battle, action, otherAction, orderIndex) {
    const actor = action.actor;
    const target = action.target;
    const move = action.move;
    const actionNotes = [];

    if (actor.hp <= 0) {
      return {
        title: actor.name + " could not act",
        body: actor.name + " was already defeated before " + move.name + "."
      };
    }

    actor.energy = clamp(actor.energy - move.cost, 0, 5);
    actor.lastAction = move.name + (action.forced ? " (forced)" : "");
    actor.lastActionId = move.id;

    const evaluated = evaluateBonusRules(action, otherAction, orderIndex, actionNotes);
    let body = actor.name + " used " + move.name + ".";

    if (move.damage !== "none") {
      const baseDamage = DAMAGE_VALUES[move.damage];
      const damageResult = applyDamage(target, baseDamage + evaluated.bonusDamage);
      actionNotes.push.apply(actionNotes, damageResult.notes);
      actionNotes.push(target.name + " takes " + damageResult.finalDamage + " damage.");
    } else {
      actionNotes.push("No direct damage.");
    }

    (move.effects || []).forEach((effect) => {
      applyEffect(battle, actor, target, effect, actionNotes);
    });

    evaluated.bonusEffects.forEach((effect) => {
      applyEffect(battle, actor, target, effect, actionNotes);
    });

    if (move.state_transition) {
      actor.state = move.state_transition;
      actionNotes.push(actor.name + " shifts to " + actor.state + ".");
    }

    if (action.reason) {
      actionNotes.unshift(action.reason);
    }

    body += " " + actionNotes.join(" ");

    return {
      title: actor.name + " acts",
      body: body
    };
  }

  function tickStatuses(battle) {
    const notes = [];

    ["left", "right"].forEach((side) => {
      const fighter = getFighter(battle, side);
      const nextStatuses = [];

      fighter.statuses.forEach((status) => {
        if (status.name === "Burn") {
          fighter.hp = clamp(fighter.hp - 4, 0, fighter.maxHp);
          notes.push(fighter.name + " takes 4 Burn damage.");
        } else if (status.name === "Bleed") {
          fighter.hp = clamp(fighter.hp - 3, 0, fighter.maxHp);
          notes.push(fighter.name + " takes 3 Bleed damage.");
        }

        status.duration -= 1;
        if (status.duration > 0) {
          nextStatuses.push(status);
        } else {
          notes.push(fighter.name + "'s " + status.name + " expired.");
        }
      });

      fighter.statuses = nextStatuses;
    });

    return notes;
  }

  function decayTags(battle) {
    const notes = [];

    ["left", "right"].forEach((side) => {
      const fighter = getFighter(battle, side);
      const nextTags = [];

      fighter.tags.forEach((tag) => {
        tag.duration -= 1;
        if (tag.duration > 0) {
          nextTags.push(tag);
        } else {
          notes.push(fighter.name + "'s " + tag.name + " faded.");
        }
      });

      fighter.tags = nextTags;
    });

    return notes;
  }

  function refreshDefaultSelections(battle) {
    ["left", "right"].forEach((side) => {
      const fighter = getFighter(battle, side);
      const availableMoves = getAvailableMoves(fighter);
      const stillAvailable = availableMoves.some((move) => move.id === fighter.pendingSelectionId);
      const currentMove = findMoveById(fighter, fighter.pendingSelectionId);
      const stillAffordable = currentMove.id === "block" || currentMove.cost <= fighter.energy;
      if (!stillAvailable || !stillAffordable) {
        fighter.pendingSelectionId = getDefaultSelectionId(fighter);
      }
    });
  }

  function finalizeBattleState(battle) {
    if (battle.complete) {
      return null;
    }

    const leftDown = battle.left.hp <= 0;
    const rightDown = battle.right.hp <= 0;

    if (!leftDown && !rightDown) {
      return null;
    }

    battle.complete = true;

    if (leftDown && rightDown) {
      battle.winner = "Draw";
      return "The fight ends in a draw.";
    }

    battle.winner = leftDown ? battle.right.name : battle.left.name;
    return battle.winner + " wins on turn " + battle.turn + ".";
  }

  function resolveTurn(battle) {
    if (battle.complete) {
      return battle;
    }

    const order = getPredictedOrder(battle).map((preview) => ({
      side: preview.side,
      actor: getFighter(battle, preview.side),
      target: getFighter(battle, getOpponentSide(preview.side)),
      move: preview.move,
      forced: preview.forced,
      reason: preview.reason
    }));

    const turnNotes = [
      "Resolution order: " +
        order
          .map((action) => action.actor.name + " -> " + action.move.name)
          .join(" then ") +
        "."
    ];

    const turnLogEntries = [];

    let battleOverMessage = null;

    for (let index = 0; index < order.length; index += 1) {
      const action = order[index];
      const otherAction = order[index === 0 ? 1 : 0];
      const result = runAction(battle, action, otherAction, index);
      turnLogEntries.push(result);
      battleOverMessage = finalizeBattleState(battle) || battleOverMessage;
      if (battle.complete) {
        break;
      }
    }

    if (!battle.complete) {
      battle.left.energy = clamp(battle.left.energy + 2, 0, 5);
      battle.right.energy = clamp(battle.right.energy + 2, 0, 5);
      turnNotes.push("Both fighters regenerate 2 energy.");

      const statusNotes = tickStatuses(battle);
      const tagNotes = decayTags(battle);

      turnNotes.push.apply(turnNotes, statusNotes);
      turnNotes.push.apply(turnNotes, tagNotes);
      battleOverMessage = finalizeBattleState(battle) || battleOverMessage;
    }

    if (battleOverMessage) {
      if (battle.winner === "Draw") {
        turnNotes.unshift("Both combatants were defeated.");
      } else {
        turnNotes.unshift("Winner: " + battle.winner + ".");
      }

      turnLogEntries.push({
        title: "Battle over",
        body: battleOverMessage
      });
    }

    battle.log = turnLogEntries.reverse().concat(battle.log);
    battle.notes = turnNotes;
    if (!battle.complete) {
      battle.turn += 1;
    }
    refreshDefaultSelections(battle);

    return battle;
  }

  function formatTagList(fighter) {
    if (!fighter.tags.length) {
      return '<span class="empty-text">No active tags</span>';
    }

    return fighter.tags
      .map((tag) => {
        return (
          '<span class="status-chip" title="' +
          (TAG_TEXT[tag.name] || "") +
          '">' +
          tag.name +
          " " +
          tag.duration +
          "</span>"
        );
      })
      .join("");
  }

  function formatStatusList(fighter) {
    if (!fighter.statuses.length) {
      return '<span class="empty-text">No active status</span>';
    }

    return fighter.statuses
      .map((status) => {
        return (
          '<span class="status-chip" title="' +
          (STATUS_TEXT[status.name] || "") +
          '">' +
          status.name +
          " " +
          status.duration +
          "</span>"
        );
      })
      .join("");
  }

  function createMoveButtonMarkup(fighter, move) {
    const disabled = move.cost > fighter.energy && move.id !== "block";
    const selected = fighter.pendingSelectionId === move.id;
    return (
      '<button class="move-button' +
      (selected ? " selected" : "") +
      '" data-side="' +
      fighter.side +
      '" data-move-id="' +
      move.id +
      '"' +
      (disabled ? " disabled" : "") +
      ">" +
      '<div class="move-heading">' +
      '<span class="move-name">' +
      move.name +
      "</span>" +
      '<span class="move-tags">' +
      '<span class="pill priority-' +
      move.priority +
      '">' +
      move.priority +
      "</span>" +
      '<span class="pill">Cost ' +
      move.cost +
      "</span>" +
      '<span class="pill">' +
      move.type +
      "</span>" +
      "</span>" +
      "</div>" +
      '<p class="move-copy">' +
      describeMove(move) +
      ". " +
      move.notes +
      "</p>" +
      "</button>"
    );
  }

  function renderFighterCard(fighter) {
    const hpPercent = (fighter.hp / fighter.maxHp) * 100;
    const availableMoves = getAvailableMoves(fighter);
    const monster = getMonster(fighter.monsterId);

    return (
      '<div class="combat-card ' +
      fighter.side +
      '">' +
      '<div class="card-header">' +
      '<div class="card-title">' +
      '<div class="sigil"></div>' +
      "<div>" +
      "<h2>" +
      fighter.name +
      "</h2>" +
      "<p>" +
      monster.theme +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="mini-stat"><span>Speed</span><strong>' +
      effectiveSpeed(fighter) +
      "</strong></div>" +
      "</div>" +
      '<div class="combat-summary">' +
      '<div class="meter-labels"><span>HP ' +
      fighter.hp +
      "/" +
      fighter.maxHp +
      "</span><span>Energy " +
      fighter.energy +
      "/5</span></div>" +
      '<div class="meter-track"><div class="meter-fill" style="width:' +
      hpPercent +
      '%"></div></div>' +
      "</div>" +
      '<div class="stats-grid">' +
      '<div class="mini-stat"><span>State</span><strong>' +
      fighter.state +
      "</strong></div>" +
      '<div class="mini-stat"><span>Last Action</span><strong>' +
      fighter.lastAction +
      "</strong></div>" +
      '<div class="mini-stat"><span>Speed</span><strong>' +
      effectiveSpeed(fighter) +
      "</strong></div>" +
      '<div class="mini-stat"><span>Selected</span><strong>' +
      findMoveById(fighter, fighter.pendingSelectionId).name +
      "</strong></div>" +
      "</div>" +
      '<div class="list-block"><h2>Tags</h2><div class="status-list">' +
      formatTagList(fighter) +
      "</div></div>" +
      '<div class="list-block"><h2>Status</h2><div class="status-list">' +
      formatStatusList(fighter) +
      "</div></div>" +
      '<div class="move-section"><h2>Actions</h2><div class="move-grid">' +
      availableMoves.map((move) => createMoveButtonMarkup(fighter, move)).join("") +
      "</div></div>" +
      "</div>"
    );
  }

  function renderPredictedOrder(battle, orderContainer) {
    const order = getPredictedOrder(battle);
    orderContainer.innerHTML = order
      .map((entry, index) => {
        return (
          '<div class="order-row">' +
          "<div><strong>" +
          (index + 1) +
          ". " +
          entry.fighter.name +
          "</strong><small>" +
          entry.move.name +
          (entry.forced ? " (forced Block)" : "") +
          "</small></div>" +
          "<div><strong>" +
          entry.move.priority +
          '</strong><small>Speed ' +
          entry.speed +
          "</small></div>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderNotes(battle, notesContainer) {
    notesContainer.innerHTML = battle.notes.map((note) => "<div>" + note + "</div>").join("");
  }

  function renderLog(battle, logContainer) {
    logContainer.innerHTML = battle.log
      .map((entry, index) => {
        return (
          '<div class="log-entry' +
          (entry.title === "Battle over" ? " battle-over" : "") +
          '">' +
          "<strong>[" +
          (battle.log.length - index) +
          "] " +
          entry.title +
          "</strong>" +
          "<div>" +
          entry.body +
          "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function syncMonsterSelect(selectElement, monsters, selectedId) {
    selectElement.innerHTML = monsters
      .map((monster) => {
        return (
          '<option value="' +
          monster.id +
          '"' +
          (monster.id === selectedId ? " selected" : "") +
          ">" +
          monster.name +
          "</option>"
        );
      })
      .join("");
  }

  function initBrowserApp() {
    const elements = {
      leftCard: document.getElementById("leftCard"),
      rightCard: document.getElementById("rightCard"),
      predictedOrder: document.getElementById("predictedOrder"),
      resolutionNotes: document.getElementById("resolutionNotes"),
      combatLog: document.getElementById("combatLog"),
      turnLabel: document.getElementById("turnLabel"),
      battleStateLabel: document.getElementById("battleStateLabel"),
      leftMonsterSelect: document.getElementById("leftMonsterSelect"),
      rightMonsterSelect: document.getElementById("rightMonsterSelect"),
      resetBattleButton: document.getElementById("resetBattleButton"),
      resolveTurnButton: document.getElementById("resolveTurnButton"),
      clearLogButton: document.getElementById("clearLogButton")
    };

    let battle = createBattle(MONSTER_LIBRARY[0].id, MONSTER_LIBRARY[1].id);

    function render() {
      syncMonsterSelect(elements.leftMonsterSelect, MONSTER_LIBRARY, battle.left.monsterId);
      syncMonsterSelect(elements.rightMonsterSelect, MONSTER_LIBRARY, battle.right.monsterId);
      elements.leftCard.innerHTML = renderFighterCard(battle.left);
      elements.rightCard.innerHTML = renderFighterCard(battle.right);
      renderPredictedOrder(battle, elements.predictedOrder);
      renderNotes(battle, elements.resolutionNotes);
      renderLog(battle, elements.combatLog);
      elements.turnLabel.textContent = String(battle.turn);
      elements.battleStateLabel.textContent = battle.complete ? battle.winner : "Live";
      elements.resolveTurnButton.disabled = battle.complete;
    }

    function resetBattle() {
      battle = createBattle(elements.leftMonsterSelect.value, elements.rightMonsterSelect.value);
      render();
    }

    document.addEventListener("click", (event) => {
      const moveButton = event.target.closest("[data-move-id]");
      if (moveButton) {
        const fighter = getFighter(battle, moveButton.dataset.side);
        fighter.pendingSelectionId = moveButton.dataset.moveId;
        battle.notes = [
          fighter.name +
            " selected " +
            findMoveById(fighter, fighter.pendingSelectionId).name +
            "."
        ];
        render();
        return;
      }

      if (event.target === elements.resetBattleButton) {
        resetBattle();
        return;
      }

      if (event.target === elements.resolveTurnButton) {
        resolveTurn(battle);
        render();
        return;
      }

      if (event.target === elements.clearLogButton) {
        battle.log = [];
        render();
      }
    });

    elements.leftMonsterSelect.addEventListener("change", resetBattle);
    elements.rightMonsterSelect.addEventListener("change", resetBattle);

    render();
  }

  const api = {
    DAMAGE_VALUES: DAMAGE_VALUES,
    MONSTER_LIBRARY: MONSTER_LIBRARY,
    createBattle: createBattle,
    resolveTurn: resolveTurn,
    getPredictedOrder: getPredictedOrder,
    getAvailableMoves: getAvailableMoves,
    getMonster: getMonster,
    findMoveById: findMoveById
  };

  if (typeof globalThis !== "undefined") {
    globalThis.PrototypeCombat = api;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  if (typeof document !== "undefined") {
    initBrowserApp();
  }
})();
