# Texture overrides

Any file here named `<set>_color.jpg|png` or `<set>_normal.jpg|png` replaces the
procedural texture of that set at the next `npm run build`. Use square,
power-of-two images (1024 or 2048), seamlessly tileable for the tiled sets.

Sets and the real-world size one tile covers (from `blender/kandt/config.py`):

| set | used by | tile |
|---|---|---|
| plaster | walls, chimney, ceilings | 2.5 m |
| roof | roof sheeting | 0.76 m |
| timber | frames, posts, doors, furniture | 1.2 m |
| floor | floorboards, verandah ceiling, soffits | 2.1 m |
| stone | plinth, steps, sills, wall base | 1.6 m |
| laterite | paths, pots, soil | 2.2 m |
| gravel | garden paths | 1.2 m |
| grass | lawn | 3.2 m |
| bark | tree trunks | 0.9 x 1.6 m |
| fabric | curtains, cushions | 0.6 m |
| rug | rugs (whole rug, not tiled) | - |
| panels | exhibition panels, 2x2 atlas | - |
| foliage | leaf cards, 2x2 RGBA atlas | - |
| flowers | flower cards, 2x2 RGBA atlas | - |

Normal maps use the OpenGL / glTF convention (green = up).
