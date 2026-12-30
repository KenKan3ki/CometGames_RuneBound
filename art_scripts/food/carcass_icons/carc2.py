"""Carcasses, second drawing. The animal lies where it was dropped on the table: flat on its belly, legs out, chin down, eyes shut, tongue out.
The face stays the right way up, because players know Minecraft's animals by the face. Upside down (first drawing) and turned on the side were tried and could not be read.
Each keeps the one thing everybody knows it by: cow patches and pink nose, pig snout, sheep wool, goat long horns and beard. ## = an eye that is shut."""
from draw import *; from draw import pic, D, R
R["cow"] = "#241510 #4e3423 #3a251a #573c2a #67492f #785638 #8d6a49".split()
R["cream"] = "#7d776f #b3aca2 #aaa297 #cbc4ba #dcd6cd #ebe6df #f9f7f3".split()
R["face"] = "#7a5a48 #b08a72 #a27c66 #c39d84 #d4b097 #e2c4ae #efd9c8".split()
R["woolly"] = "#8d8880 #bdb8b0 #b4afa7 #d2cec7 #e4e1db #f3f1ed #ffffff".split()
R["goatf"] = "#5f574d #a0968a #8f8578 #b3a99c #c8beb2 #dad2c7 #ece6dd".split()
R["goath"] = "#241f1b #6b6157 #40382f #544a40 #6b6055 #83776a #a0958a".split()
R["pigl"] = "#8a4343 #c97676 #c57272 #e58f8f #f0a3a3 #f7b5b5 #fdcdca".split()
R["cowhorn"] = "#6f6754 #a69c82 #a69c82 #c9c0a6 #dcd5bf #ebe5d3 #f8f5ea".split()
def lay(name, rows, *mats): D[name] = lambda: pic(rows, *mats)
lay("cow_carcass", """
................
................
................
.J...J..1111....
.KJ.JK11554411..
..1111ffe554443.
.145541fff544430
1455554144444430
1##5##0144ffe430
145fe441444fe430
1EFFFED044443320
1ECFCEC034433320
0CDDDC0022223310
..tt144320.14443
.hij33320..0333i
................
""", "cow", "cream", "snout", "hoof", "cowhorn")
lay("pig_carcass", """
................
................
................
................
.......111111...
.11..115555441.1
.141114555544431
.145554155554430
1455555144444430
1##55##144444430
14FFFF5144444320
14FAFA4033443320
.0EFFE0022233310
..tt144320.14443
.hij33320..0333i
................
""", "pigl", "cream", "snout", "hoof")
lay("sheep_carcass", """
................
................
................
.......bbb.bb...
......bffebffbb.
..bbbbfeeffeefeb
.bfgffbeffeefeda
.bfeffebfefefedb
.CEFFECefeffeeda
C##EE##eefefefdb
CEEFFEDfeeeededa
CEFEFEDcdededcda
.DEIIDCacdacaca.
..tt54320a.C54D.
.hij33320..0333i
................
""", "face", "woolly", "face", "hoof", "snout")
lay("goat_carcass", """
................
...kkk.kkk......
..kljj.kljj.....
.klj..klj.......
.kj...kj.1111...
.11111111554411.
.14555541555443.
1455555154444430
1##55##144444430
1455554144444430
1455544033444320
.145543003333320
.0CBBC0022233310
...BB144320.1443
...Bhi3320..033i
................
""", "goatf", "goath", "goath", "hoof")
