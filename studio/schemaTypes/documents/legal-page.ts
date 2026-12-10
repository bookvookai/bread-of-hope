import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineField, defineType} from 'sanity'

export const legalPage = defineType({
  name: 'legalPage',
  title: 'Policy page',
  description: 'The privacy policy, terms of use and donation policy.',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'lastUpdated',
      title: 'Last updated',
      type: 'date',
      description: 'Shown at the top of the page. Change it whenever the policy changes.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'draft',
      title: 'Draft wording',
      type: 'boolean',
      description:
        'Shows a note that the wording is still being finalised. Untick once Bread of Hope (or its lawyer) has approved the text.',
      initialValue: true,
    }),
    defineField({
      name: 'body',
      title: 'Policy text',
      type: 'blockContent',
      description: 'Use headings for each section: they become the “On this page” list.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      readOnly: true,
      description: 'Fixed: the website links to these addresses.',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current', draft: 'draft'},
    prepare: ({title, slug, draft}) => ({
      title,
      subtitle: [`/${slug ?? ''}`, draft ? 'Draft wording' : null].filter(Boolean).join(' · '),
    }),
  },
})
