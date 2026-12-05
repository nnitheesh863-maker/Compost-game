# Art Direction Brief — G0494: Compost Master

## Game frame
- **Player fantasy:** Coco, the cheerful Compost Guardian tending a sun-drenched, magical ecological garden and turning organic waste into living, fertile soil.
- **Core verbs:** Collect, identify, pick up, carry, drag-and-drop, sort, balance moisture/temperature, navigate moving clockwork stations.
- **Engine and renderer:** Custom HTML5 Canvas 2D engine with 2.5D layered depth, high-DPI procedural/vector sprite rendering, delta-time animation, and GSAP UI transitions.
- **Target platforms:** Desktop, tablet, and mobile web browsers (mouse, touch, and keyboard navigation).
- **Camera/view/facing:** Warm 3/4 storybook garden elevation with slight top-down workbench tilt (2.5D perspective), top-left golden sunlight, soft elliptical ground contact shadows.
- **Native viewport and common display scale:** Logical reference space `1280x720` with responsive DPR scaling (`window.devicePixelRatio` capped at 2) and safe-area HUD insets.
- **Typical asset size on screen:** Coco `110x140px`, compost bins `150x170px`, organic materials `64-78px`.

## Visual system
- **Shape language:** Soft rounded botanical forms, chunky carved timber frames, beveled stoneware/wood compost bins, expressive leaf/petal silhouettes.
- **Silhouette priorities:** Coco's sprout-hat + acorn-cloak silhouette reads instantly; each compost bin has a distinct top crest (sprouting leaf for Green, oak leaf & twig for Brown, crystal soil mound for Finished Compost).
- **Value structure:** Calm low-contrast sunlit meadow/garden floor behind high-contrast foreground bins, materials, and Coco.
- **Palette roles and exact swatches:**
  - Forest Green `#174C36` — outlines, deep canopy, HUD panels, primary dark anchors.
  - Leaf Green `#78B957` — Green (Nitrogen) bin, healthy foliage, positive feedback glow.
  - Harvest Gold `#F2C66D` — sunlight beams, combo highlights, stars, trophy, bonus items.
  - Rich Soil `#8C5738` — Finished Compost bin, fertile soil beds, wooden workshop timber.
  - Warm Cream `#F1E6CC` — parchment HUD cards, readable typography on dark green, highlights.
  - Organic Orange `#E58B52` — Brown (Carbon) bin accents, fruit/terracotta accents, gentle warning glow.
- **Materials and surface cues:** Matte carved wood grain, dappled foliage gradients, mossy stone trim, specular glaze on fresh fruit/veg, fibrous texture on straw/cardboard.
- **Edge/line treatment:** Crisp `#174C36` ink outlines (`2px`–`2.5px` scaled) with warm rim-lights on top-left edges and ambient occlusion shadows underneath.
- **Lighting direction and contrast:** Top-left warm golden light (`35deg`), soft translucent sunbeams, warm-to-cool shadow falloff, >= 4.5:1 contrast on all HUD text.
- **Detail density and focal hierarchy:** Low-noise background hills/sky; medium detail on garden floor/conveyors; highest crisp detail on Coco, organic items, and active bin targets.
- **Motion character:** Springy, organic squash-and-stretch on pickup/drop, gentle wind sway on foliage, smooth eased camera pan/shake, zero jarring linear snaps.
- **Explicit exclusions:** No raw emojis as final sprites, no pixelated/blurry assets, no random off-palette neon colors, no flat unshaded rectangles.

## Technical contract
- **Asset dimensions/aspect:** Vector/SVG source assets (`viewBox` normalized) + high-DPI offscreen Canvas sprite caches at 2x scale.
- **Alpha/background:** True alpha transparency on all entities and SVG assets.
- **Anchor/pivot/baseline:** Bottom-center anchor for Coco and bins; center anchor for draggable organic materials and particles.
- **Color space:** sRGB (`#174C36`, `#78B957`, `#F2C66D`, `#8C5738`, `#F1E6CC`, `#E58B52`).
