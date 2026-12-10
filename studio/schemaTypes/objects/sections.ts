import {defineField, defineType} from 'sanity'

/** The large banner at the top of a page. */
export const pageHero = defineType({
  name: 'pageHero',
  title: 'Page banner',
  type: 'object',
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Small label',
      type: 'string',
      description: 'Optional. The short uppercase line above the title.',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'The large heading on the banner.',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'intro',
      title: 'Intro',
      type: 'text',
      rows: 2,
      description: 'Optional. One sentence under the title.',
      validation: (rule) => rule.max(220),
    }),
    defineField({
      name: 'image',
      title: 'Background photo',
      type: 'contentImage',
      description: 'The photo behind the banner. A wide landscape photo works best.',
    }),
  ],
})

/** A section's heading, small label and intro text. */
export const sectionCopy = defineType({
  name: 'sectionCopy',
  title: 'Section heading',
  type: 'object',
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Small label',
      type: 'string',
      description: 'Optional. The short uppercase line above the heading.',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: 'body',
      title: 'Intro text',
      type: 'text',
      rows: 3,
      description: 'Optional. A short paragraph under the heading.',
    }),
  ],
})

/** The closing “call to action” band with one or two buttons. */
export const ctaBlock = defineType({
  name: 'ctaBlock',
  title: 'Call to action',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Small label', type: 'string'}),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (rule) => rule.required().max(100),
    }),
    defineField({name: 'body', title: 'Text', type: 'text', rows: 3}),
    defineField({
      name: 'primary',
      title: 'Main button',
      type: 'link',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'secondary',
      title: 'Second button',
      type: 'link',
      description: 'Optional.',
    }),
  ],
})
