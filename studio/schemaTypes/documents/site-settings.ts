import {CogIcon} from '@sanity/icons/Cog'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {SOCIAL_PLATFORMS} from '../constants'

/** Newsletter words are only needed while the sign-up is switched on. */
const requiredWhenShown = (value: unknown, context: {parent?: unknown}) =>
  !(context.parent as {show?: boolean} | undefined)?.show ||
  (typeof value === 'string' && value.trim() !== '') ||
  'Required while the sign-up is shown.'

const navLink = defineArrayMember({
  type: 'object',
  name: 'navLink',
  fields: [
    defineField({
      name: 'label',
      title: 'Text',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      title: 'Link destination',
      type: 'string',
      description: 'A page on this site, for example “/about”.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'string',
      description: 'Optional. A short line under the link in the drop-down menu.',
    }),
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
})

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  description:
    'Shown on every page: the menu, the header’s Donate button, the footer, contact details and social links.',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'menu', title: 'Menu', default: true},
    {name: 'footer', title: 'Footer'},
    {name: 'contact', title: 'Contact and social'},
    {name: 'organisation', title: 'Organisation'},
  ],
  fields: [
    // ── Menu ──
    defineField({
      name: 'mainNav',
      title: 'Main menu',
      type: 'array',
      group: 'menu',
      description: 'The links across the top of every page. Items with sub-links open a drop-down.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'navItem',
          fields: [
            defineField({
              name: 'label',
              title: 'Text',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'href',
              title: 'Link destination',
              type: 'string',
              description: 'A page on this site, for example “/about”.',
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'description', title: 'Description', type: 'string'}),
            defineField({
              name: 'children',
              title: 'Drop-down links',
              type: 'array',
              description: 'Optional.',
              of: [navLink],
            }),
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'href',
              c0: 'children.0.label',
              c1: 'children.1.label',
            },
            prepare: ({title, subtitle, c0, c1}) => ({
              title,
              subtitle: c0 ? [c0, c1].filter(Boolean).join(', ') + '…' : subtitle,
            }),
          },
        }),
      ],
      validation: (rule) => rule.required().max(7),
    }),
    defineField({
      name: 'primaryCta',
      title: 'Header button',
      type: 'link',
      group: 'menu',
      description: 'The red button at the end of the menu, normally “Donate” to “/donate”.',
      validation: (rule) => rule.required(),
    }),

    // ── Footer ──
    defineField({
      name: 'footerBlurb',
      title: 'Footer text',
      type: 'text',
      rows: 3,
      group: 'footer',
      description: 'The short paragraph under the logo in the footer.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'footerColumns',
      title: 'Footer link columns',
      type: 'array',
      group: 'footer',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'footerColumn',
          fields: [
            defineField({
              name: 'title',
              title: 'Column heading',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'links', title: 'Links', type: 'array', of: [{type: 'link'}]}),
          ],
          preview: {select: {title: 'title'}},
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: 'newsletter',
      title: 'Newsletter sign-up',
      type: 'object',
      group: 'footer',
      description:
        'The “Subscribe to our newsletter” band above the footer. Sign-ups aren’t sent to a mailing list yet, so keep it off until one is connected.',
      fields: [
        defineField({
          name: 'show',
          title: 'Show the newsletter sign-up on the website',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'heading',
          title: 'Heading',
          type: 'string',
          hidden: ({parent}) => !parent?.show,
          validation: (rule) => rule.custom(requiredWhenShown),
        }),
        defineField({
          name: 'body',
          title: 'Text',
          type: 'text',
          rows: 2,
          hidden: ({parent}) => !parent?.show,
          validation: (rule) => rule.custom(requiredWhenShown),
        }),
      ],
    }),

    // ── Contact and social ──
    defineField({
      name: 'contact',
      title: 'Contact details',
      type: 'object',
      group: 'contact',
      description: 'Used in the footer, on the Contact page and in donation messages.',
      fields: [
        defineField({
          name: 'emails',
          title: 'Email addresses',
          type: 'array',
          description: 'The first one is the main address donors are told to write to.',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'emailAddress',
              fields: [
                defineField({
                  name: 'label',
                  title: 'Label',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'address',
                  title: 'Email address',
                  type: 'email',
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: {select: {title: 'address', subtitle: 'label'}},
            }),
          ],
        }),
        defineField({
          name: 'phones',
          title: 'Phone numbers',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'phone',
              fields: [
                defineField({
                  name: 'label',
                  title: 'Label',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'number',
                  title: 'Number',
                  type: 'string',
                  description: 'With the country code, for example “+1 (281) 555 0100”.',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'country',
                  title: 'Country',
                  type: 'string',
                  description: 'For example “United States” or “Nigeria”.',
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: {select: {title: 'number', subtitle: 'label'}},
            }),
          ],
        }),
        defineField({
          name: 'address',
          title: 'Postal address',
          type: 'object',
          fields: [
            defineField({
              name: 'lines',
              title: 'Street',
              type: 'array',
              of: [{type: 'string'}],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'city',
              title: 'City',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'region',
              title: 'State',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'postalCode',
              title: 'ZIP code',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'country',
              title: 'Country',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
        }),
        defineField({
          name: 'mapQuery',
          title: 'Map search',
          type: 'string',
          description: 'What the Contact page map searches for, usually the full address.',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'socials',
      title: 'Social media',
      type: 'array',
      group: 'contact',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'social',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {list: SOCIAL_PLATFORMS},
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'handle',
              title: 'Handle',
              type: 'string',
              description: 'For example “@breadhopelife”.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Profile address',
              type: 'url',
              validation: (rule) => rule.required().uri({scheme: ['https']}),
            }),
          ],
          preview: {select: {title: 'handle', subtitle: 'platform'}},
        }),
      ],
    }),

    // ── Organisation ──
    defineField({
      name: 'orgName',
      title: 'Legal name',
      type: 'string',
      group: 'organisation',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'shortName',
      title: 'Short name',
      type: 'string',
      group: 'organisation',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      group: 'organisation',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      group: 'organisation',
      description:
        'Used in search results and link previews when a page has no description of its own.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'legal',
      title: 'Charity registration',
      type: 'object',
      group: 'organisation',
      description: 'Shown in the footer.',
      fields: [
        defineField({
          name: 'statement',
          title: 'Statement',
          type: 'text',
          rows: 2,
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'ein',
          title: 'EIN',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'foreignRegistration',
          title: 'Nigeria registration',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
