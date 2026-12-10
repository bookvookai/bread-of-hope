import {HeartIcon} from '@sanity/icons/Heart'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {BridgepayInput} from '../../components/BridgepayInput'
import {StripeCapInput} from '../../components/StripeCapInput'
import {CAMPAIGN_ACCENTS, CAMPAIGN_STATUSES, STRIPE_LINK_MAX} from '../constants'

/** Recognises a BridgePay widget: the copied embed code, the embed URL or the pay link. */
export const BRIDGEPAY_PATTERN =
  /https:\/\/(?:app\.|www\.)?bridgepay\.com\.ng\/pay\/[A-Za-z0-9_-]{22}(?:\/embed)?/

export const campaign = defineType({
  name: 'campaign',
  title: 'Campaign',
  description:
    'A fundraising campaign. Each one gets its own page with a donate form, a progress bar, a QR code and, once it is live, its own Stripe donation link.',
  type: 'document',
  icon: HeartIcon,
  groups: [
    {name: 'page', title: 'Campaign page', default: true},
    {name: 'giving', title: 'Giving'},
    {name: 'naira', title: 'Naira (BridgePay)'},
    {name: 'settings', title: 'Settings'},
  ],
  fields: [
    // ── Campaign page ──
    defineField({
      name: 'title',
      title: 'Campaign name',
      type: 'string',
      group: ['page', 'settings'],
      description:
        'The heading on the campaign page and its card, for example “Feed a Child”. Also the name donors see on Stripe’s payment page.',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: ['page', 'giving', 'settings'],
      description:
        'Only Live campaigns take donations. When a campaign ends, set it to Ended: its page stays up as a record, its donate form closes and its Stripe link switches off.',
      options: {list: CAMPAIGN_STATUSES, layout: 'radio'},
      initialValue: 'draft',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Short summary',
      type: 'text',
      rows: 3,
      group: 'page',
      description:
        'One or two sentences shown on the campaign card and in link previews. Say who it helps and what the money does.',
      validation: (rule) => rule.required().max(240),
    }),
    defineField({
      name: 'heroImage',
      title: 'Main photo',
      type: 'contentImage',
      group: 'page',
      description: 'The large photo at the top of the campaign page and on its card.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'The story',
      type: 'blockContent',
      group: 'page',
      description:
        'The full campaign story under “About this campaign”: the need, what the gift does, and who it reaches.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'More photos',
      type: 'array',
      group: 'page',
      description:
        'Optional. Extra photos shown in a gallery on the campaign page. Drag to reorder.',
      of: [defineArrayMember({type: 'contentImage'})],
      options: {layout: 'grid'},
    }),
    defineField({
      name: 'categories',
      title: 'Category labels',
      type: 'array',
      group: 'page',
      description:
        'The coloured tag on the campaign card, for example “Feeding Program”. The first one is shown. Type one and press Enter.',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'accent',
      title: 'Colour',
      type: 'string',
      group: 'page',
      description: 'The colour of the card’s tag, the line under its photo and its progress bar.',
      options: {
        list: CAMPAIGN_ACCENTS.map(({name, value, hex}) => ({title: `${name} (${hex})`, value})),
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'orange',
    }),

    // ── Giving ──
    defineField({
      name: 'goalAmount',
      title: 'Goal (US dollars)',
      type: 'number',
      group: 'giving',
      description: 'The amount the progress bar counts towards, for example 6500.',
      validation: (rule) => rule.required().positive(),
    }),
    defineField({
      name: 'startDate',
      title: 'Start date',
      type: 'date',
      group: 'giving',
      description: 'Optional. When the campaign starts.',
    }),
    defineField({
      name: 'endDate',
      title: 'End date',
      type: 'date',
      group: 'giving',
      description:
        'Optional. The campaign page counts down to this day, and the campaign ends automatically after it.',
      validation: (rule) =>
        rule.custom((end, context) => {
          const start = (context.document as {startDate?: string} | undefined)?.startDate
          return !end || !start || end >= start
            ? true
            : 'The end date must be on or after the start date.'
        }),
    }),
    defineField({
      name: 'suggestedAmounts',
      title: 'Suggested amounts (US dollars)',
      type: 'array',
      group: 'giving',
      description:
        'The amount buttons on the donate form, smallest first, for example 10, 25, 50, 100, 250. Donors can still type their own amount.',
      of: [defineArrayMember({type: 'number'})],
      options: {layout: 'tags'},
      initialValue: [10, 25, 50, 100, 250],
      validation: (rule) => rule.min(2).max(6).unique(),
    }),
    defineField({
      name: 'presetAmount',
      title: 'Pre-selected amount (US dollars)',
      type: 'number',
      group: 'giving',
      description: 'Optional. The amount already filled in when the form opens, for example 50.',
      validation: (rule) => rule.positive(),
    }),
    defineField({
      name: 'minAmount',
      title: 'Smallest gift (US dollars)',
      type: 'number',
      group: 'giving',
      description: 'The least a donor can give, for example 5.',
      initialValue: 5,
      validation: (rule) => rule.required().positive(),
    }),
    defineField({
      name: 'maxAmount',
      title: 'Largest gift (US dollars)',
      type: 'number',
      group: 'giving',
      description: `The most a donor can give in one gift, up to ${STRIPE_LINK_MAX}. Bigger gifts can come by cheque or bank transfer.`,
      initialValue: STRIPE_LINK_MAX,
      components: {input: StripeCapInput},
      validation: (rule) => [
        rule.required().positive(),
        rule
          .max(STRIPE_LINK_MAX)
          .error(`Stripe accepts at most $${STRIPE_LINK_MAX.toLocaleString('en-US')} per gift.`),
        rule.custom((max, context) => {
          const min = (context.document as {minAmount?: number} | undefined)?.minAmount
          return !max || !min || max >= min
            ? true
            : 'The largest gift must be at least the smallest gift.'
        }),
      ],
    }),
    defineField({
      name: 'allowRecurring',
      title: 'Allow monthly gifts',
      type: 'boolean',
      group: 'giving',
      description: 'Shows the One-time / Monthly choice on the donate form.',
      initialValue: true,
    }),
    defineField({
      name: 'offlineRaisedAdjustment',
      title: 'Raised offline (US dollars)',
      type: 'number',
      group: 'giving',
      description:
        'Gifts the website can’t see, such as cheques, cash or naira gifts, added to the online total. Card gifts are counted automatically: don’t add them here.',
      initialValue: 0,
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'showProgress',
      title: 'Show the progress bar',
      type: 'boolean',
      group: 'giving',
      description: 'Shows the amount raised against the goal on the card and the campaign page.',
      initialValue: true,
    }),
    defineField({
      name: 'showDonorWall',
      title: 'Show recent donors',
      type: 'boolean',
      group: 'giving',
      description:
        'Lists recent donors’ display names and amounts on the campaign page. Anonymous gifts are never named.',
      initialValue: false,
    }),

    // ── Naira (BridgePay) ──
    defineField({
      name: 'bridgepayEmbed',
      title: 'BridgePay embed code',
      type: 'text',
      rows: 4,
      group: 'naira',
      description:
        'For naira gifts. In the BridgePay Business app, open this campaign’s pay page, choose “Website embed” and “Copy embed code”, then paste it here. Leave empty if this campaign doesn’t take naira.',
      validation: (rule) =>
        rule.custom((value) =>
          !value?.trim() || BRIDGEPAY_PATTERN.test(value)
            ? true
            : 'This isn’t a BridgePay widget. Paste the embed code (or pay link) copied from the BridgePay Business app.',
        ),
    }),
    defineField({
      name: 'bridgepayMatchStyle',
      title: 'Match widget with Bread of Hope style',
      type: 'boolean',
      group: 'naira',
      description:
        'Shows the naira widget in the website’s colours, font and corners. Untick to show BridgePay’s own styling.',
      initialValue: true,
      components: {input: BridgepayInput},
    }),

    // ── Settings ──
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'settings',
      description:
        'The campaign’s address, for example “/campaigns/feed-a-child”. Click Generate to create it from the name. Changing it later breaks links, QR codes and posters already shared.',
      options: {source: 'title', maxLength: 80},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'programme',
      title: 'Programme',
      type: 'reference',
      to: [{type: 'programme'}],
      group: 'settings',
      description: 'Optional. The programme this campaign funds. Its page links to the campaign.',
    }),
    defineField({
      name: 'featured',
      title: 'Feature on the home page',
      type: 'boolean',
      group: 'settings',
      description: 'Puts this campaign first in the home page’s campaign carousel.',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      group: 'settings',
      description:
        'Controls the campaign’s position on the Give page and in the home page carousel. Lower numbers appear first; use 10, 20, 30 to leave room for later additions.',
      initialValue: 100,
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({name: 'seo', title: 'Search and sharing', type: 'seo', group: 'settings'}),
  ],
  orderings: [
    {title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
    {title: 'Name', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]},
    {title: 'End date', name: 'endDesc', by: [{field: 'endDate', direction: 'desc'}]},
  ],
  preview: {
    select: {title: 'title', status: 'status', goal: 'goalAmount', media: 'heroImage.asset'},
    prepare: ({title, status, goal, media}) => {
      const label = CAMPAIGN_STATUSES.find((s) => s.value === status)?.title.split(' (')[0]
      return {
        title: title || 'Untitled campaign',
        subtitle: [label, goal ? `Goal $${Number(goal).toLocaleString('en-US')}` : null]
          .filter(Boolean)
          .join(' · '),
        media,
      }
    },
  },
})
