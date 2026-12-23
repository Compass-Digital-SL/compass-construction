// Business details. Anything set to null shows on the site as "To be added".
export const site = {
  name: 'Compass Construction',
  url: 'https://compass-construction-phi.vercel.app',
  tagline: 'Built on precision, engineered to last',
  description: 'Compass Construction is a construction and engineering company concept for Sri Lanka: homes, commercial and industrial buildings, civil works and renovation.',
  region: 'Sri Lanka',
  email: null as string | null,
  phone: null as string | null,
  whatsapp: null as string | null, // digits only with country code, for example 94XXXXXXXXX
  address: null as string | null,
  profile: null as string | null,  // path to a real company profile PDF in public/
  social: [
    { name: 'LinkedIn', url: null as string | null },
    { name: 'Facebook', url: null as string | null },
    { name: 'Instagram', url: null as string | null },
  ],
};

export const nav = [
  ['Home', '/'], ['About Us', '/about/'], ['Services', '/services/'],
  ['Projects', '/projects/'], ['Our Approach', '/approach/'], ['Contact', '/contact/'],
] as const;
