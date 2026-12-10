import {CommentIcon} from '@sanity/icons/Comment'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {TESTIMONIAL_CONTEXTS, TESTIMONIAL_PAGES} from '../constants'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  description: 'A quote from a volunteer, partner, donor or someone we serve.',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 6,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'Who said it. Leave empty to show “Anonymous”.',
    }),
    defineField({
      name: 'descriptor',
      title: 'Role',
      type: 'string',
      description: 'Optional. For example “Volunteer and State Coordinator”.',
    }),
    defineField({
      name: 'photo',
      title: 'Photo',
      type: 'contentImage',
      description: 'Optional. A head-and-shoulders photo.',
    }),
    defineField({
      name: 'context',
      title: 'They are a',
      type: 'string',
      options: {list: TESTIMONIAL_CONTEXTS},
      initialValue: 'volunteer',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'featuredOn',
      title: 'Show on',
      type: 'array',
      description: 'The pages this quote appears on.',
      of: [defineArrayMember({type: 'string'})],
      options: {list: TESTIMONIAL_PAGES},
    }),
  ],
  preview: {
    select: {title: 'name', subtitle: 'quote', media: 'photo.asset'},
    prepare: ({title, subtitle, media}) => ({title: title || 'Anonymous', subtitle, media}),
  },
})
