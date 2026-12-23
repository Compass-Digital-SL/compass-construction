import type { ImageName } from './images';
export const stages: { name: string; line: string; does: string[]; you: string; image: ImageName }[] = [
  { name: 'Understand', line: 'We begin with the client’s requirements, the site conditions, the scope and what the project has to achieve.', does: ['Visit the site and note access, levels and services', 'Read the drawings and reports that already exist', 'List what is still unknown'], you: 'Tell us what the building is for, and what must not go wrong.', image: 'stage-1' },
  { name: 'Plan', line: 'The scope becomes a sequence, with a schedule, the resources it needs and the costs it affects.', does: ['Break the work into activities and dependencies', 'Prepare a programme and a priced scope', 'Agree how changes will be handled'], you: 'Approve the scope and programme before work starts.', image: 'stage-2' },
  { name: 'Prepare', line: 'Drawings, approvals, procurement and the site itself are made ready where they apply.', does: ['Coordinate working drawings with your consultants', 'Order long-lead materials', 'Set out, excavate and build foundations'], you: 'Confirm approvals and finish choices that affect early work.', image: 'stage-3' },
  { name: 'Build', line: 'The construction work goes ahead with supervision and daily coordination on site.', does: ['Run the site to a short-term plan', 'Check work before it is covered', 'Report progress and decisions due'], you: 'Walk the site with us and decide what we bring to you.', image: 'stage-4' },
  { name: 'Inspect', line: 'Workmanship, progress and quality are reviewed against the requirements agreed for the project.', does: ['Inspect floor by floor and trade by trade', 'List defects with a place, an owner and a date', 'Recheck once they are corrected'], you: 'Join the inspections and add to the list.', image: 'stage-5' },
  { name: 'Handover', line: 'The agreed scope is completed, documents are collected and the building is passed to its owner.', does: ['Test and demonstrate installed systems', 'Hand over drawings, records and guarantees received', 'Agree how later defects are reported'], you: 'Receive the keys, the records and a named contact.', image: 'stage-6' },
];

// Rows of the delivery chart: start and end are stage numbers.
export const delivery: { name: string; text: string; from: number; to: number }[] = [
  { name: 'Scheduling', text: 'A programme shows what depends on what, and is updated when things change.', from: 2, to: 6 },
  { name: 'Cost awareness', text: 'Changes are priced and agreed in writing before they are built.', from: 1, to: 6 },
  { name: 'Suppliers', text: 'Materials with long lead times are ordered against the programme, not in a hurry.', from: 2, to: 5 },
  { name: 'People and plant', text: 'Trades, supervisors and equipment are booked around the sequence.', from: 3, to: 5 },
  { name: 'Quality monitoring', text: 'Inspection points are set in advance and recorded as they are passed.', from: 3, to: 6 },
  { name: 'Communication', text: 'One contact, regular written updates and a list of decisions due.', from: 1, to: 6 },
];

export const quality: [string, string][] = [
  ['Workmanship', 'Trades work to agreed samples and drawings, and the first area finished sets the standard for the rest.'],
  ['Quality inspections', 'Reinforcement, waterproofing and services are inspected before they are covered.'],
  ['Site safety', 'Access, edge protection, protective equipment and housekeeping are part of the daily plan.'],
  ['Risk awareness', 'Each new activity starts with a short talk about what could go wrong and how to prevent it.'],
  ['Material handling', 'Cement stays dry, steel stays off the ground, and deliveries are checked when they arrive.'],
  ['Documentation', 'Drawings in use are the current revision, and site records are kept where people can find them.'],
  ['Supervision', 'A named supervisor is responsible for each area of work.'],
];

export const values: [string, string][] = [
  ['Engineering-led thinking', 'We ask how it stands up, drains and gets built before we ask how it looks in a photograph.'],
  ['Practical planning', 'A plan is useful if a site supervisor can work from it on Monday morning.'],
  ['Clear communication', 'Plain updates, including the inconvenient ones.'],
  ['Responsible execution', 'We say no to work we should not take on, and stop work that is not safe.'],
  ['Quality-focused workmanship', 'The parts that will be hidden get the same care as the parts that will not.'],
  ['Professional coordination', 'Architects, engineers, trades and suppliers work from the same information.'],
];

// Numbers match the circles on the section drawing.
export const engineering: [string, string][] = [
  ['Setting out and levels', 'Grid lines, datums and tolerances fixed on site and checked again before each pour.'],
  ['Foundations and groundworks', 'Excavation, inspection of the ground, pads, ground beams and backfill.'],
  ['Reinforced concrete frames', 'Formwork, reinforcement, concrete placing and curing, planned floor by floor.'],
  ['Structural steelwork', 'Coordination of fabrication drawings, holding-down bolts, erection and bracing.'],
  ['Drainage and access', 'Falls, pipes, chambers, kerbs and surfacing built to the design levels.'],
  ['Building services coordination', 'Openings, risers and ceiling space agreed before structure closes them off.'],
];

export const materials: { name: string; text: string; image: ImageName }[] = [
  { name: 'Reinforced concrete', text: 'Strong in compression, with steel to carry tension. Its quality depends on cover, compaction and curing.', image: 'concrete' },
  { name: 'Structural steel', text: 'Long spans and quick erection. It needs accurate connections, bracing, and protection from corrosion and fire.', image: 'shed-detail' },
  { name: 'Masonry', text: 'Block and brick for walls and infill. Good bonding, movement joints and dry storage prevent most cracks.', image: 'masonry' },
  { name: 'Roofing systems', text: 'Clay tile, metal sheet or a waterproofed slab. Falls, laps and flashings matter more than the sheet itself.', image: 'shop-detail' },
  { name: 'Precast elements', text: 'Units cast away from the site under controlled conditions. Lifting, bearings and joints are planned first.', image: 'precast' },
  { name: 'Finishing materials', text: 'Render, screens, tiles and paint. They only last as long as the surface behind them stays sound and dry.', image: 'flats-detail' },
];
