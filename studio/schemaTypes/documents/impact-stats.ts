import {BarChartIcon} from '@sanity/icons/BarChart'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {ICONS, STAT_KEYS, STAT_PAGES} from '../constants'

export const impactStats = defineType({
  name: 'impactStats',
  title: 'Impact numbers',
  description:
    'The numbers on the Home, About, Impact, Programmes and Volunteer pages. Update a number here and every page that shows it changes.',
  type: 'document',
  icon: BarChartIcon,
  fields: [
    defineField({
      name: 'stats',
      title: 'Numbers',
      type: 'array',
      description:
        'Each number keeps its place on the website, so numbers can be updated but not added or removed here. Ask the developer for a new one.',
      options: {disableActions: ['add', 'addBefore', 'addAfter', 'duplicate', 'remove', 'copy']},
      of: [
        defineArrayMember({
          type: 'object',
          name: 'impactStat',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'The words under the number, for example “Children served”.',
              validation: (rule) => rule.required().max(60),
            }),
            defineField({
              name: 'value',
              title: 'Number',
              type: 'number',
              description:
                'The figure itself, without commas or symbols, for example 18356. Add “$” or “+” below.',
              validation: (rule) => rule.required().min(0),
            }),
            defineField({
              name: 'prefix',
              title: 'Before the number',
              type: 'string',
              description: 'Optional, for example “$”.',
              validation: (rule) => rule.max(3),
            }),
            defineField({
              name: 'suffix',
              title: 'After the number',
              type: 'string',
              description: 'Optional, for example “+” or “k”.',
              validation: (rule) => rule.max(3),
            }),
            defineField({
              name: 'asOfDate',
              title: 'Counted on',
              type: 'date',
              description: 'When this number was last counted. Update it with the number.',
            }),
            defineField({
              name: 'showOn',
              title: 'Show on',
              type: 'array',
              description: 'The pages this number appears on.',
              of: [defineArrayMember({type: 'string'})],
              options: {list: STAT_PAGES, layout: 'grid'},
            }),
            defineField({
              name: 'sourceNote',
              title: 'Where the number comes from',
              type: 'text',
              rows: 2,
              description:
                'For staff only, not shown on the website. For example “Programme records, 2026”.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'unconfirmed',
              title: 'Still to be confirmed',
              type: 'boolean',
              description: 'Untick once Bread of Hope has checked this number. For staff only.',
              initialValue: true,
            }),
            defineField({
              name: 'icon',
              title: 'Icon',
              type: 'string',
              options: {list: ICONS},
            }),
            defineField({
              name: 'key',
              title: 'Key',
              type: 'string',
              readOnly: true,
              description: 'Fixed: the website uses it to find this number.',
              options: {list: STAT_KEYS},
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              label: 'label',
              value: 'value',
              prefix: 'prefix',
              suffix: 'suffix',
              unconfirmed: 'unconfirmed',
            },
            prepare: ({label, value, prefix, suffix, unconfirmed}) => ({
              title: `${prefix ?? ''}${Number(value ?? 0).toLocaleString('en-US')}${suffix ?? ''} ${label ?? ''}`,
              subtitle: unconfirmed ? 'Still to be confirmed' : 'Confirmed',
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule.custom((stats: {key?: string}[] | undefined) => {
          const keys = (stats ?? []).map((s) => s.key)
          return new Set(keys).size === keys.length ? true : 'Each number can only appear once.'
        }),
    }),
  ],
  preview: {prepare: () => ({title: 'Impact numbers'})},
})
