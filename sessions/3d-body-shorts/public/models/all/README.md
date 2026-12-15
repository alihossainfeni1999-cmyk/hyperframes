# Full human body: 934 parts (BodyParts3D)

Every part is a GLB in `<system>/<FMA id>_<name>.glb`. All parts share one body coordinate
system (millimetres, z = up), so parts loaded together sit in their true anatomical positions.
`catalog.json` lists each part's name, system, file, centre, size and triangle count.

| System | Parts |
|---|---|
| muscles | 423 |
| skeleton | 251 |
| nervous (brain, nerves) | 78 |
| other (wrist bones, brain pathways, hair, …) | 69 |
| vessels | 56 |
| digestive | 13 |
| reproductive | 10 |
| respiratory | 9 |
| heart | 9 |
| urinary | 8 |
| endocrine / lymph | 4 |
| eye / ear | 3 |
| skin | 1 |

Find a part:  `grep -i "femur" public/models/all/catalog.json`
Rebuild:      `python3 tools/convert_all_parts.py <BodyParts3D_data dir>`
Preview:      the `Atlas` composition in Remotion Studio (props: `systems`, `rotY`).

Credit (required, CC BY-SA 2.1 Japan):
3D models: BodyParts3D, © 2008 Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan
