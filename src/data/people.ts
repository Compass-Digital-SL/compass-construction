// Replace null with real details. Set photo to a file name in src/assets/photos.
export interface Person { role: string; does: string; name: string | null; bio: string | null; qualifications: string | null }
export const team: Person[] = [
  { role: 'Managing director', does: 'Responsible for the company and its commitments', name: null, bio: null, qualifications: null },
  { role: 'Project manager', does: 'Your main contact from planning to handover', name: null, bio: null, qualifications: null },
  { role: 'Site engineer', does: 'Setting out, technical coordination and inspections', name: null, bio: null, qualifications: null },
  { role: 'Safety and quality lead', does: 'Site safety, inspection records and defects', name: null, bio: null, qualifications: null },
];
// Real testimonials only, each with permission: { quote, name, project }
export const testimonials: { quote: string; name: string; project: string }[] = [];
