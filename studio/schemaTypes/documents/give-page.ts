import {HeartFilledIcon} from '@sanity/icons/HeartFilled'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {ICONS, TILE_TONES} from '../constants'

const pageSeo = defineField({
  name: 'seo',
  title: 'Search and sharing',
  type: 'object',
  group: 'settings',
  fields: [
    defineField({
      name: 'title',
      title: 'Search title',
      type: 'string',
      description: 'The title in Google results and link previews. Up to 70 characters.',
      validation: (rule) => rule.required().max(70),
    }),
    defineField({
      name: 'description',
      title: 'Search description',
      type: 'text',
      rows: 3,
      description:
        'One or two sentences for Google results and link previews. 50 to 170 characters.',
      validation: (rule) => rule.required().min(50).max(170),
    }),
  ],
})

export const givePage = defineType({
  name: 'givePage',
  title: 'Give page',
  description:
    'The Give page (/give): ways to give, the live campaigns, offline giving and questions. Campaigns are listed automatically; edit them under Campaigns.',
  type: 'document',
  icon: HeartFilledIcon,
  groups: [
    {name: 'top', title: 'Banner and ways to give', default: true},
    {name: 'campaigns', title: 'Campaign sections'},
    {name: 'offline', title: 'Offline giving'},
    {name: 'faq', title: 'Questions and closing'},
    {name: 'settings', title: 'Settings'},
  ],
  fields: [
    defineField({
      name: 'hero',
      title: 'Page banner',
      type: 'pageHero',
      group: 'top',
      description:
        'The banner at the top of the page. Its photo is also used on the Donate, Thank you and donor pages.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'ways',
      title: 'Ways to give',
      type: 'object',
      group: 'top',
      description: 'The photo collage with the ticked list of ways to help.',
      fields: [
        defineField({name: 'eyebrow', title: 'Small label', type: 'string'}),
        defineField({
          name: 'heading',
          title: 'Heading',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
        defineField({name: 'body', title: 'Intro text', type: 'text', rows: 3}),
        defineField({
          name: 'collage',
          title: 'Tall photo',
          type: 'contentImage',
          description: 'The large portrait photo in the collage.',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'square',
          title: 'Small photo',
          type: 'contentImage',
          description: 'The smaller square photo overlapping it.',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'items',
          title: 'Ways',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'way',
              fields: [
                defineField({
                  name: 'title',
                  title: 'Title',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'body',
                  title: 'Text',
                  type: 'text',
                  rows: 2,
                  validation: (rule) => rule.required(),
                }),
                defineField({name: 'link', title: 'Link', type: 'link', description: 'Optional.'}),
              ],
              preview: {select: {title: 'title', subtitle: 'body'}},
            }),
          ],
          validation: (rule) => rule.min(1).max(5),
        }),
      ],
    }),
    defineField({
      name: 'causes',
      title: 'Live campaigns section',
      type: 'sectionCopy',
      group: 'campaigns',
      description: 'The heading above the grid of live campaigns.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'ended',
      title: 'Past campaigns section',
      type: 'sectionCopy',
      group: 'campaigns',
      description: 'The heading above the smaller list of ended campaigns.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'saveLives',
      title: '“Save more lives” section',
      type: 'object',
      group: 'campaigns',
      description: 'The quote with the four coloured tiles.',
      fields: [
        defineField({name: 'eyebrow', title: 'Small label', type: 'string'}),
        defineField({
          name: 'heading',
          title: 'Heading',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
        defineField({name: 'body', title: 'Quote', type: 'text', rows: 3}),
        defineField({
          name: 'tiles',
          title: 'Tiles',
          type: 'array',
          description: 'Exactly four tiles, in order.',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'tile',
              fields: [
                defineField({
                  name: 'title',
                  title: 'Title',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'subtitle',
                  title: 'Subtitle',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'href',
                  title: 'Link destination',
                  type: 'string',
                  description: 'A page on this site, for example “/get-involved/volunteer”.',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'icon',
                  title: 'Icon',
                  type: 'string',
                  options: {list: ICONS},
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'tone',
                  title: 'Colour',
                  type: 'string',
                  options: {list: TILE_TONES, layout: 'radio', direction: 'horizontal'},
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: {select: {title: 'title', subtitle: 'subtitle'}},
            }),
          ],
          validation: (rule) => rule.required().length(4),
        }),
      ],
    }),
    defineField({
      name: 'offline',
      title: 'Offline giving',
      type: 'object',
      group: 'offline',
      description: 'Cheques, bank transfers and other ways to give outside the website.',
      fields: [
        defineField({name: 'eyebrow', title: 'Small label', type: 'string'}),
        defineField({
          name: 'heading',
          title: 'Heading',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
        defineField({name: 'body', title: 'Intro text', type: 'text', rows: 3}),
        defineField({
          name: 'items',
          title: 'Ways',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'offlineWay',
              fields: [
                defineField({
                  name: 'title',
                  title: 'Title',
                  type: 'string',
                  description: 'For example “By cheque”.',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'icon',
                  title: 'Icon',
                  type: 'string',
                  options: {list: ICONS},
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'lines',
                  title: 'Details',
                  type: 'array',
                  description:
                    'One line each, for example “Pay to: Bread of Hope Inc.” then the address. Bank details are shown exactly as typed.',
                  of: [defineArrayMember({type: 'string'})],
                  validation: (rule) => rule.required().min(1),
                }),
                defineField({
                  name: 'note',
                  title: 'Small note',
                  type: 'string',
                  description: 'Optional.',
                }),
              ],
              preview: {select: {title: 'title', subtitle: 'lines.0'}},
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'faq',
      title: 'Questions',
      type: 'object',
      group: 'faq',
      fields: [
        defineField({name: 'eyebrow', title: 'Small label', type: 'string'}),
        defineField({
          name: 'heading',
          title: 'Heading',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
        defineField({name: 'body', title: 'Intro text', type: 'text', rows: 3}),
        defineField({
          name: 'items',
          title: 'Questions',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'question',
              fields: [
                defineField({
                  name: 'question',
                  title: 'Question',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'answer',
                  title: 'Answer',
                  type: 'text',
                  rows: 4,
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: {select: {title: 'question', subtitle: 'answer'}},
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'cta',
      title: 'Closing call to action',
      type: 'ctaBlock',
      group: 'faq',
      description: 'The coloured band at the bottom of the page.',
      validation: (rule) => rule.required(),
    }),
    pageSeo,
  ],
  preview: {prepare: () => ({title: 'Give page', subtitle: '/give'})},
})

export {pageSeo}
