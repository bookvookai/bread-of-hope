import {PlayIcon} from '@sanity/icons/Play'
import {defineField, defineType} from 'sanity'
import {YOUTUBE_PATTERN} from '../constants'

/** A YouTube video that plays in a pop-up. */
export const youtubeVideo = defineType({
  name: 'youtubeVideo',
  title: 'YouTube video',
  type: 'object',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'url',
      title: 'YouTube link',
      type: 'string',
      description:
        'Copy the link from YouTube’s Share button, for example “https://youtu.be/0UU6GR1JHks”.',
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            !value || YOUTUBE_PATTERN.test(value.trim())
              ? true
              : 'This isn’t a YouTube video link. Use the link from YouTube’s Share button.',
          ),
    }),
    defineField({
      name: 'title',
      title: 'Video title',
      type: 'string',
      description: 'Read out by screen readers, for example “HopeFull: fighting child hunger”.',
      validation: (rule) => rule.required().max(100),
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'url'}},
})
