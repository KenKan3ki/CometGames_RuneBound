# How to draw a scroll picture
Why the scrolls change: ../../docs/plans/scroll-rework.md. One class at a time: `python3 draw_class.py mage OUT` reads pictures/mage.txt. `check_all.py` redraws and checks all 300. `clean.py` measures, `round2.py` draws the four shapes, `ranking.tsv` has the pictures of 0.48.1, the most cluttered first. All ten classes are finished and in the add-on since 0.48.2 (docs/notes/0.48.2.md).

John, Dec 29: some pictures are "very cluttered", so there should be a norm "to make sure they stay clean". Check every picture with `clean.py` (rules 2 to 4) and by eye (1, 5, 6).

**Size:** 10 wide, 9 high, starting at pixel (5, 5) of the 20 x 20 icon. The same picture fits the loose sheet and the sealed one.

1. **One subject.** One thing, large. If the skill is about many, show two or three equal copies, never more. Leave out the target, the effect lines and the place.
2. **Four colors at most, the outline included.** Two materials share one outline color. That is what makes four enough (fire: outline, orange, yellow, white).
3. **Clean paper all around:** at least one pixel on every side. On the loose sheet the bottom right corner stays empty too, because the seal lies there: column 10, rows 8 and 9.
4. **Nothing loose.** At most three separate pieces, and at most two single pixels of a color (eyes, one glint). No sparks, no filled background, no strip of ground.
5. **Light from the top left, one outline, one pixel thick.** Pale things (bone, steel, holy light) always get the outline, or they vanish on the parchment.
6. **You can name it at hotbar size.** Cover the name and look at the icon at 60 pixels. If it needs the name, pick another subject instead of adding detail.

## The four marks (John, Dec 29: "It's clear enough")
| Shape | Mark | Kind | Goes on |
|---|---|---|---|
| Loose sheet | red wax seal | Active | weapon only |
| Loose sheet | steel shield | Hybrid | weapon or armor |
| Sealed shut | round label | Strike | weapon |
| Sealed shut | shield label | Guard | armor |

No extra sign on the round label. `round2.py` draws all four from the kind.

## Before you draw
Before drawing, read the skill's description and say in five words what the picture shows. Two skills of one class never share a subject.

**What failed at this size:** a mob with a blade through it (an android, then a turnip), a horned helmet (a teddy bear), a cloud with an outlined bolt (a mushroom), a bear trap (a face), a winged shield (a goat).
**What worked:** a ram for Headbutt, one tower for Stone Bastion, one large arrow for Sky Volley. Use a whole, well-known thing and not a scene.

Exception: Elemental Surge (four elements, John's own pick) has no dark outline.
