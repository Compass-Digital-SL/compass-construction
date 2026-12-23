import type { ImageName } from './images';
// Every entry is an illustrative concept, modelled for this website. None has been built.
// When a real project is added, set `concept: false` and fill in location, client and year where permitted.
export interface Project {
  slug: string; name: string; category: 'Residential' | 'Commercial' | 'Industrial' | 'Infrastructure' | 'Renovation'; concept: boolean;
  location: string | null; client: string | null; year: string | null; structure: string; line: string; description: string; brief: string;
  main: ImageName; frame: ImageName; detail: ImageName; scope: string[]; considerations: [string, string][]; method: [string, string][]; materials: [string, string][];
  plan?: { x: number[]; z: number[]; note: string };
}
const concept = { concept: true, location: null, client: null, year: null };
export const statusText = 'Illustrative concept, not built';

export const projects: Project[] = [
  {
    ...concept, slug: 'five-bay-offices', name: 'Five Bay Offices', category: 'Commercial', structure: 'Reinforced concrete frame',
    line: 'Five storeys on a regular grid, with concrete fins that shade the glass behind them.',
    description: 'A small office building that gets its character from its structure. Five equal bays run across the front, a solid stair bay anchors one end, and deep vertical fins keep direct sun off the glazing.',
    brief: 'We set ourselves a simple question: how much of a good office building can come from a well-planned frame, before any finishes are chosen?',
    main: 'office-main', frame: 'stage-4', detail: 'office-detail',
    scope: ['Site clearance and setting out', 'Pad foundations and ground beams', 'Five-storey concrete frame', 'Blockwork, glazing and fins', 'Entrance canopy, paving and planting'],
    considerations: [['A regular grid', 'Equal bays mean formwork, beams and glazing repeat, which makes work easier to check and to plan.'], ['Stair core', 'The enclosed bay holds the stair and lift, and gives the frame somewhere stiff to lean.'], ['Shading', 'Fins sit outside the glass line, so their fixings and waterproofing have to be settled before the slab edge is cast.'], ['Clear ground floor', 'Glazing steps back behind the front columns to make a covered entrance.']],
    method: [['Set out', 'Fix the grid on profile boards clear of the excavation, so lines can be checked at any time.'], ['Foundations', 'Excavate, inspect the ground, cast pads and starter columns.'], ['Frame', 'Cast floor by floor, reusing formwork from the level below.'], ['Envelope', 'Follow two floors behind the frame with blockwork, glazing and fins.'], ['Complete', 'Finish the roof, entrance and external works, then inspect and hand over.']],
    materials: [['Reinforced concrete', 'Foundations, columns, beams, slabs and stair core'], ['Concrete blockwork', 'Infill walls behind the facade'], ['Glass and dark metal frames', 'Glazing, set back from the slab edge'], ['Painted steel', 'Entrance canopy']],
    plan: { x: [0, 6, 12, 18, 24, 30], z: [0, 6, 12, 18], note: 'Five bays by three. The left-hand bay is solid and holds the stair.' },
  },
  {
    ...concept, slug: 'courtyard-house', name: 'Courtyard House', category: 'Residential', structure: 'Concrete frame and flat slabs',
    line: 'Two storeys folded around a single tree, with deep eaves and timber screens.',
    description: 'A house arranged around an open court, so rooms take light and air from two sides. The roof slabs run well past the walls to keep sun and monsoon rain off the glass.',
    brief: 'The aim was a family house that stays open in heavy rain, on a plot where neighbours are close on both sides.',
    main: 'house-main', frame: 'house-frame', detail: 'house-detail',
    scope: ['Foundations and raised ground slab', 'Columns and two levels of flat slab', 'Masonry walls and large glazed openings', 'Timber screens and balustrade', 'Courtyard, shallow pool and paving'],
    considerations: [['Water', 'Flat slabs need falls, outlets and overflow routes designed in from the start.'], ['Long overhangs', 'The eaves work as cantilevers, so props stay until the engineer agrees they can be removed.'], ['The tree', 'Excavation and access keep clear of its roots, which fixes where materials can be stored.'], ['Exposed edges', 'Slab edges stay visible, so shuttering quality matters as much as strength.']],
    method: [['Protect', 'Fence off the tree and agree the access route before anything is dug.'], ['Ground works', 'Build foundations, under-slab drainage and the raised floor.'], ['Slabs and columns', 'Cast each level in one planned pour, with cantilevers propped.'], ['Enclose', 'Build walls, waterproof the roof, then fit glazing and screens.'], ['Finish', 'Complete floors, joinery and the court last, when heavy work has left.']],
    materials: [['Fair-faced concrete', 'Roof and floor slabs, left visible at the edges'], ['Rendered masonry', 'Side and rear walls'], ['Timber', 'Screens to the upper floor and entrance'], ['Glass', 'Sliding openings to the garden and court']],
    plan: { x: [0, 6, 12, 18, 24], z: [0, 8, 16], note: 'The middle of the plan stays open for the court.' },
  },
  {
    ...concept, slug: 'stepped-apartments', name: 'Stepped Apartments', category: 'Residential', structure: 'Reinforced concrete frame',
    line: 'Six floors that step back as they rise, giving every home an outdoor room.',
    description: 'An apartment block whose floors get shorter and shallower towards the top. Each step makes a planted balcony for the home above, and lets light reach the street.',
    brief: 'We wanted to test a residential block where the outdoor space comes from the shape of the structure, not from balconies added afterwards.',
    main: 'flats-main', frame: 'flats-frame', detail: 'flats-detail',
    scope: ['Foundations and ground floor entrance', 'Six stepped floor slabs', 'Party walls and envelope', 'Balcony waterproofing, parapets and planters', 'Paving and planting'],
    considerations: [['Stepped columns', 'The front line of columns moves back at each floor, so loads must be carried across. That is for the structural engineer to resolve early.'], ['Waterproofing', 'Every balcony is also a roof. Falls, upstands and outlets are inspected before finishes go on.'], ['Sound', 'Party walls run slab to slab with no shared service penetrations.'], ['Repetition', 'Rooms repeat even though floors do not, so kitchens and bathrooms still stack.']],
    method: [['Coordinate', 'Agree slab edges, drainage and wet areas on one set of drawings.'], ['Build upwards', 'Cast each floor, stepping the edge formwork back.'], ['Test balconies', 'Waterproof and water-test each step before it is covered.'], ['Fit out', 'Work down from the top so finished floors are not used as access.'], ['Hand over', 'Inspect home by home, with a written list for each.']],
    materials: [['Reinforced concrete', 'Frame, slabs and parapets'], ['Rendered blockwork', 'Party and end walls'], ['Timber', 'Sliding screens to some balconies'], ['Planting', 'Long planters at the slab edges']],
    plan: { x: [0, 6.4, 12.8, 19.2, 25.6, 32], z: [0, 8, 16], note: 'Ground floor grid. Bays drop away towards one end on the upper floors.' },
  },
  {
    ...concept, slug: 'long-span-warehouse', name: 'Long-Span Warehouse', category: 'Industrial', structure: 'Steel portal frame',
    line: 'Nine steel frames, one clear floor, and doors where the lorries actually stop.',
    description: 'A storage building shown half finished on purpose. The open end reveals the portal frames, purlins and bracing. The far end is clad, with four doors onto the yard.',
    brief: 'The concept starts with a clear floor that can be rearranged, and a yard that lets vehicles load without blocking each other.',
    main: 'shed-main', frame: 'shed-frame', detail: 'shed-detail',
    scope: ['Ground preparation and pad foundations', 'Jointed concrete ground slab', 'Steel portal frames, purlins and bracing', 'Wall and roof cladding, doors and rooflights', 'Yard surfacing and drainage'],
    considerations: [['Bracing', 'The orange members in the end bays hold the frames upright. They go in first and stay in.'], ['Slab joints', 'Joint positions are agreed against racking and vehicle routes before the first pour.'], ['Holding-down bolts', 'Bolt positions are checked against the steel drawings, because they are slow to correct once cast.'], ['Rain on a large roof', 'Gutters and downpipes decide the yard levels, so they are planned together.']],
    method: [['Prepare', 'Form the platform and cast foundations with bolts held in templates.'], ['Erect', 'Stand the braced bay first, then add frames one at a time.'], ['Clad', 'Close the roof before the walls so slab work can carry on in rain.'], ['Pour', 'Cast the ground slab in planned strips under cover.'], ['Yard', 'Finish drainage, surfacing and doors, then test and hand over.']],
    materials: [['Structural steel', 'Portal frames, purlins and bracing'], ['Profiled metal sheet', 'Roof and upper walls'], ['Concrete blockwork', 'Lower walls, where knocks happen'], ['Concrete', 'Foundations and ground slab']],
    plan: { x: [0, 6, 12, 18, 24, 30, 36, 42, 48], z: [0, 30], note: 'Nine frames with no columns between the two long sides.' },
  },
  {
    ...concept, slug: 'hillside-access-road', name: 'Hillside Access Road', category: 'Infrastructure', structure: 'Concrete retaining wall and flexible pavement',
    line: 'A road cut into a slope, and everything needed to stop the slope and the rain from taking it back.',
    description: 'The road surface is the smallest part of this project. The model is cut open to show the layers underneath, the wall holding the hillside, the drain at its foot and the culvert carrying water below.',
    brief: 'We wanted to show the parts of civil work that disappear from view once they are finished.',
    main: 'road-main', frame: 'road-frame', detail: 'road-detail',
    scope: ['Clearance, cut and temporary support', 'Retaining wall with drainage behind', 'Roadside drain and culvert', 'Sub-base, base and surfacing', 'Kerb, guard rail and slope planting'],
    considerations: [['Water behind the wall', 'Free-draining backfill and weep holes let water out before it builds up pressure.'], ['Working in short lengths', 'The cut is opened and supported in sections, not all at once.'], ['Culvert first', 'Water needs its new route before the old one is blocked.'], ['Slope surface', 'Bare soil is planted or covered quickly, before heavy rain finds it.']],
    method: [['Investigate', 'Use the ground report and a survey to agree the line and levels.'], ['Drain', 'Build the culvert and temporary drainage.'], ['Retain', 'Excavate and cast the wall in panels, with backfill following.'], ['Build up', 'Lay and compact each layer, checking its level before the next.'], ['Protect', 'Surface, fit the guard rail and plant the slope.']],
    materials: [['Reinforced concrete', 'Retaining wall, drain and culvert'], ['Graded aggregate', 'Sub-base and drainage layers'], ['Asphalt', 'Road surface'], ['Galvanised steel', 'Guard rail']],
  },
  {
    ...concept, slug: 'shophouse-renewal', name: 'Shophouse Renewal', category: 'Renovation', structure: 'Existing masonry with a new steel frame',
    line: 'An old arcade and roof repaired, with a light steel extension standing clear behind.',
    description: 'A two-storey masonry shophouse is kept, repaired and re-roofed. New space goes into a steel and glass building at the back, on its own foundations, with a gap between old and new.',
    brief: 'The question was how to add useful floor area to an older building without asking its walls to carry any more.',
    main: 'shop-main', frame: 'shop-frame', detail: 'shop-detail',
    scope: ['Survey and record of the existing building', 'Temporary props and careful strip-out', 'Wall repairs and new timber roof', 'Separate steel frame extension', 'Glazing, floors and arcade paving'],
    considerations: [['Two structures', 'The extension stands on its own, so old and new can move slightly without cracking each other.'], ['Props first', 'Arcade openings are propped before the roof load is changed.'], ['Breathable repairs', 'Old masonry holds moisture, so repair mortars and paints are chosen to let it out.'], ['Unknowns', 'Opening-up comes before pricing the parts nobody can see yet.']],
    method: [['Record', 'Measure and photograph the building, then open up small areas.'], ['Support', 'Prop the arcade and first floor.'], ['Repair', 'Consolidate walls, then replace the roof timbers and tiles.'], ['Extend', 'Build new foundations and erect the steel behind.'], ['Join', 'Bridge the gap with flashings and floor plates, then finish.']],
    materials: [['Repaired masonry', 'Arcade, front and side walls'], ['Timber and clay tile', 'New roof over the old building'], ['Structural steel', 'Extension frame'], ['Glass', 'Shopfronts and extension walls']],
    plan: { x: [0, 6, 12, 18], z: [0, 10, 11.5, 17, 22.5], note: 'Old building in front, new frame behind, with a narrow gap between them.' },
  },
];
export const categories = [...new Set(projects.map((p) => p.category))];
export const project = (slug: string) => projects.find((p) => p.slug === slug)!;
