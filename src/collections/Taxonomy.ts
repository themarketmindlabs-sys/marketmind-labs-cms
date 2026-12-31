import type { CollectionConfig } from 'payload'
import { adminOrEditor, canWriteContent } from '../access'
import { slugField } from '../fields'
import { revalidateCollection } from '../hooks/revalidate'

const taxonomy = (slug: 'categories' | 'tags', singular: string, plural: string, base: string): CollectionConfig => ({
  slug,
  labels: { singular, plural },
  admin: { useAsTitle: 'title', group: 'Insights (Blog)' },
  access: { read: () => true, create: canWriteContent, update: adminOrEditor, delete: adminOrEditor },
  hooks: { afterChange: [revalidateCollection(base, ['/insights'])] },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    ...(slug === 'categories' ? [{ name: 'description', type: 'textarea' as const }] : []),
  ],
})

export const Categories = taxonomy('categories', 'Category', 'Categories', '/insights/category')
export const Tags = taxonomy('tags', 'Tag', 'Tags', '/insights/tag')
