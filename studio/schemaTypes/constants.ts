/**
 * Values shared between schema types and the Studio structure.
 *
 * The `value` of each option is what the website reads, so changing one
 * means updating the matching code in `page` too.
 */

/** Singleton documents: one fixed document ID each, opened straight from the sidebar. */
export const SINGLETONS = {
  siteSettings: {id: 'siteSettings', type: 'siteSettings', title: 'Site settings'},
  impactStats: {id: 'impactStats', type: 'impactStats', title: 'Impact numbers'},
  homePage: {id: 'homePage', type: 'homePage', title: 'Home page'},
  aboutPage: {id: 'aboutPage', type: 'aboutPage', title: 'About page'},
  programsPage: {id: 'programsPage', type: 'programsPage', title: 'Programmes page'},
  newsPage: {id: 'newsPage', type: 'newsPage', title: 'News page'},
  eventsPage: {id: 'eventsPage', type: 'eventsPage', title: 'Events page'},
  impactPage: {id: 'impactPage', type: 'impactPage', title: 'Impact page'},
  volunteerPage: {id: 'volunteerPage', type: 'volunteerPage', title: 'Volunteer page'},
  partnerPage: {id: 'partnerPage', type: 'partnerPage', title: 'Partner page'},
  careersPage: {id: 'careersPage', type: 'careersPage', title: 'Careers page'},
  galleryPage: {id: 'galleryPage', type: 'galleryPage', title: 'Gallery page'},
  contactPage: {id: 'contactPage', type: 'contactPage', title: 'Contact page'},
  givePage: {id: 'givePage', type: 'givePage', title: 'Give page'},
  donationPages: {id: 'donationPages', type: 'donationPages', title: 'Donation pages'},
} as const

export const SINGLETON_TYPES: string[] = Object.values(SINGLETONS).map(
  (singleton) => singleton.type,
)

/** Where a campaign is in its life. Only "Live" campaigns take donations. */
export const CAMPAIGN_STATUSES = [
  {title: 'Draft (not on the website)', value: 'draft'},
  {title: 'Live (taking donations)', value: 'active'},
  {title: 'Ended (shown as ended, no donations)', value: 'closed'},
  {title: 'Archived (hidden from the website)', value: 'archived'},
]

/** The campaign colour: its tag, the line under its photo and its progress bar. */
export const CAMPAIGN_ACCENTS = [
  {name: 'Red', value: 'red', hex: '#e93624'},
  {name: 'Orange', value: 'orange', hex: '#df5311'},
  {name: 'Green', value: 'green', hex: '#17a714'},
  {name: 'Gold', value: 'gold', hex: '#f1a91c'},
] as const

/** The pages an impact number can appear on. */
export const STAT_PAGES = [
  {title: 'Home', value: 'home'},
  {title: 'About', value: 'about'},
  {title: 'Impact', value: 'impact'},
  {title: 'Programmes', value: 'programs'},
  {title: 'Volunteer', value: 'volunteer'},
]

/** Each impact number's fixed key: the website uses it to find the number. */
export const STAT_KEYS = [
  {title: 'Children served', value: 'childrenServed'},
  {title: 'Children back to school', value: 'childrenBackToSchool'},
  {title: 'Meals served', value: 'mealsServed'},
  {title: 'Hope Tour children', value: 'hopeTourChildren'},
  {title: 'Volunteers', value: 'volunteers'},
  {title: 'Countries', value: 'countries'},
  {title: 'Funds raised', value: 'fundsRaised'},
  {title: 'Years serving', value: 'yearsServing'},
  {title: 'Campaigns', value: 'campaigns'},
  {title: 'Medical mission', value: 'medicalMission'},
]

/** Icons the website can draw (Lucide icon names). */
export const ICONS = [
  {title: 'People', value: 'users'},
  {title: 'School', value: 'school'},
  {title: 'Knife and fork', value: 'utensils'},
  {title: 'Globe', value: 'globe'},
  {title: 'Hand with heart', value: 'hand-heart'},
  {title: 'Map pin', value: 'map-pin'},
  {title: 'Piggy bank', value: 'piggy-bank'},
  {title: 'Calendar with heart', value: 'calendar-heart'},
  {title: 'Megaphone', value: 'megaphone'},
  {title: 'Stethoscope', value: 'stethoscope'},
  {title: 'Sun', value: 'sun'},
  {title: 'Heart', value: 'heart'},
  {title: 'Envelope', value: 'mail'},
  {title: 'Bank', value: 'landmark'},
  {title: 'Banknote', value: 'banknote'},
  {title: 'Laptop', value: 'laptop'},
  {title: 'House with heart', value: 'house-heart'},
  {title: 'Graduation cap', value: 'graduation-cap'},
  {title: 'Open book', value: 'book-open'},
  {title: 'Handshake', value: 'handshake'},
  {title: 'Heartbeat', value: 'heart-pulse'},
  {title: 'Light bulb', value: 'lightbulb'},
  {title: 'Sprout', value: 'sprout'},
  {title: 'Smile', value: 'smile'},
]

/** Colours for the four tiles on the Give page. */
export const TILE_TONES = [
  {title: 'Red', value: 'red'},
  {title: 'Amber', value: 'amber'},
  {title: 'Teal', value: 'teal'},
  {title: 'Violet', value: 'violet'},
]

export const SOCIAL_PLATFORMS = [
  {title: 'Facebook', value: 'facebook'},
  {title: 'Instagram', value: 'instagram'},
  {title: 'X (Twitter)', value: 'x'},
  {title: 'YouTube', value: 'youtube'},
  {title: 'LinkedIn', value: 'linkedin'},
]

/** Largest gift a Stripe payment link accepts (Stripe's limit). */
export const STRIPE_LINK_MAX = 10000

/** The line icons in the home page's “Who we serve” block (the original theme's). */
export const THEME_ICONS = [
  {title: 'Volunteer', value: 'volunteer'},
  {title: 'Hands together', value: 'solidarity'},
  {title: 'Fruit', value: 'fruit'},
  {title: 'Mission', value: 'mission'},
  {title: 'Crowdfunding', value: 'crowdfunding'},
  {title: 'Thumbs up', value: 'thumbsUp'},
]

/** Who said a testimonial. */
export const TESTIMONIAL_CONTEXTS = [
  {title: 'Volunteer', value: 'volunteer'},
  {title: 'Someone we serve', value: 'beneficiary'},
  {title: 'Partner', value: 'partner'},
  {title: 'Leadership', value: 'leadership'},
  {title: 'Donor', value: 'donor'},
]

/** Pages a testimonial can appear on. */
export const TESTIMONIAL_PAGES = [
  {title: 'Home', value: 'home'},
  {title: 'About', value: 'about'},
  {title: 'Impact', value: 'impact'},
  {title: 'Volunteer', value: 'volunteer'},
  {title: 'Careers', value: 'careers'},
  {title: 'Give', value: 'give'},
]

/** Accepts a YouTube link (watch, youtu.be, shorts, embed) or the 11-character video ID. */
export const YOUTUBE_PATTERN =
  /^(?:[A-Za-z0-9_-]{11}|https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[A-Za-z0-9_-]{11}\S*)$/
