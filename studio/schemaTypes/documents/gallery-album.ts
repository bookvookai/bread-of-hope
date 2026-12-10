import {ImagesIcon} from '@sanity/icons/Images'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const galleryAlbum = defineType({
  name: 'galleryAlbum',
  title: 'Gallery album',
  description:
    'A set of photos from one trip, outreach or event. Every photo appears on the Gallery page with the album’s name and place; the page splits into numbered pages as it grows.',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Name',
      type: 'string',
      description: 'For example “Hope Tour 2023”.',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'location',
      title: 'Place',
      type: 'string',
      description: 'Optional. For example “Kenya” or “Makoko, Lagos”.',
    }),
    defineField({
      name: 'date',
      title: 'Year',
      type: 'string',
      description: 'Optional. For example “2023”.',
      validation: (rule) =>
        rule.custom((value) =>
          !value || /^\d{4}$/.test(value) ? true : 'Use a four-digit year, for example 2023.',
        ),
    }),
    defineField({
      name: 'photos',
      title: 'Photos',
      type: 'array',
      description:
        'Drag photos here to upload several at once. The first photo is the album’s cover. Remove location data from photos of children before uploading.',
      of: [defineArrayMember({type: 'contentImage'})],
      options: {layout: 'grid'},
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'programme',
      title: 'Programme',
      type: 'reference',
      to: [{type: 'programme'}],
      description: 'Optional. The programme these photos are from.',
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      description:
        'Lower numbers appear first on the Gallery page. Use 10, 20, 30 to leave room for later albums.',
      initialValue: 100,
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  orderings: [
    {title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
    {title: 'Name', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]},
  ],
  preview: {
    select: {
      title: 'title',
      location: 'location',
      date: 'date',
      media: 'photos.0.asset',
      photos: 'photos',
    },
    prepare: ({title, location, date, media, photos}) => {
      const count = Array.isArray(photos) ? photos.length : 0
      return {
        title: title || 'Untitled album',
        subtitle: [location, date, `${count} photo${count === 1 ? '' : 's'}`]
          .filter(Boolean)
          .join(' · '),
        media,
      }
    },
  },
})
