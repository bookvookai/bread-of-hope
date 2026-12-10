import {SearchIcon} from '@sanity/icons/Search'
import {defineField, defineType} from 'sanity'

export const seo = defineType({
  name: 'seo',
  title: 'Search and sharing',
  type: 'object',
  icon: SearchIcon,
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'title',
      title: 'Search title',
      type: 'string',
      description:
        'The title shown in Google results and when the page is shared. Leave empty to use the page title. Up to 70 characters.',
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: 'description',
      title: 'Search description',
      type: 'text',
      rows: 3,
      description:
        'One or two sentences shown under the title in Google results and link previews. Up to 170 characters.',
      validation: (rule) => rule.max(170),
    }),
  ],
})
