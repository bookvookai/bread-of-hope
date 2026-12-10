import {TargetIcon} from '@sanity/icons/Target'
import {defineField, defineType} from 'sanity'
import {ICONS} from '../constants'

export const focusArea = defineType({
  name: 'focusArea',
  title: 'Focus area',
  description: 'A card in the home page’s “What we do” carousel, such as Healthcare or Education.',
  type: 'document',
  icon: TargetIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'blurb',
      title: 'Text',
      type: 'text',
      rows: 2,
      description: 'One sentence.',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'icon',
      title: 'Icon',
      type: 'string',
      options: {list: ICONS},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Photo',
      type: 'contentImage',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      title: 'Link destination',
      type: 'string',
      description: 'Optional. A page on this site, for example “/programs/techxcite”.',
      validation: (rule) =>
        rule.custom((value) =>
          !value || value.startsWith('/') ? true : 'Start with “/”, for example “/programs”.',
        ),
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      description: 'Lower numbers appear first.',
      initialValue: 100,
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  orderings: [{title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'blurb', media: 'image.asset'}},
})
