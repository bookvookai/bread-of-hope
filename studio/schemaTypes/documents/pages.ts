import {CalendarIcon} from '@sanity/icons/Calendar'
import {CaseIcon} from '@sanity/icons/Case'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {ImagesIcon} from '@sanity/icons/Images'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {TrendUpwardIcon} from '@sanity/icons/TrendUpward'
import {UsersIcon} from '@sanity/icons/Users'
import {UserIcon} from '@sanity/icons/User'
import type {ComponentType} from 'react'
import {defineArrayMember, defineField, defineType, type FieldDefinition} from 'sanity'
import {cta, icon, line, lines, para, photo, posterVideo, section} from '../fields'
import {pageSeo} from './give-page'

/**
 * The fixed pages. Each is one document opened from the sidebar. Lists on
 * them (team, programmes, news, events, jobs, supporters, testimonials,
 * impact numbers) are edited in their own sections.
 */
const page = ({
  name,
  title,
  path,
  icon: Icon,
  description,
  fields,
}: {
  name: string
  title: string
  path: string
  icon: ComponentType
  description: string
  fields: FieldDefinition[]
}) =>
  defineType({
    name,
    title,
    description,
    type: 'document',
    icon: Icon,
    fields: [
      defineField({
        name: 'hero',
        title: 'Page banner',
        type: 'pageHero',
        description: 'The banner at the top of the page.',
        validation: (rule) => rule.required(),
      }),
      ...fields,
      {...pageSeo, group: undefined},
    ],
    preview: {prepare: () => ({title, subtitle: path})},
  })

/** A heading with a list of items. */
const list = (
  name: string,
  title: string,
  itemName: string,
  itemFields: FieldDefinition[],
  o: {description?: string; eyebrow?: boolean; body?: boolean} = {},
) =>
  defineField({
    name,
    title,
    type: 'object',
    description: o.description,
    fields: [
      ...(o.eyebrow ? [line('eyebrow', 'Small label', {optional: true})] : []),
      line('heading', 'Heading'),
      ...(o.body ? [para('body', 'Text')] : []),
      defineField({
        name: 'items',
        title: 'Items',
        type: 'array',
        of: [
          defineArrayMember({
            type: 'object',
            name: itemName,
            fields: itemFields,
            preview: {select: {title: 'title', subtitle: 'body'}},
          }),
        ],
      }),
    ],
  })

/** Text beside a photo, with ticked points. */
const feature = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: 'object',
    description,
    fields: [
      line('eyebrow', 'Small label', {optional: true}),
      line('heading', 'Heading'),
      para('body', 'Text', {rows: 4}),
      lines('points', 'Ticked points'),
      photo('image', 'Photo'),
    ],
  })

export const aboutPage = page({
  name: 'aboutPage',
  title: 'About page',
  path: '/about',
  icon: InfoOutlineIcon,
  description:
    'The About page: who Bread of Hope is, the mission, vision and story, values and the team. Team members are edited under People; supporters and testimonials in their own sections.',
  fields: [
    defineField({
      name: 'intro',
      title: 'Introduction',
      type: 'object',
      description: 'The heading and text beside the photo collage.',
      fields: [
        line('eyebrow', 'Small label', {optional: true}),
        line('heading', 'Heading'),
        para('body', 'Text', {rows: 4, optional: true}),
        defineField({
          name: 'highlights',
          title: 'Ticked links',
          type: 'array',
          description: 'Up to two, for example “Donate to Children”.',
          of: [defineArrayMember({type: 'link'})],
          validation: (rule) => rule.max(2),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    photo('collageImage', 'Collage: tall photo'),
    photo('storyImage', 'Collage: small photo'),
    para('mission', 'Our mission'),
    para('vision', 'Our vision'),
    para('story', 'Our story', {rows: 6}),
    posterVideo('video', 'Video'),
    line('partnersLabel', 'Supporter logos name for screen readers', {
      description: 'Not shown on the page; read out by screen readers.',
    }),
    list('values', 'Our values', 'value', [line('title', 'Value'), icon()], {eyebrow: true}),
    section('team', 'Team section', {description: 'Above the team (edit people under People).'}),
    section('testimonials', 'Testimonials section'),
    cta(),
  ],
})

export const contactPage = page({
  name: 'contactPage',
  title: 'Contact page',
  path: '/contact',
  icon: EnvelopeIcon,
  description:
    'The Contact page. The email addresses, phone numbers, address and map location come from Site settings.',
  fields: [
    section('intro', 'Contact details section'),
    section('form', 'Message section'),
    defineField({
      name: 'map',
      title: 'Map',
      type: 'object',
      fields: [
        line('heading', 'Heading', {description: 'For example “Find us in Beavercreek, Ohio”.'}),
      ],
      validation: (rule) => rule.required(),
    }),
  ],
})

export const galleryPage = page({
  name: 'galleryPage',
  title: 'Gallery page',
  path: '/gallery',
  icon: ImagesIcon,
  description: 'The words on the Gallery page. The photos are edited under Gallery.',
  fields: [
    section('intro', 'Gallery heading', {
      description: 'Read out by screen readers above the photos.',
    }),
    cta(),
  ],
})

export const careersPage = page({
  name: 'careersPage',
  title: 'Careers page',
  path: '/careers',
  icon: CaseIcon,
  description: 'The Careers page. The roles themselves are edited under Jobs.',
  fields: [
    section('intro', 'Open roles section'),
    para('noOpenings', 'When there are no open roles', {
      description: 'Shown instead of the list when no job is open.',
    }),
    section('testimonials', 'Testimonials section'),
    cta(),
  ],
})

export const impactPage = page({
  name: 'impactPage',
  title: 'Impact page',
  path: '/impact',
  icon: TrendUpwardIcon,
  description:
    'The Impact page. The numbers are edited under Impact numbers, and the stories under Testimonials.',
  fields: [
    section('intro', 'Introduction'),
    section('stats', 'Numbers section'),
    defineField({
      name: 'actions',
      title: '“Get involved” tiles',
      type: 'object',
      fields: [
        line('heading', 'Heading'),
        defineField({
          name: 'tiles',
          title: 'Tiles',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'tile',
              fields: [
                line('title', 'Title'),
                line('subtitle', 'Subtitle'),
                line('href', 'Link destination', {
                  description: 'A page on this site, for example “/give”.',
                }),
                icon(),
              ],
              preview: {select: {title: 'title', subtitle: 'subtitle'}},
            }),
          ],
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'report',
      title: 'Annual report',
      type: 'object',
      fields: [
        line('heading', 'Heading'),
        para('body', 'Text'),
        defineField({name: 'year', title: 'Year', type: 'number'}),
        defineField({
          name: 'file',
          title: 'Report PDF',
          type: 'file',
          description: 'Upload the PDF. The download button stays hidden until there is one.',
          options: {accept: 'application/pdf'},
        }),
        photo('cover', 'Cover photo'),
      ],
      validation: (rule) => rule.required(),
    }),
    section('stories', 'Stories section'),
    section('leadership', 'Leadership section'),
    cta(),
  ],
})

export const volunteerPage = page({
  name: 'volunteerPage',
  title: 'Volunteer page',
  path: '/get-involved/volunteer',
  icon: UserIcon,
  description: 'The Volunteer page. The volunteers shown are edited under People.',
  fields: [
    section('intro', 'Introduction'),
    section('team', 'Volunteers section'),
    posterVideo('video', 'Video', {optional: true, description: 'Optional.'}),
    feature('join', 'Why join', 'The text beside a photo with ticked points.'),
    section('testimonials', 'Testimonials section'),
    section('form', 'Application section'),
  ],
})

export const partnerPage = page({
  name: 'partnerPage',
  title: 'Partner page',
  path: '/get-involved/partner',
  icon: UsersIcon,
  description: 'The “Partner with us” page. The supporter logos are edited under Supporters.',
  fields: [
    section('intro', 'Introduction'),
    list('partnerTypes', 'Ways to partner', 'partnerType', [
      line('title', 'Title'),
      para('body', 'Text', {rows: 2}),
      icon(),
    ]),
    feature('products', 'Products and services', 'The text beside a photo with ticked points.'),
    section('supporters', 'Supporters section'),
    section('form', 'Enquiry section'),
  ],
})

export const programsPage = page({
  name: 'programsPage',
  title: 'Programmes page',
  path: '/programs',
  icon: ProjectsIcon,
  description: 'The words on the Programmes page. The programmes are edited under Programmes.',
  fields: [
    section('intro', 'Programmes heading'),
    cta('mission', 'Mission band', {description: 'The light band after the programmes.'}),
    section('reach', 'Reach band', {description: 'The red band with the supporter logos.'}),
  ],
})

export const newsPage = page({
  name: 'newsPage',
  title: 'News page',
  path: '/news',
  icon: DocumentsIcon,
  description: 'The words on the News page. Articles are edited under News.',
  fields: [
    section('intro', 'News heading'),
    para('empty', 'When there are no articles', {rows: 2}),
    cta(),
  ],
})

export const eventsPage = page({
  name: 'eventsPage',
  title: 'Events page',
  path: '/events',
  icon: CalendarIcon,
  description: 'The words on the Events page. Events are edited under Events.',
  fields: [
    section('upcoming', 'Upcoming events heading'),
    section('past', 'Past events heading'),
    defineField({
      name: 'empty',
      title: 'When there are no upcoming events',
      type: 'object',
      fields: [line('heading', 'Heading'), para('body', 'Text', {rows: 2})],
      validation: (rule) => rule.required(),
    }),
    cta(),
  ],
})

export const fixedPages = [
  aboutPage,
  programsPage,
  newsPage,
  eventsPage,
  impactPage,
  volunteerPage,
  partnerPage,
  careersPage,
  galleryPage,
  contactPage,
]
