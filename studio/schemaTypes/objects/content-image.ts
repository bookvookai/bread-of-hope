import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'

export const contentImage = defineType({
  name: 'contentImage',
  title: 'Image',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'asset',
      title: 'Image',
      type: 'image',
      description:
        'Upload a high-resolution photo (at least 1600px wide works well). Use the hotspot tool to keep the important part, such as faces, in view when the image is cropped. Remove location data from photos of children before uploading.',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      description:
        'Describe what the image shows for people using screen readers, for example “Children sharing breakfast at a Hope Meal outreach”. Required for accessibility and search engines.',
      validation: (rule) => rule.required().max(200),
    }),
    // Kept from the old content so the website can lay the image out the
    // same way. Not something editors need to change.
    defineField({name: 'slot', type: 'string', hidden: true}),
    defineField({name: 'aspect', type: 'string', hidden: true}),
    defineField({name: 'kind', type: 'string', hidden: true}),
  ],
  preview: {
    select: {title: 'alt', media: 'asset'},
    prepare: ({title, media}) => ({title: title || 'Missing alternative text', media}),
  },
})
