import {UsersIcon} from '@sanity/icons/Users'
import {defineField, defineType} from 'sanity'

export const partner = defineType({
  name: 'partner',
  title: 'Supporter',
  description: 'An organisation or company whose logo appears in the home page’s supporters strip.',
  type: 'document',
  icon: UsersIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'contentImage',
      description: 'A PNG or SVG with a white or transparent background works best.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'url',
      title: 'Website',
      type: 'url',
      description: 'Optional.',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'tier',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          {title: 'Organisation', value: 'organization'},
          {title: 'Company', value: 'corporate'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'organization',
      validation: (rule) => rule.required(),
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
  preview: {select: {title: 'name', subtitle: 'url', media: 'logo.asset'}},
})
