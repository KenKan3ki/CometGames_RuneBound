// How to play each class: the text of its Grimoire page, also opened by "How to play" at the Class Table (John, Dec 30: "In the game too").
// Written for someone who has never seen the class, on a controller or a phone: "use", never "right-click". It says what the add-on really does; a bar's
// numbers come from classes.js. A page holds about 500 letters and three are the most (tools/t_guide.mjs).
import { FRENZY_RAGE, FRENZY_TICKS, MAX_COMBO, RESOURCES as R } from "./classes.js";
import { MANA_CRYSTAL_BONUS, MANA_PER_LEVEL } from "./config.js";
import { BOSS_REST, BOSS_SOULS, SOULS_PER_DEATH, SOUL_RANGE } from "./necro.js";
import { MAX_SONGS } from "./songs.js";

/** Class id -> [what it's like, then { part: text }]. A bar's gains are per health point in classes.js, two to a heart. */
const bar = (res) => `The bar holds ${R[res].size(1)} at level 1 and ${R[res].size(50)} at level 50.`;
const GUIDE = {
  mage: ["Throw spells from far away and mix elements for bigger hits.", {
    "Mana": `refills ${R.mana.perSec} a second. Each Mage level adds ${MANA_PER_LEVEL} to the most you hold, each Mana Crystal ${MANA_CRYSTAL_BONUS}.`,
    "Overcharge": "short on mana, a spell still goes off, but you lose 1 heart for every 10 mana missing.",
    "Reactions": "an element marks a mob for 6 seconds, and a second one sets the mark off. Water then frost freezes it. Water then storm stuns it. Frost then fire deals at least 3 more hearts, and more as you level up. Fire then wind spreads the fire.",
    "Easy to miss": "keeping the button down never costs hearts. Only a new press does.",
  }],
  fighter: ["Swing often and use short sword skills between your swings.", {
    "Actions": "the gems on your card. One comes back every 3 seconds. You start with 4 and get one more at levels 5, 10, 30 and 50. Plain hits are free.",
    "Two in a row": "a second skill within 1.5 seconds costs 1 action less, but never less than 1.",
    "Hits in a row": "hits less than 2 seconds apart count up. Put the Finisher scroll on Hit a mob, and every third hit adds a heavy slash.",
    "Easy to miss": "Finisher costs nothing and goes off by itself. It has nothing to do with the Rogue's finishers.",
  }],
  vanguard: ["Jump into the middle of the mobs and stay there. You want to be hit.", {
    "Resolve": `starts empty. ${bar("resolve")} You get ${R.resolve.near.perSec} a second while a monster is within ${R.resolve.near.blocks} blocks, and ${R.resolve.perDamageTaken * 2} for each heart a hit takes. It fades when you stop fighting.`,
    "Tough": "you have 4 extra hearts as a Vanguard. Our hammers hit harder the farther you fall.",
    "Taunt": "skills like Challenge and Hook Chain make monsters leave your friends and come for you. Rogue skills also hurt them more.",
    "Easy to miss": "with an empty bar no skill goes off. Stand near a monster for a few seconds, or take a hit.",
  }],
  barbarian: ["Hit hard to fill your Rage, then go wild when it's full.", {
    "Rage": `starts empty. ${bar("rage")} Each heart of damage you deal gives ${R.rage.perDamageDealt * 2}. It fades when you stop fighting.`,
    "Frenzy": `starts by itself each time you gain ${FRENZY_RAGE} Rage. For ${FRENZY_TICKS / 20} seconds you're stronger and faster, skills are free, one a second, and each hit heals you half a heart. Those ${FRENZY_RAGE} drain as it runs out. As your bar grows, hits in Frenzy fill the rest of it, and you keep that for skills.`,
    "Easy to miss": "a skill you pay for with Rage you just gained makes Frenzy come later. Rage you kept from the last Frenzy is free to spend.",
  }],
  ranger: ["Stay far away, land your arrows, and hold the draw a little longer for a skill.", {
    "Focus": `${bar("focus")} It refills ${R.focus.perSec} a second. An arrow that hits gives ${R.focus.perArrowHit} more, and up to ${R.focus.perArrowHit + R.focus.longShotMax} from far away.`,
    "Overdraw": "keep the bow drawn for 2 seconds. It chimes, and letting go fires your skill along with the arrow. Let go sooner and it's a plain shot, for free.",
    "Crossbow": "crouch while it loads, and the next shot fires its Special bolt skill.",
    "Easy to miss": "the arrows that a skill adds give no Focus. Only your own arrow does.",
  }],
  rogue: ["Get behind a mob, build up combo points, then spend them on one finisher.", {
    "Energy": `pays for your skills and refills ${R.energy.perSec} a second. ${bar("energy")}`,
    "Combo points": `the ${MAX_COMBO} pips beside the class name. Each dagger hit gives 1, and some skills give more. You keep them when you switch to another mob. They're gone after 10 seconds without a fight.`,
    "Finishers": "Eviscerate, Low Blow, Quickening, Toxic Bloom, Assassinate and Perfect Poison use up all your points. More points make them stronger: Eviscerate deals over 3 times as much with 5 points as with 1.",
    "Backstab": "a dagger hit from behind deals 1.5 more hearts. The first one out of Vanish deals 3 more, and that grows with your level.",
    "Easy to miss": "a finisher that hits nobody keeps your points, but the Energy is gone.",
  }],
  cleric: ["Keep yourself and your party alive, and burn the undead.", {
    "Faith": `refills slowly. ${bar("faith")} Each heart you heal gives ${R.faith.perHeal * 2} more. Shields and holy damage fill it too.`,
    "Undead": "holy damage counts double on zombies, skeletons and other undead.",
    "Party": "your heals and shields reach other players only while Party is on. The switch is at the top of this book.",
    "Easy to miss": "healing someone who is already full gives no Faith. Smite needs no button: put it on Hit a mob.",
  }],
  bard: ["Start a song and it keeps playing while you fight.", {
    "Inspiration": `${bar("inspiration")} Each heart of damage that you or a player near you deals gives ${R.inspiration.perNearbyDamage * 2}. On its own it refills very slowly.`,
    "Songs": `use a song to start it, and use it again to stop it. ${MAX_SONGS} can play at once, and they use Inspiration every second. When the bar is empty they all stop.`,
    "Finale": "takes your whole bar, 30 at least, and ends your songs. The more you spend, the more it hurts mobs and heals your party.",
    "Party": "songs help other players only while Party is on. The switch is at the top of this book.",
    "Easy to miss": "songs keep playing when you hold another item.",
  }],
  summoner: ["Call minions that fight for you and choose who they go after.", {
    "Mana": `refills ${R.bound.perSec} a second. ${bar("bound")} The mana a minion costs stays locked while it lives: the padlocks on the bar. You can lock all of it.`,
    "Modes": "crouch and tap a minion with something in your hand to switch them all: attack on sight, attack what I hit, defend, or standby.",
    "Send away": "tap a minion with an empty hand. Its mana is unlocked and refills.",
    "Easy to miss": "every scroll on a button needs mana that isn't locked. With the whole bar locked, only Strike and armor scrolls still work. Send a minion away to get some back.",
  }],
  necromancer: ["Let things die around you, take their souls, and raise the dead to fight for you.", {
    "Souls": `start empty. ${bar("souls")} Every mob that dies within ${SOUL_RANGE} blocks gives ${SOULS_PER_DEATH}, whoever killed it. Hitting a boss gives ${BOSS_SOULS} every ${BOSS_REST / 20 === 1 ? "second" : `${BOSS_REST / 20} seconds`}, and your risen's hits count. You also get 1 every ${1 / R.souls.perSec} seconds.`,
    "Risen": "the dead you raise fight for 60 seconds. You can have 3, or 4 from level 10. One more, and the oldest crumbles. What they kill counts as your kill, and you can raise it too.",
    "Modes": "crouch and tap a risen with something in your hand to switch what they attack. An empty hand sends one back.",
    "Easy to miss": "Raise Dead brings back a mob that you or your risen killed in the last 10 seconds, within 16 blocks. With no body there, you get a plain skeleton, but only if you have a place left.",
  }],
};
/** A class's page: its lines, with the name of each part in purple as on a skill's page. */
export const guideOf = (id) => [GUIDE[id][0], ...Object.entries(GUIDE[id][1]).flatMap(([part, text]) => ["", `§5${part}:§r ${text}`])];
