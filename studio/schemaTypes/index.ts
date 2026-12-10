import {campaign} from './documents/campaign'
import {collectionTypes} from './documents/collections'
import {fixedPages} from './documents/pages'
import {donationPages} from './documents/donation-pages'
import {focusArea} from './documents/focus-area'
import {galleryAlbum} from './documents/gallery-album'
import {givePage} from './documents/give-page'
import {homePage} from './documents/home-page'
import {impactStats} from './documents/impact-stats'
import {legalPage} from './documents/legal-page'
import {partner} from './documents/partner'
import {siteSettings} from './documents/site-settings'
import {testimonial} from './documents/testimonial'
import {blockContent} from './objects/block-content'
import {contentImage} from './objects/content-image'
import {link} from './objects/link'
import {ctaBlock, pageHero, sectionCopy} from './objects/sections'
import {seo} from './objects/seo'
import {youtubeVideo} from './objects/youtube-video'

const documents = [
  homePage,
  ...fixedPages,
  ...collectionTypes,
  campaign,
  givePage,
  donationPages,
  galleryAlbum,
  focusArea,
  partner,
  testimonial,
  legalPage,
  siteSettings,
  impactStats,
]
const objects = [
  blockContent,
  contentImage,
  link,
  seo,
  pageHero,
  sectionCopy,
  ctaBlock,
  youtubeVideo,
]

export const schemaTypes = [...documents, ...objects]
