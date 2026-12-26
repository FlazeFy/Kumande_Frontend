# Kuma, the Kumande mascot

A brief for an illustrator, and ready-to-paste prompts for an image model. Kumande is a food diary: people use it to log meals, count calories, keep a food budget, and plan the week. Kuma is the small helper that floats over every page and explains it.

## 1. Character brief

- **Name:** Kuma (say "KOO-mah"). It is the start of "Kumande", and it means "bear" in Japanese.
- **What it is:** a small, round, sky-blue bear that carries a bowl of rice on its head.
- **Why it fits:** a bear is known for loving food, and a bowl of rice is the most familiar meal for the people who use the app. The full bowl says "food" without any text.
- **Personality:** friendly, calm, curious, a little hungry.
- **Who it helps:** everyday adults in Indonesia who want to know what they eat and spend. They are not athletes or doctors, so Kuma never looks strict, sporty, or clinical. It never judges what somebody ate.

## 2. Look

- Simple and round, like a soft toy: one big head with a tiny body, two short paws, two round ears.
- It must stay readable at 48 px. Use few, large shapes, and no thin lines or small patterns.
- **Distinctive feature:** the bowl heaped with rice, sitting level on its head between the ears. Two round ears with a bowl in the middle must be recognizable as a black silhouette.
- No text, letters, or logos anywhere.

| Part | Color |
|---|---|
| Fur (main) | sky blue `#00A7EA`, outline `#0079AB`, inside of the ears `#A6E0F7` |
| Bowl (accent) | orange `#F48C0D`, outline `#C96F00`, highlight `#FDE8CE` |
| Rice and muzzle | white `#FFFFFF`, rice shading `#FAC785` |
| Eyes and nose | dark gray `#414141`, with a small white light in each eye |
| Cheeks | soft pink `#FBB9B3` |
| Open mouth | dark red `#A33A30` |

## 3. Style

- Flat vector illustration with soft, minimal shading.
- Clean outlines of the same width, in a darker tone of the shape they surround. No pure black.
- Light from the top left: highlights on the top left of the bowl and head, slightly darker tones on the bottom right.
- It must work on light and dark backgrounds. Keep the outline around the white rice, or it disappears on white.

## 4. Poses

Keep the same character, proportions, colors, size, and camera angle (front view) in every pose. The bowl always stays on its head, and no rice falls out. Only the face and paws change.

| Pose | When the app shows it | Drawing |
|---|---|---|
| `idle` | waiting | relaxed, small smile, both paws down, looks at the viewer |
| `talking` | while the text is being typed | mouth open, one paw raised to the side as if explaining |
| `thinking` | loading | one paw on the chin, eyes look up, small straight mouth. A small "…" bubble is allowed |
| `happy` | done talking | big open smile, eyes closed in happy arcs, both paws up |
| `waving` | first visit | one paw raised high next to the head, friendly smile |

## 5. Output

- Square PNG, 512 × 512 px, with a transparent background.
- Centered, and the character fills about 85% of the canvas. Nothing is cut off.
- No shadow on the ground, no frame, no circle behind it. The app draws the round button.
- One file per pose, all in lowercase: `kuma-idle.png`, `kuma-talking.png`, `kuma-thinking.png`, `kuma-happy.png`, `kuma-waving.png`.
- Optional: `kuma-idle.svg`, as the source for other sizes.

Put the PNG files in `static/images/mascot/`, then restart or rebuild the app.

Many image models can't make a transparent background. If the result has one, remove it before you export, and check the edges on a dark color.

## 6. Prompts per pose

Make `idle` first. When you like it, give that picture as the reference image for the other four, so Kuma stays the same character. Every prompt also works on its own.

### idle

```text
Mascot character for a food diary app: Kuma, a small cute round bear with a big head, a tiny body, two round ears, and two short round paws. Sky blue fur (#00A7EA) with a darker blue outline (#0079AB), light blue inside the ears (#A6E0F7), white muzzle, small dark gray nose, round dark gray eyes (#414141) with a small white light, soft pink cheeks (#FBB9B3). An orange rice bowl (#F48C0D) heaped with fluffy white rice sits level on top of its head, between the ears.
Pose: idle, relaxed, standing still, both paws down, small gentle smile, looking straight at the viewer.
Style: flat vector illustration with soft minimal shading, clean even outlines, simple large shapes, readable at 48 pixels, light from the top left. Front view, full character, centered, filling about 85% of a square 1:1 canvas, transparent background, no shadow on the ground.
```

### talking

```text
Mascot character for a food diary app: Kuma, a small cute round bear with a big head, a tiny body, two round ears, and two short round paws. Sky blue fur (#00A7EA) with a darker blue outline (#0079AB), light blue inside the ears (#A6E0F7), white muzzle, small dark gray nose, round dark gray eyes (#414141) with a small white light, soft pink cheeks (#FBB9B3). An orange rice bowl (#F48C0D) heaped with fluffy white rice sits level on top of its head, between the ears.
Pose: talking, mouth open in the middle of a friendly sentence, one paw raised to the side as if explaining something, the other paw down, looking at the viewer.
Style: flat vector illustration with soft minimal shading, clean even outlines, simple large shapes, readable at 48 pixels, light from the top left. Front view, full character, centered, filling about 85% of a square 1:1 canvas, transparent background, no shadow on the ground.
```

### thinking

```text
Mascot character for a food diary app: Kuma, a small cute round bear with a big head, a tiny body, two round ears, and two short round paws. Sky blue fur (#00A7EA) with a darker blue outline (#0079AB), light blue inside the ears (#A6E0F7), white muzzle, small dark gray nose, round dark gray eyes (#414141) with a small white light, soft pink cheeks (#FBB9B3). An orange rice bowl (#F48C0D) heaped with fluffy white rice sits level on top of its head, between the ears.
Pose: thinking, one paw on its chin, the other paw down, eyes looking up to the side, small straight mouth, curious and calm. A small round bubble with three dots next to its head.
Style: flat vector illustration with soft minimal shading, clean even outlines, simple large shapes, readable at 48 pixels, light from the top left. Front view, full character, centered, filling about 85% of a square 1:1 canvas, transparent background, no shadow on the ground.
```

### happy

```text
Mascot character for a food diary app: Kuma, a small cute round bear with a big head, a tiny body, two round ears, and two short round paws. Sky blue fur (#00A7EA) with a darker blue outline (#0079AB), light blue inside the ears (#A6E0F7), white muzzle, small dark gray nose, dark gray eyes (#414141), soft pink cheeks (#FBB9B3). An orange rice bowl (#F48C0D) heaped with fluffy white rice sits level on top of its head, between the ears.
Pose: happy, big open smile, eyes closed in two happy upward arcs, both paws raised beside its cheeks. The bowl stays level and no rice falls out.
Style: flat vector illustration with soft minimal shading, clean even outlines, simple large shapes, readable at 48 pixels, light from the top left. Front view, full character, centered, filling about 85% of a square 1:1 canvas, transparent background, no shadow on the ground.
```

### waving

```text
Mascot character for a food diary app: Kuma, a small cute round bear with a big head, a tiny body, two round ears, and two short round paws. Sky blue fur (#00A7EA) with a darker blue outline (#0079AB), light blue inside the ears (#A6E0F7), white muzzle, small dark gray nose, round dark gray eyes (#414141) with a small white light, soft pink cheeks (#FBB9B3). An orange rice bowl (#F48C0D) heaped with fluffy white rice sits level on top of its head, between the ears.
Pose: waving hello, one paw raised high next to its head, the other paw down, warm friendly smile, looking at the viewer. The bowl stays level.
Style: flat vector illustration with soft minimal shading, clean even outlines, simple large shapes, readable at 48 pixels, light from the top left. Front view, full character, centered, filling about 85% of a square 1:1 canvas, transparent background, no shadow on the ground.
```

### Negative prompt, for every pose

```text
text, letters, numbers, logo, watermark, signature, background, scenery, frame, ground shadow, extra limbs, extra ears, extra paws, second character, helmet, hat, chopsticks, falling rice, realistic photo, realistic fur, 3D render, thin lines, cropped, blurry
```

## 7. Character sheet

Ask for this right after `idle` is approved. It keeps later drawings the same.

```text
Character sheet of Kuma, the mascot of a food diary app: a small cute round bear with a big head, a tiny body, two round ears, and two short round paws. Sky blue fur (#00A7EA) with a darker blue outline (#0079AB), light blue inside the ears (#A6E0F7), white muzzle, small dark gray nose, round dark gray eyes (#414141) with a small white light, soft pink cheeks (#FBB9B3). An orange rice bowl (#F48C0D) heaped with fluffy white rice sits level on top of its head, between the ears.
Show the same character three times in a row, at the same height and in the same relaxed standing pose: front view, side view facing left, and back view. The proportions, colors, and bowl are identical in all three.
Below the characters, one horizontal strip of eight plain color squares without labels, in this order: #00A7EA, #0079AB, #A6E0F7, #F48C0D, #C96F00, #FFFFFF, #414141, #FBB9B3.
Style: flat vector illustration with soft minimal shading, clean even outlines, simple large shapes, light from the top left. Wide 16:9 canvas, plain light gray background (#EAF2F8), no shadow on the ground.
```

Negative prompt for the sheet:

```text
text, letters, numbers, labels, logo, watermark, signature, scenery, extra limbs, extra ears, different characters, different proportions, helmet, hat, realistic photo, realistic fur, 3D render, cropped, blurry
```
