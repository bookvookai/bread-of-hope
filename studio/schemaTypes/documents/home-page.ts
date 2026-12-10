import {HomeIcon} from '@sanity/icons/Home'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {THEME_ICONS} from '../constants'
import {pageSeo} from './give-page'

const heading = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: 'sectionCopy',
    group: 'sections',
    description,
    validation: (rule) => rule.required(),
  })

const words = (name: string, title: string, description?: string, rows = 1) =>
  defineField({
    name,
    title,
    type: rows > 1 ? 'text' : 'string',
    ...(rows > 1 ? {rows} : {}),
    description,
    validation: (rule) => rule.required(),
  })

const points = (description: string, max: number) =>
  defineField({
    name: 'points',
    title: 'Ticked points',
    type: 'array',
    description,
    of: [defineArrayMember({type: 'string'})],
    validation: (rule) => rule.max(max),
  })

export const homePage = defineType({
  name: 'homePage',
  title: 'Home page',
  description:
    'The words and photos on the home page. The campaigns, programmes, news, supporters, testimonials and impact numbers it shows are edited in their own sections.',
  type: 'document',
  icon: HomeIcon,
  groups: [
    {name: 'hero', title: 'Slideshow', default: true},
    {name: 'sections', title: 'Section headings'},
    {name: 'who', title: 'Who we serve'},
    {name: 'giving', title: 'Donate section'},
    {name: 'hopefull', title: 'HopeFull'},
    {name: 'settings', title: 'Settings'},
  ],
  fields: [
    defineField({
      name: 'hero',
      title: 'Slideshow',
      type: 'object',
      group: 'hero',
      description: 'The full-width slides at the top of the home page.',
      fields: [
        defineField({
          name: 'slides',
          title: 'Slides',
          type: 'array',
          description: 'One to five slides, shown in this order.',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'heroSlide',
              fields: [
                defineField({
                  name: 'layout',
                  title: 'Layout',
                  type: 'string',
                  options: {
                    list: [
                      {title: 'Headline on the left', value: 'standard'},
                      {title: 'One big word in the middle', value: 'spark'},
                    ],
                    layout: 'radio',
                  },
                  initialValue: 'standard',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'kicker',
                  title: 'Small lines above the word',
                  type: 'array',
                  description: 'For example “Every kind act towards” and “a child sparks”.',
                  of: [defineArrayMember({type: 'string'})],
                  hidden: ({parent}) => parent?.layout !== 'spark',
                  validation: (rule) => rule.max(3),
                }),
                defineField({
                  name: 'heading',
                  title: 'Headline',
                  type: 'string',
                  description: 'For the big-word layout, the one word itself, for example “Hope”.',
                  validation: (rule) => rule.required().max(80),
                }),
                defineField({
                  name: 'lead',
                  title: 'Sentence under the headline',
                  type: 'text',
                  rows: 2,
                  hidden: ({parent}) => parent?.layout === 'spark',
                }),
                defineField({
                  name: 'image',
                  title: 'Background photo',
                  type: 'contentImage',
                  description:
                    'A wide landscape photo, in normal colour: the website tints it teal. Keep the subject on the right, so the headline stays readable.',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'cta',
                  title: 'Button',
                  type: 'link',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'video',
                  title: 'Video',
                  type: 'youtubeVideo',
                  description: 'Optional. Adds a play button that opens the video.',
                }),
              ],
              preview: {
                select: {title: 'heading', subtitle: 'lead', media: 'image.asset'},
              },
            }),
          ],
          validation: (rule) => rule.required().min(1).max(5),
        }),
        defineField({
          name: 'interval',
          title: 'Seconds per slide',
          type: 'number',
          description: 'How long each slide shows before the next. 4 to 15.',
          initialValue: 7,
          validation: (rule) => rule.required().min(4).max(15),
        }),
        defineField({
          name: 'label',
          title: 'Slideshow name for screen readers',
          type: 'string',
          initialValue: 'Bread of Hope highlights',
          validation: (rule) => rule.required(),
        }),
      ],
    }),

    heading('stats', 'Impact numbers band', 'The label over the numbers band.'),
    heading(
      'whatWeDo',
      '“What we do” section',
      'Above the focus area cards (edit the cards under Focus areas).',
    ),
    heading(
      'urgent',
      'Campaigns section',
      'Above the carousel of live campaigns (edit them under Campaigns).',
    ),
    heading(
      'supporters',
      'Supporters strip',
      'The line above the moving supporter logos (edit them under Supporters).',
    ),
    heading(
      'testimonials',
      'Testimonials section',
      'Above the testimonials marked for the home page (edit them under Testimonials).',
    ),
    heading('programmes', 'Programmes section', 'Above the programmes carousel.'),
    heading('news', 'News section', 'Above the three latest news articles.'),

    defineField({
      name: 'whoWeServe',
      title: 'Who we serve',
      type: 'object',
      group: 'who',
      description: 'The photo with two icon features and a ticked list.',
      fields: [
        words('eyebrow', 'Small label'),
        words('heading', 'Heading'),
        words('body', 'Text', undefined, 4),
        defineField({
          name: 'image',
          title: 'Photo',
          type: 'contentImage',
          description: 'A portrait (upright) photo.',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'features',
          title: 'Icon features',
          type: 'array',
          description: 'Up to two.',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'feature',
              fields: [
                words('title', 'Title'),
                defineField({
                  name: 'themeIcon',
                  title: 'Icon',
                  type: 'string',
                  options: {list: THEME_ICONS},
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'tone',
                  title: 'Colour',
                  type: 'string',
                  options: {
                    list: [
                      {title: 'Teal', value: 'teal'},
                      {title: 'Violet', value: 'violet'},
                    ],
                    layout: 'radio',
                    direction: 'horizontal',
                  },
                  initialValue: 'teal',
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: {select: {title: 'title', subtitle: 'themeIcon'}},
            }),
          ],
          validation: (rule) => rule.max(2),
        }),
        points('Up to four short lines.', 4),
        defineField({
          name: 'cta',
          title: 'Button',
          type: 'link',
          validation: (rule) => rule.required(),
        }),
      ],
    }),

    defineField({
      name: 'giving',
      title: 'Donate section (“Become a Hope Giver”)',
      type: 'object',
      group: 'giving',
      description:
        'The donate form on the home page, beside a photo with the campaign’s progress. Gifts go straight to Stripe’s secure checkout for the campaign picked below; the amounts, minimum and monthly option come from that campaign’s Giving tab.',
      fields: [
        words('eyebrow', 'Small label'),
        words('heading', 'Heading'),
        words('body', 'Text', undefined, 2),
        defineField({
          name: 'campaign',
          title: 'Campaign',
          type: 'reference',
          to: [{type: 'campaign'}],
          description:
            'The campaign gifts from this form go to. Pick a live one; if it ends, the block is hidden until you choose another.',
          options: {filter: 'status == "active"'},
          validation: (rule) => rule.required(),
        }),
        words('imageHeading', 'Heading on the photo', 'For example “Help us serve more children”.'),
        defineField({
          name: 'image',
          title: 'Photo',
          type: 'contentImage',
          description: 'A portrait (upright) photo.',
          validation: (rule) => rule.required(),
        }),
      ],
    }),

    defineField({
      name: 'hopefull',
      title: 'HopeFull',
      type: 'object',
      group: 'hopefull',
      description: 'The HopeFull app section with its video.',
      fields: [
        words('eyebrow', 'Small label'),
        words('heading', 'Heading'),
        words('body', 'Text', undefined, 3),
        points('Short lines, for example “Rescue surplus food”.', 5),
        defineField({
          name: 'video',
          title: 'Video',
          type: 'object',
          fields: [
            defineField({
              name: 'youtube',
              title: 'YouTube video',
              type: 'youtubeVideo',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'poster',
              title: 'Cover photo',
              type: 'contentImage',
              description: 'Shown until the video is played.',
              validation: (rule) => rule.required(),
            }),
          ],
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'cta',
          title: 'Button',
          type: 'link',
          validation: (rule) => rule.required(),
        }),
      ],
    }),

    pageSeo,
  ],
  preview: {prepare: () => ({title: 'Home page', subtitle: '/'})},
})
