/**
 * Lightweight template metadata shared between Server Components, sitemap,
 * and client template pickers without bundling full PDF schemas.
 */
export const templateMetadata = {
  invoice: {
    id: 'invoice',
    name: 'Invoice',
    description: 'Professional invoice template with itemized billing',
  },
  report: {
    id: 'report',
    name: 'Business Report',
    description: 'Formal report template with sections and headings',
  },
  contract: {
    id: 'contract',
    name: 'Service Contract',
    description: 'Professional service agreement with signature blocks',
  },
  certificate: {
    id: 'certificate',
    name: 'Certificate',
    description: 'Award or completion certificate with elegant design',
  },
  letterhead: {
    id: 'letterhead',
    name: 'Business Letter',
    description: 'Professional letterhead with company branding',
  },
} as const;

export type TemplateName = keyof typeof templateMetadata;

export const templateIds = Object.keys(templateMetadata) as TemplateName[];
