import { services } from './services';
// Choices used by the enquiry and quotation forms. Budget bands are neutral ranges, not prices.
export const projectTypes: [string, string][] = [...services.map((s): [string, string] => [s.slug, s.short]), ['other', 'Something else']];
export const propertyTypes = ['Bare land', 'Land with an existing building', 'Occupied building', 'Unit within a larger building', 'Not sure yet'];
export const projectStatus = ['Just an idea', 'Land or building secured', 'Drawings in progress', 'Drawings complete', 'Approvals received', 'Work already started'];
export const budgets = ['Under LKR 10 million', 'LKR 10 to 25 million', 'LKR 25 to 50 million', 'LKR 50 to 100 million', 'LKR 100 to 250 million', 'Over LKR 250 million', 'Not decided yet'];
export const timelines = ['As soon as possible', 'Within 3 months', 'In 3 to 6 months', 'In 6 to 12 months', 'More than a year away', 'Not decided yet'];
export const needs = ['New construction', 'Extension or alteration', 'Structural works', 'Roofing and waterproofing', 'External works and drainage', 'Finishes', 'Project management', 'Not sure yet'];
