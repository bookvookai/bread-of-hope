import {defineArrayMember, defineField} from 'sanity'
import {ICONS} from './constants'

/**
 * Small builders for the fields every page uses, so the page schemas read
 * like the page itself. Field names match the website's content model
 * (page/src/content/schema.ts): the website reads them by these names.
 */

type Opts = {description?: string; group?: string; optional?: boolean; max?: number}

const req = (o: Opts) => (o.optional ? undefined : {validation: (rule: any) => rule.required()})

/** A one-line text. */
export const line = (name: string, title: string, o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'string',
    description: o.description,
    group: o.group,
    validation: (rule) => {
      let r = o.optional ? rule : rule.required()
      if (o.max) r = r.max(o.max)
      return r
    },
  })

/** A paragraph. */
export const para = (name: string, title: string, o: Opts & {rows?: number} = {}) =>
  defineField({
    name,
    title,
    type: 'text',
    rows: o.rows ?? 3,
    description: o.description,
    group: o.group,
    ...req(o),
  })

/** A photo with alternative text. */
export const photo = (name: string, title: string, o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'contentImage',
    description: o.description,
    group: o.group,
    ...req(o),
  })

/** Several photos. */
export const photos = (name: string, title: string, o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'array',
    description: o.description ?? 'Drag photos here to upload several at once.',
    group: o.group,
    of: [defineArrayMember({type: 'contentImage'})],
    options: {layout: 'grid'},
  })

/** A list of short lines. */
export const lines = (name: string, title: string, o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'array',
    description: o.description,
    group: o.group,
    of: [defineArrayMember({type: 'string'})],
    validation: o.max ? (rule) => rule.max(o.max!) : undefined,
  })

/** Formatted text (paragraphs, headings, lists, links). */
export const richText = (name: string, title: string, o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'blockContent',
    description: o.description,
    group: o.group,
    ...req(o),
  })

/** A section's small label, heading and intro. */
export const section = (name: string, title: string, o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'sectionCopy',
    description: o.description,
    group: o.group,
    ...req(o),
  })

/** The coloured closing band with buttons. */
export const cta = (name = 'cta', title = 'Closing call to action', o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'ctaBlock',
    description: o.description ?? 'The coloured band near the bottom of the page.',
    group: o.group,
    ...req(o),
  })

/** A button or link. */
export const button = (name: string, title: string, o: Opts = {}) =>
  defineField({name, title, type: 'link', description: o.description, group: o.group, ...req(o)})

/** An icon picked from the icons the website can draw. */
export const icon = (name = 'icon', title = 'Icon', o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'string',
    description: o.description,
    group: o.group,
    options: {list: ICONS},
    ...req(o),
  })

/** A YouTube video with a cover photo shown until it plays. */
export const posterVideo = (name = 'video', title = 'Video', o: Opts = {}) =>
  defineField({
    name,
    title,
    type: 'object',
    description: o.description,
    group: o.group,
    fields: [
      defineField({
        name: 'youtube',
        title: 'YouTube video',
        type: 'youtubeVideo',
        validation: (rule) => rule.required(),
      }),
      photo('poster', 'Cover photo', {description: 'Shown until the video is played.'}),
    ],
    ...req(o),
  })

/** The web address field for documents that have their own page. */
export const slugField = (base: string, o: Opts = {}) =>
  defineField({
    name: 'slug',
    title: 'Web address',
    type: 'slug',
    group: o.group,
    description: `The page’s address, for example “${base}/my-page”. Click Generate to create it from the title. Changing it later breaks links already shared.`,
    options: {source: (doc: any) => doc.title ?? doc.name, maxLength: 80},
    validation: (rule) => rule.required(),
  })

/** Display order for lists. */
export const order = (o: Opts = {}) =>
  defineField({
    name: 'order',
    title: 'Display order',
    type: 'number',
    group: o.group,
    description:
      o.description ??
      'Lower numbers appear first. Use 10, 20, 30 to leave room for later additions.',
    initialValue: 100,
    validation: (rule) => rule.required().integer().min(0),
  })

export const orderings = [
  {title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc' as const}]},
]
