import {BarChartIcon} from '@sanity/icons/BarChart'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {CaseIcon} from '@sanity/icons/Case'
import {CogIcon} from '@sanity/icons/Cog'
import {CommentIcon} from '@sanity/icons/Comment'
import {CreditCardIcon} from '@sanity/icons/CreditCard'
import {DocumentIcon} from '@sanity/icons/Document'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {HeartFilledIcon} from '@sanity/icons/HeartFilled'
import {HeartIcon} from '@sanity/icons/Heart'
import {HomeIcon} from '@sanity/icons/Home'
import {ImagesIcon} from '@sanity/icons/Images'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {TagIcon} from '@sanity/icons/Tag'
import {TargetIcon} from '@sanity/icons/Target'
import {TrendUpwardIcon} from '@sanity/icons/TrendUpward'
import {UserIcon} from '@sanity/icons/User'
import {UsersIcon} from '@sanity/icons/Users'
import type {ComponentType} from 'react'
import type {
  DefaultDocumentNodeResolver,
  StructureBuilder,
  StructureResolver,
} from 'sanity/structure'
import {CampaignDonations} from './components/CampaignDonations'
import {SINGLETONS} from './schemaTypes/constants'

const singletonItem = (
  S: StructureBuilder,
  {id, type, title}: {id: string; type: string; title: string},
  icon: ComponentType,
) =>
  S.listItem()
    .title(title)
    .id(id)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(id).title(title))

/** A list of one document type, in display order (or another default). */
const typeList = (
  S: StructureBuilder,
  type: string,
  title: string,
  icon: ComponentType,
  ordering: {field: string; direction: 'asc' | 'desc'} = {field: 'order', direction: 'asc'},
) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(S.documentTypeList(type).title(title).defaultOrdering([ordering]))

/** A list plus its categories, one level down. */
const withCategories = (
  S: StructureBuilder,
  id: string,
  title: string,
  icon: ComponentType,
  main: ReturnType<typeof typeList>,
  categoryType: string,
) =>
  S.listItem()
    .id(id)
    .title(title)
    .icon(icon)
    .child(
      S.list()
        .title(title)
        .items([
          main,
          S.divider(),
          S.listItem()
            .id(categoryType)
            .title('Categories')
            .icon(TagIcon)
            .child(S.documentTypeList(categoryType).title('Categories')),
        ]),
    )

const campaignList = (S: StructureBuilder, id: string, title: string, filter: string) =>
  S.listItem()
    .id(id)
    .title(title)
    .icon(HeartIcon)
    .child(
      S.documentTypeList('campaign')
        .title(title)
        .filter(`_type == "campaign" && ${filter}`)
        .defaultOrdering([{field: 'order', direction: 'asc'}]),
    )

const pages = (S: StructureBuilder) =>
  S.listItem()
    .id('pages')
    .title('Pages')
    .icon(DocumentIcon)
    .child(
      S.list()
        .title('Pages')
        .items([
          singletonItem(S, SINGLETONS.homePage, HomeIcon),
          singletonItem(S, SINGLETONS.aboutPage, InfoOutlineIcon),
          singletonItem(S, SINGLETONS.programsPage, ProjectsIcon),
          singletonItem(S, SINGLETONS.impactPage, TrendUpwardIcon),
          singletonItem(S, SINGLETONS.newsPage, DocumentsIcon),
          singletonItem(S, SINGLETONS.eventsPage, CalendarIcon),
          singletonItem(S, SINGLETONS.galleryPage, ImagesIcon),
          S.divider(),
          singletonItem(S, SINGLETONS.givePage, HeartFilledIcon),
          singletonItem(S, SINGLETONS.donationPages, CreditCardIcon),
          singletonItem(S, SINGLETONS.volunteerPage, UserIcon),
          singletonItem(S, SINGLETONS.partnerPage, UsersIcon),
          singletonItem(S, SINGLETONS.careersPage, CaseIcon),
          singletonItem(S, SINGLETONS.contactPage, EnvelopeIcon),
          S.listItem()
            .id('legal')
            .title('Policy pages')
            .icon(DocumentTextIcon)
            .child(S.documentTypeList('legalPage').title('Policy pages')),
        ]),
    )

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      pages(S),
      S.divider(),
      S.listItem()
        .id('campaigns')
        .title('Campaigns')
        .icon(HeartIcon)
        .child(
          S.list()
            .title('Campaigns')
            .items([
              campaignList(S, 'campaigns-live', 'Live', 'status == "active"'),
              campaignList(S, 'campaigns-draft', 'Drafts', 'status == "draft"'),
              campaignList(S, 'campaigns-ended', 'Ended', 'status in ["closed", "archived"]'),
              S.divider(),
              campaignList(S, 'campaigns-all', 'All campaigns', 'true'),
            ]),
        ),
      withCategories(
        S,
        'programmes',
        'Programmes',
        ProjectsIcon,
        typeList(S, 'programme', 'Programmes', ProjectsIcon),
        'programmeCategory',
      ),
      withCategories(
        S,
        'news',
        'News',
        DocumentsIcon,
        typeList(S, 'post', 'Articles', DocumentsIcon, {field: 'publishedAt', direction: 'desc'}),
        'postCategory',
      ),
      typeList(S, 'event', 'Events', CalendarIcon, {field: 'startDate', direction: 'desc'}),
      typeList(S, 'galleryAlbum', 'Gallery', ImagesIcon),
      S.divider(),
      typeList(S, 'person', 'People', UserIcon),
      typeList(S, 'job', 'Jobs', CaseIcon, {field: 'title', direction: 'asc'}),
      typeList(S, 'testimonial', 'Testimonials', CommentIcon, {
        field: '_createdAt',
        direction: 'asc',
      }),
      typeList(S, 'partner', 'Supporters', UsersIcon),
      typeList(S, 'focusArea', 'Focus areas', TargetIcon),
      singletonItem(S, SINGLETONS.impactStats, BarChartIcon),
      S.divider(),
      singletonItem(S, SINGLETONS.siteSettings, CogIcon),
    ])

/** Campaigns get a “Donations” tab next to the form. */
export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, {schemaType}) =>
  schemaType === 'campaign'
    ? S.document().views([
        S.view.form().title('Edit'),
        S.view.component(CampaignDonations).title('Donations').id('donations'),
      ])
    : S.document()
