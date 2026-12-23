# Design

**Idea: setting out.** Before anything is built, the engineer marks a grid on the ground and every column lands on it. The site does the same. One five-bay office building is shown as ground, frame and finished building from the same camera, and the grid lines over the hero are projected from that camera, so each one meets a real column.

## Colour

| Token | Value | Use |
|---|---|---|
| Graphite | `#202428` | Dark sections, text on light |
| Charcoal | `#15191C` | Footer, deepest surfaces |
| Concrete | `#A9ADB0` | Rules, quiet text on dark |
| Warm white | `#F3F2ED` | Page |
| Orange | `#E47735` | Main buttons, section numbers, one accent per view |
| Steel blue | `#526879` | Engineering drawings |

Orange on warm white is too light for small text, so text uses a darker orange there and buttons use graphite on orange.

## Type

One family, Archivo, as a variable font with weight and width axes. Main headings are heavy capitals, smaller headings are bold sentence case, labels are small and plain. No second font.

## Layout

A 12-column grid with sharp corners and hairline rules. Content sits in spec lists, sequences, tables and drawings rather than cards. Each homepage section has its own structure:

1. Company: photograph beside a fact list
2. Services: list with a picture that follows the pointer or keyboard
3. Projects: full-width lead, then an uneven grid
4. Method: the building changes as you read the six steps
5. Engineering: a numbered section drawing
6. Quality: a list of inspection points
7. Materials: a wall of close-ups
8. Delivery: a coordination chart

## Images

Two kinds, never confused. **Models** are original renders made for this site. **Photographs** are stock and are used only for services, materials and working principles. Neither is presented as completed work.

## Motion

CSS only. Images open like a shutter and headings rise slightly as they enter. The hero lines draw once. Everything stops when the visitor asks for reduced motion, and all content is visible without JavaScript.

## Avoid

Rounded card grids, gradients, glass effects, counters, badges, hard-hat clip art, and any number that nobody can prove.
