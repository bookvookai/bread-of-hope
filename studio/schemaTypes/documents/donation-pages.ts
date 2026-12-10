import {CreditCardIcon} from '@sanity/icons/CreditCard'
import {defineArrayMember, defineField, defineType} from 'sanity'

const text = (name: string, title: string, description: string, rows = 2) =>
  defineField({
    name,
    title,
    type: rows > 1 ? 'text' : 'string',
    ...(rows > 1 ? {rows} : {}),
    description,
    validation: (rule) => rule.required(),
  })

export const donationPages = defineType({
  name: 'donationPages',
  title: 'Donation pages',
  description:
    'The words on the Donate page, the Thank you and Cancelled pages Stripe returns donors to, and the donor account page. Amounts, campaign names and the donor’s email are filled in automatically.',
  type: 'document',
  icon: CreditCardIcon,
  groups: [
    {name: 'donate', title: 'Donate', default: true},
    {name: 'thankYou', title: 'Thank you'},
    {name: 'cancelled', title: 'Cancelled'},
    {name: 'donor', title: 'Donor account'},
  ],
  fields: [
    defineField({
      name: 'donate',
      title: 'Donate page (/donate)',
      type: 'object',
      group: 'donate',
      fields: [
        text('intro', 'Banner intro', 'The sentence under “Donate” in the banner.'),
        text(
          'formHeading',
          'Form heading',
          'The heading above the donate form, for example “Make a donation”.',
          1,
        ),
        defineField({
          name: 'reasons',
          title: 'Reasons to give',
          type: 'array',
          description:
            'Shown beside the form. Three work best. The icons stay in order: hand, heart, globe.',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'reason',
              fields: [
                text('title', 'Title', 'For example “Every gift feeds a child”.', 1),
                text('text', 'Text', 'One sentence.'),
              ],
              preview: {select: {title: 'title', subtitle: 'text'}},
            }),
          ],
          validation: (rule) => rule.required().min(1).max(3),
        }),
      ],
    }),
    defineField({
      name: 'thankYou',
      title: 'Thank you page',
      type: 'object',
      group: 'thankYou',
      description:
        'Shown after a successful gift. The heading (“Thank you for your gift of $50.”) is written automatically.',
      fields: [
        text('intro', 'Banner intro', 'The sentence under “Thank you” in the banner.'),
        text(
          'message',
          'Message',
          'The sentence under the heading, for example about what the gift does.',
          3,
        ),
        text(
          'bankPending',
          'Bank payment note',
          'Shown when a donor paid by US bank account, which takes a few days to clear.',
          3,
        ),
        text('shareHeading', 'Share heading', 'The line above the share buttons.', 1),
      ],
    }),
    defineField({
      name: 'cancelled',
      title: 'Cancelled page',
      type: 'object',
      group: 'cancelled',
      description: 'Shown when a donor leaves Stripe’s payment page without paying.',
      fields: [
        text('heading', 'Heading', 'For example “No problem. You weren’t charged.”', 1),
        text('body', 'Text', 'Reassure them nothing was taken and offer to try again.', 3),
      ],
    }),
    defineField({
      name: 'donor',
      title: 'Donor account page (/donor)',
      type: 'object',
      group: 'donor',
      description:
        'Where monthly donors find out how to change or cancel their gift. There are no donor sign-ins: donors email you and the “Email us” button uses the first email in Site settings.',
      fields: [
        text('intro', 'Banner intro', 'The sentence under “Manage your giving”.'),
        text('heading', 'Heading', 'For example “Change or cancel a monthly gift”.', 1),
        text('body', 'Text', 'Tells donors to email you from the address they gave with.', 3),
        defineField({
          name: 'canDo',
          title: 'What we can help with',
          type: 'array',
          description: 'Three short lines. The icons stay in order: change, card, receipt.',
          of: [defineArrayMember({type: 'string'})],
          validation: (rule) => rule.required().min(1).max(3),
        }),
        text(
          'offlineNote',
          'Offline gifts note',
          'Shown at the bottom, for people who gave by cheque, bank transfer or naira. The contact email is added after it.',
        ),
      ],
    }),
  ],
  preview: {
    prepare: () => ({
      title: 'Donation pages',
      subtitle: 'Donate, Thank you, Cancelled, Donor account',
    }),
  },
})
