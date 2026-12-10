import {CalendarIcon} from '@sanity/icons/Calendar'
import {CaseIcon} from '@sanity/icons/Case'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {TagIcon} from '@sanity/icons/Tag'
import {UserIcon} from '@sanity/icons/User'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {YOUTUBE_PATTERN} from '../constants'
import {line, order, orderings, para, photo, photos, richText, slugField} from '../fields'

const ref = (name: string, title: string, to: string, description?: string) =>
  defineField({name, title, type: 'reference', to: [{type: to}], description})

const refs = (name: string, title: string, to: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    description,
    of: [defineArrayMember({type: 'reference', to: [{type: to}]})],
    validation: (rule) => rule.unique(),
  })

const seoField = (group?: string) =>
  defineField({name: 'seo', title: 'Search and sharing', type: 'seo', group})

const category = (name: string, title: string, description: string) =>
  defineType({
    name,
    title,
    description,
    type: 'document',
    icon: TagIcon,
    fields: [line('title', 'Name'), slugField('/…')],
    preview: {select: {title: 'title'}},
  })

export const programmeCategory = category(
  'programmeCategory',
  'Programme category',
  'A filter on the Programmes page, for example Education or Health.',
)

export const postCategory = category(
  'postCategory',
  'News category',
  'A label for news articles, for example Stories or Updates.',
)

export const programme = defineType({
  name: 'programme',
  title: 'Programme',
  description: 'One of Bread of Hope’s programmes, with its own page under /programs.',
  type: 'document',
  icon: ProjectsIcon,
  groups: [
    {name: 'page', title: 'Programme page', default: true},
    {name: 'story', title: 'Problem and solution'},
    {name: 'giving', title: 'Giving'},
    {name: 'settings', title: 'Settings'},
  ],
  fields: [
    line('title', 'Name', {group: 'page'}),
    para('summary', 'Summary', {
      group: 'page',
      rows: 2,
      description: 'One or two sentences, shown on the programme card and in search results.',
    }),
    photo('heroImage', 'Main photo', {group: 'page'}),
    line('region', 'Where it runs', {group: 'page', description: 'For example “Lagos, Nigeria”.'}),
    line('impactLine', 'Impact line', {
      group: 'page',
      description: 'A short line about its impact, for example “355 children back in school”.',
    }),
    defineField({
      name: 'tickerItems',
      title: 'Moving words band',
      type: 'array',
      group: 'page',
      description: 'Up to four big words, each with a small line under it.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'tickerItem',
          fields: [line('word', 'Word'), line('subtitle', 'Small line')],
          preview: {select: {title: 'word', subtitle: 'subtitle'}},
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
    photos('gallery', 'Photos', {group: 'page'}),
    defineField({
      name: 'video',
      title: 'YouTube link',
      type: 'string',
      group: 'page',
      description: 'Optional. Copy the link from YouTube’s Share button.',
      validation: (rule) =>
        rule.custom((value) =>
          !value || YOUTUBE_PATTERN.test(value.trim()) ? true : 'This isn’t a YouTube video link.',
        ),
    }),
    {
      ...photo('videoPoster', 'Video cover photo', {
        group: 'page',
        optional: true,
        description: 'Shown until the video is played. Leave empty to use one of the photos above.',
      }),
      hidden: ({document}) => !document?.video,
    },
    richText('problem', 'The problem', {group: 'story'}),
    richText('solution', 'Our solution', {group: 'story'}),
    para('mission', 'Mission', {group: 'story'}),
    para('impactStory', 'Impact story', {group: 'story', rows: 5}),
    line('ctaHeadline', 'Call to action heading', {group: 'giving'}),
    para('donateBlurb', 'Donate text', {group: 'giving'}),
    line('donateTitle', 'Third ticked point', {
      group: 'giving',
      description: 'For example “Donate or join us”.',
    }),
    refs(
      'relatedCampaigns',
      'Campaigns',
      'campaign',
      'The campaigns that fund this programme. Its Donate buttons go to the first live one.',
    ),
    slugField('/programs', {group: 'settings'}),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'settings',
      options: {
        list: [
          {title: 'Running', value: 'active'},
          {title: 'Paused', value: 'paused'},
          {title: 'Past', value: 'past'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'active',
      validation: (rule) => rule.required(),
    }),
    refs('categories', 'Categories', 'programmeCategory'),
    defineField({
      name: 'externalSite',
      title: 'Programme website',
      type: 'url',
      group: 'settings',
      description: 'Optional. If the programme has its own website.',
    }),
    defineField({
      name: 'listed',
      title: 'Show on the Programmes page',
      type: 'boolean',
      group: 'settings',
      description: 'Untick to keep the page but hide it from the list.',
      initialValue: true,
    }),
    order({group: 'settings'}),
    seoField('settings'),
  ],
  orderings,
  preview: {select: {title: 'title', subtitle: 'region', media: 'heroImage.asset'}},
})

export const post = defineType({
  name: 'post',
  title: 'News article',
  description: 'A news article or story, with its own page under /news.',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    line('title', 'Title'),
    defineField({
      name: 'publishedAt',
      title: 'Date',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (rule) => rule.required(),
    }),
    para('excerpt', 'Summary', {
      rows: 2,
      description:
        'One or two sentences for the news list and search results (at least 40 characters).',
    }),
    photo('mainImage', 'Main photo'),
    richText('body', 'Article'),
    ref('author', 'Author', 'person', 'Optional.'),
    refs('categories', 'Categories', 'postCategory'),
    refs('relatedProgrammes', 'Related programmes', 'programme'),
    slugField('/news'),
    seoField(),
  ],
  orderings: [
    {title: 'Newest first', name: 'dateDesc', by: [{field: 'publishedAt', direction: 'desc'}]},
  ],
  preview: {select: {title: 'title', subtitle: 'publishedAt', media: 'mainImage.asset'}},
})

const TIMEZONES = [
  {title: 'Ohio / New York (Eastern)', value: 'America/New_York'},
  {title: 'Nigeria (Lagos)', value: 'Africa/Lagos'},
  {title: 'Ghana (Accra)', value: 'Africa/Accra'},
  {title: 'Kenya (Nairobi)', value: 'Africa/Nairobi'},
  {title: 'United Kingdom (London)', value: 'Europe/London'},
]

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const time = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'string',
    description: 'Optional, 24-hour clock, for example 14:30.',
    hidden: ({parent}) => parent?.allDay,
    validation: (rule) =>
      rule.custom((v) => (!v || TIME.test(v) ? true : 'Use the 24-hour clock, for example 14:30.')),
  })

export const event = defineType({
  name: 'event',
  title: 'Event',
  description:
    'An event with its own page under /events. Past events move to “Past events” on their own.',
  type: 'document',
  icon: CalendarIcon,
  groups: [
    {name: 'event', title: 'Event', default: true},
    {name: 'when', title: 'When and where'},
    {name: 'settings', title: 'Settings'},
  ],
  fields: [
    line('title', 'Name', {group: 'event'}),
    para('summary', 'Summary', {group: 'event', rows: 2}),
    photo('image', 'Photo', {group: 'event'}),
    richText('body', 'Details', {group: 'event'}),
    line('category', 'Category', {group: 'event', description: 'For example “Seminars”.'}),
    line('organizer', 'Organiser', {group: 'event', optional: true}),
    defineField({
      name: 'registrationUrl',
      title: 'Registration link',
      type: 'url',
      group: 'event',
      description: 'Optional. Adds a “Register” button.',
    }),
    defineField({
      name: 'externalUrl',
      title: 'More information link',
      type: 'url',
      group: 'event',
      description: 'Optional.',
    }),
    defineField({
      name: 'allDay',
      title: 'All day',
      type: 'boolean',
      group: 'when',
      initialValue: false,
    }),
    defineField({
      name: 'startDate',
      title: 'Start date',
      type: 'date',
      group: 'when',
      validation: (rule) => rule.required(),
    }),
    {...time('startTime', 'Start time'), group: 'when'},
    defineField({
      name: 'endDate',
      title: 'End date',
      type: 'date',
      group: 'when',
      description: 'The same as the start date for a one-day event.',
      validation: (rule) =>
        rule.required().custom((end, ctx) => {
          const start = (ctx.document as {startDate?: string})?.startDate
          return !end || !start || end >= start ? true : 'The end must be on or after the start.'
        }),
    }),
    {...time('endTime', 'End time'), group: 'when'},
    defineField({
      name: 'timezone',
      title: 'Time zone',
      type: 'string',
      group: 'when',
      options: {list: TIMEZONES},
      initialValue: 'America/New_York',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'venue',
      title: 'Venue',
      type: 'object',
      group: 'when',
      fields: [
        line('name', 'Venue name', {optional: true}),
        line('address', 'Street address', {optional: true}),
        line('city', 'City'),
        line('region', 'State or region', {optional: true}),
        line('country', 'Country'),
      ],
      validation: (rule) => rule.required(),
    }),
    slugField('/events', {group: 'settings'}),
    ref('relatedProgramme', 'Programme', 'programme', 'Optional.'),
    seoField('settings'),
  ],
  orderings: [
    {title: 'Newest first', name: 'startDesc', by: [{field: 'startDate', direction: 'desc'}]},
  ],
  preview: {select: {title: 'title', subtitle: 'startDate', media: 'image.asset'}},
})

export const person = defineType({
  name: 'person',
  title: 'Person',
  description:
    'A team member, board member, coordinator or volunteer shown on the About and Volunteer pages.',
  type: 'document',
  icon: UserIcon,
  fields: [
    line('name', 'Name'),
    photo('photo', 'Photo', {description: 'A head-and-shoulders photo.'}),
    defineField({
      name: 'roles',
      title: 'Roles',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'role',
          fields: [
            line('title', 'Role', {description: 'For example “Executive Director”.'}),
            line('unit', 'Team or place', {optional: true}),
            defineField({
              name: 'current',
              title: 'Current role',
              type: 'boolean',
              initialValue: true,
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'unit'}},
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'groups',
      title: 'Show in',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {
        list: [
          {title: 'Leadership', value: 'leadership'},
          {title: 'Board', value: 'board'},
          {title: 'Staff', value: 'staff'},
          {title: 'Coordinators', value: 'coordinator'},
          {title: 'Volunteers', value: 'volunteer'},
        ],
      },
      validation: (rule) => rule.required().min(1),
    }),
    para('bio', 'Short bio', {optional: true}),
    line('country', 'Country', {optional: true}),
    defineField({
      name: 'showOnTeamPage',
      title: 'Show on the website',
      type: 'boolean',
      initialValue: true,
    }),
    order(),
    slugField('/about'),
  ],
  orderings,
  preview: {select: {title: 'name', subtitle: 'roles.0.title', media: 'photo.asset'}},
})

export const job = defineType({
  name: 'job',
  title: 'Job',
  description: 'A role on the Careers page, with its own page under /careers.',
  type: 'document',
  icon: CaseIcon,
  fields: [
    line('title', 'Role'),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          {title: 'Open', value: 'open'},
          {title: 'Closed', value: 'closed'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'open',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'employmentType',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          {title: 'Full time', value: 'full-time'},
          {title: 'Part time', value: 'part-time'},
          {title: 'Remote', value: 'remote'},
          {title: 'Flexible', value: 'flexible'},
          {title: 'Internship', value: 'internship'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    line('location', 'Location'),
    para('summary', 'Summary', {rows: 2}),
    richText('body', 'Description'),
    defineField({name: 'postedAt', title: 'Posted on', type: 'date'}),
    defineField({name: 'closesAt', title: 'Closes on', type: 'date'}),
    defineField({
      name: 'applyMethod',
      title: 'How to apply',
      type: 'string',
      options: {
        list: [
          {title: 'By email', value: 'email'},
          {title: 'On another website', value: 'external'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'email',
      validation: (rule) => rule.required(),
    }),
    line('applyTarget', 'Email address or link', {
      optional: true,
      description: 'Where applications go. Leave empty to use the main email in Site settings.',
    }),
    slugField('/careers'),
  ],
  preview: {select: {title: 'title', subtitle: 'status'}},
})

export const collectionTypes = [
  programme,
  programmeCategory,
  post,
  postCategory,
  event,
  person,
  job,
]
