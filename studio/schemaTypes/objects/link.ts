import {LinkIcon} from '@sanity/icons/Link'
import {defineField, defineType} from 'sanity'

/** A button or text link: either a page on this site (“/give”) or a full web address. */
export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Link text',
      type: 'string',
      description: 'The words on the button or link, for example “Donate now”.',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'href',
      title: 'Link destination',
      type: 'string',
      description:
        'A page on this site starting with “/”, for example “/give” or “/campaigns/feed-a-child”, or a full web address starting with “https://”. Email links start with “mailto:”.',
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            !value || /^(\/|#|https?:\/\/|mailto:|tel:)/.test(value)
              ? true
              : 'Start with “/”, “#”, “https://”, “mailto:” or “tel:”.',
          ),
    }),
    defineField({
      name: 'external',
      title: 'Open in a new tab',
      type: 'boolean',
      description: 'Tick for links to other websites.',
      initialValue: false,
    }),
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
})
