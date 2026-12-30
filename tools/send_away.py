"""0.20.0: send a summon away by interacting with it (John: "there should be a way to call back summons, like if you interact
with them or smt"). Only its owner can, with an empty hand, or crouching with anything in it (so a click with the scythe or
staff in a fight never does it by accident). engine/send_away.js does the work and frees the mana or the place; the entity's
own interact component below gives the button on touch screens, and removes the summon even if the script never saw the click.
make_risen.py uses these for the risen; run this file to put them on the Summoner's minions (it changes nothing else in them).
Usage: python3 -I send_away.py <src root>"""
import json, sys
from pathlib import Path
EVENT_NAME = "mcrpg:send_away"
LANG = ("action.interact.mcrpg_send_away", "Send away")
INTERACT = {"interactions": [{
    "on_interact": {"filters": {"all_of": [
        {"test": "is_owner", "subject": "other", "value": True},
        {"any_of": [{"test": "is_sneaking", "subject": "other", "value": True},
                    {"test": "all_slots_empty", "subject": "other", "value": "main_hand"}]}]},
        "event": EVENT_NAME, "target": "self"},
    "interact_text": LANG[0], "swing": True}]}
GROUP = "mcrpg:crumbling"
EVENT = {"add": {"component_groups": [GROUP]}}
MINIONS = ["mcrpg_spirit_wolf", "mcrpg_wisp", "mcrpg_stone_golem", "ember_imp", "frost_sprite", "thorn_guardian", "rune_sentinel"]

if __name__ == "__main__":
    for n in MINIONS:
        p = Path(sys.argv[1]) / f"behavior_pack/entities/{n}.json"; j = json.loads(p.read_text()); e = j["minecraft:entity"]
        e["component_groups"][GROUP] = {"minecraft:instant_despawn": {}}
        e["components"]["minecraft:interact"] = INTERACT
        e["events"][EVENT_NAME] = EVENT
        p.write_text(json.dumps(j, indent=2) + "\n")
    print(f"{len(MINIONS)} minions can be sent away")
