import type { ImageName } from './images';
// The service list is a proposal: the repository held no business information to confirm it against.
// Remove, add or edit entries here. Pages, menus and forms follow.
export interface Service { slug: string; name: string; short: string; line: string; intro: string; photo: ImageName; model: ImageName; capabilities: [string, string][]; benefits: string[]; boundary: string; projects: string[]; title: string; description: string }

export const services: Service[] = [
  {
    slug: 'residential', name: 'Residential construction', short: 'Residential', line: 'Houses, apartments and small residential developments, from the first line on the ground to the last door.',
    intro: 'A home is the most closely inspected building anyone commissions. We plan the structure, the wet areas and the finishes together, so the work people see is not fighting the work they cannot.',
    photo: 'house-check', model: 'house-main',
    capabilities: [['Houses', 'New single and two-storey homes, built to drawings prepared by your architect and engineer.'], ['Apartments', 'Multi-storey residential blocks with repeated floors, shared stairs and services.'], ['Structure and envelope', 'Foundations, frame, blockwork, roof and waterproofing, coordinated as one sequence.'], ['Finishes and external works', 'Plaster, floors, joinery fixing, boundary walls, paving and drainage.']],
    benefits: ['One team responsible from setting out to handover', 'Decisions on finishes asked for before they hold up the site', 'Work that will be covered up is checked and photographed first'],
    boundary: 'Architectural and structural design come from your own consultants unless agreed otherwise in writing.', projects: ['courtyard-house', 'stepped-apartments'],
    title: 'Residential construction in Sri Lanka', description: 'House and apartment construction: foundations, frame, blockwork, roofing, finishes and external works, coordinated by one team.',
  },
  {
    slug: 'commercial', name: 'Commercial construction', short: 'Commercial', line: 'Offices, shops and business premises, planned around the day they need to open.',
    intro: 'Commercial buildings earn their keep once people are inside. We work back from the use of each floor, so structure, services routes and access are settled before walls close them in.',
    photo: 'site-frame', model: 'office-main',
    capabilities: [['Office buildings', 'Framed buildings with regular bays, cores and floors that can be fitted out in stages.'], ['Retail and mixed premises', 'Shop floors, frontages, loading and customer access.'], ['Facade and roof works', 'Coordination of glazing, screens, cladding and waterproofing with the frame.'], ['Work beside occupied buildings', 'Access, noise and delivery times agreed with neighbours and tenants first.']],
    benefits: ['Floors released in an agreed order for fit-out', 'Service openings coordinated before concrete is placed', 'Regular written progress against the agreed programme'],
    boundary: 'Tenant fit-out and specialist systems are priced separately once their scope is known.', projects: ['five-bay-offices'],
    title: 'Commercial construction for offices and shops', description: 'Construction of offices, retail space and business premises: frame, facade coordination, services openings and phased handover.',
  },
  {
    slug: 'industrial', name: 'Industrial construction', short: 'Industrial', line: 'Warehouses, workshops and factory buildings with clear floors and sound slabs.',
    intro: 'In an industrial building the floor, the clear height and the doors decide whether it works. We start from what moves through the space and build the frame and the slab around it.',
    photo: 'stair', model: 'shed-main',
    capabilities: [['Warehouses and stores', 'Portal-framed and concrete-framed buildings with wide, unobstructed bays.'], ['Workshops and factories', 'Buildings planned around equipment positions, access and ventilation.'], ['Ground slabs', 'Sub-base, reinforcement, joints and curing planned as a sequence of pours.'], ['Yards and loading areas', 'Hardstanding, drainage, ramps and vehicle routes.']],
    benefits: ['Equipment and vehicle needs captured before the grid is fixed', 'Steelwork, cladding and slab sequenced to keep the site clear', 'Yard drainage treated as part of the building, not an extra'],
    boundary: 'Process equipment, cranes and specialist floor coatings are supplied and certified by others.', projects: ['long-span-warehouse'],
    title: 'Industrial construction: warehouses and workshops', description: 'Warehouse, workshop and factory construction: portal frames, ground slabs, cladding, yards and loading areas.',
  },
  {
    slug: 'civil-works', name: 'Civil engineering works', short: 'Civil works', line: 'Access roads, drainage, retaining structures and the ground that everything else depends on.',
    intro: 'Water and soil cause more trouble than anything above them. We deal with levels, drainage and retention early, because they are hard to correct once a building is standing on them.',
    photo: 'pipes', model: 'road-main',
    capabilities: [['Roads and access', 'Formation, sub-base, surfacing, kerbs and edge protection for private and site access.'], ['Drainage', 'Open drains, pipes, chambers and culverts laid to the design levels.'], ['Retaining structures', 'Reinforced concrete walls, backfill and weep holes built to the engineer’s design.'], ['Site development', 'Clearance, cut and fill, platforms, boundary works and service trenches.']],
    benefits: ['Levels checked before, during and after each layer', 'Drainage kept working while the site is still open', 'Records of what is buried, and where'],
    boundary: 'Geotechnical investigation and structural design are carried out by appointed specialists.', projects: ['hillside-access-road'],
    title: 'Civil engineering works: roads, drainage and retaining walls', description: 'Civil works in Sri Lanka: access roads, drainage, culverts, retaining structures and site development built to design levels.',
  },
  {
    slug: 'renovation', name: 'Renovation and refurbishment', short: 'Renovation', line: 'Extensions, upgrades and structural improvements to buildings worth keeping.',
    intro: 'An existing building always holds a surprise. We open up and record first, agree what stays, and only then set a sequence, so discoveries change the plan before they change the cost.',
    photo: 'old-room', model: 'shop-main',
    capabilities: [['Extensions', 'New floors, wings and roofs joined carefully to what is there.'], ['Building upgrades', 'Roofs, floors, windows, wet areas and services renewed.'], ['Structural improvements', 'Strengthening and new openings carried out to an engineer’s details.'], ['Commercial renovation', 'Phased work that lets part of a building stay in use where it is safe.']],
    benefits: ['A record of the existing building before work begins', 'Temporary supports planned, not improvised', 'Clear agreement on what is kept, repaired and replaced'],
    boundary: 'Work to protected or listed buildings needs approvals that the owner’s consultants lead.', projects: ['shophouse-renewal'],
    title: 'Building renovation and refurbishment', description: 'Extensions, upgrades and structural improvements for houses and commercial buildings, starting with a record of what is there.',
  },
  {
    slug: 'project-management', name: 'Construction project management', short: 'Project management', line: 'Planning, coordination, quality monitoring and reporting across the whole build.',
    intro: 'Good sites are quiet because someone has already thought about next week. We plan the sequence, line up people and materials, check the work and tell you plainly where things stand.',
    photo: 'plans', model: 'stage-4',
    capabilities: [['Project planning', 'A sequence of activities with the decisions and approvals each one depends on.'], ['Resource coordination', 'Labour, plant, suppliers and subcontractors arranged around that sequence.'], ['Quality monitoring', 'Inspection points agreed in advance and recorded as they are passed.'], ['Progress reporting', 'What was done, what is next and what needs your decision.']],
    benefits: ['One point of contact for site questions', 'Changes priced and agreed in writing before they are built', 'Problems raised while there is still time to act'],
    boundary: 'Cost figures in our reports track the agreed scope. Independent quantity surveying is a separate appointment.', projects: ['five-bay-offices', 'long-span-warehouse'],
    title: 'Construction project management', description: 'Construction planning, resource coordination, quality monitoring and plain progress reporting for building projects in Sri Lanka.',
  },
];

// Not offered on the site until the business confirms them.
export const askFirst = ['Architectural design', 'Structural design and engineering sign-off', 'Design and build contracts', 'Independent quantity surveying'];
export const service = (slug: string) => services.find((s) => s.slug === slug)!;
