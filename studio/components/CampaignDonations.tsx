import {CopyIcon} from '@sanity/icons/Copy'
import {DownloadIcon} from '@sanity/icons/Download'
import {LaunchIcon} from '@sanity/icons/Launch'
import {Badge, Box, Button, Card, Flex, Grid, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import QRCode from 'qrcode'
import {useEffect, useState} from 'react'
import {useClient} from 'sanity'
import type {UserViewComponent} from 'sanity/structure'
import {SITE_URL} from '../lib/site'

/** The private dataset the website records gifts in (written only by the website). */
const DONATIONS_DATASET = 'donations'

type PaymentLink = {url: string; active: boolean; syncedAt: string}
type Gift = {
  _id: string
  amount: number
  refunded: number
  status: 'pending' | 'succeeded' | 'failed'
  recurring: boolean
  source: string
  donorName?: string
  displayName?: string
  anonymous: boolean
  createdAt: string
}
type Ledger = {
  link: PaymentLink | null
  raised: number | null
  refunded: number | null
  donors: number
  gifts: Gift[]
}

const QUERY = `{
  "link": *[_type == "campaignPaymentLink" && campaign == $slug][0]{url, active, syncedAt},
  "raised": math::sum(*[_type == "donation" && campaign == $slug && status == "succeeded"].amount),
  "refunded": math::sum(*[_type == "donation" && campaign == $slug && status == "succeeded"].refunded),
  "donors": count(*[_type == "donation" && campaign == $slug && status == "succeeded"]),
  "gifts": *[_type == "donation" && campaign == $slug] | order(createdAt desc)[0...25]{
    _id, amount, refunded, status, recurring, source, donorName, displayName, anonymous, createdAt
  }
}`

const dollars = (cents: number) =>
  (cents / 100).toLocaleString('en-US', {style: 'currency', currency: 'USD'})

/**
 * The campaign's “Donations” tab: its Stripe donation link and QR code, and
 * the gifts recorded for it. Read-only: gifts are recorded by the website
 * when Stripe confirms them, and refunds are made in Stripe.
 */
export const CampaignDonations: UserViewComponent = ({document}) => {
  const doc = document.displayed as {
    slug?: {current?: string}
    title?: string
    status?: string
    goalAmount?: number
    offlineRaisedAdjustment?: number
  }
  const slug = doc.slug?.current
  const client = useClient({apiVersion: '2026-12-01'}).withConfig({dataset: DONATIONS_DATASET})
  const toast = useToast()
  const [ledger, setLedger] = useState<Ledger | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [qr, setQr] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    let live = true
    const load = () =>
      client
        .fetch<Ledger>(QUERY, {slug})
        .then((result) => live && setLedger(result))
        .catch((err: Error) => live && setError(err.message))
    load()
    // Refresh when a gift arrives while the tab is open (after a moment, so
    // the totals include it).
    let timer: ReturnType<typeof setTimeout> | undefined
    const subscription = client
      .listen('*[(_type == "donation" || _type == "campaignPaymentLink") && campaign == $slug]', {
        slug,
      })
      .subscribe(() => {
        clearTimeout(timer)
        timer = setTimeout(load, 1000)
      })
    return () => {
      live = false
      clearTimeout(timer)
      subscription.unsubscribe()
    }
  }, [client, slug])

  const linkUrl = ledger?.link?.url
  useEffect(() => {
    if (!linkUrl) return setQr(null)
    QRCode.toDataURL(linkUrl, {width: 1024, margin: 2, color: {dark: '#144047', light: '#ffffff'}})
      .then(setQr)
      .catch(() => setQr(null))
  }, [linkUrl])

  if (!slug) {
    return (
      <Box padding={4}>
        <Text muted>Give the campaign a web address (under Settings) and publish it first.</Text>
      </Box>
    )
  }
  if (error) {
    return (
      <Card padding={4} tone="critical">
        <Text>Couldn’t load the donations: {error}</Text>
      </Card>
    )
  }
  if (!ledger) {
    return (
      <Flex padding={5} justify="center">
        <Spinner muted />
      </Flex>
    )
  }

  const online = (ledger.raised ?? 0) - (ledger.refunded ?? 0)
  const offline = Math.round((doc.offlineRaisedAdjustment ?? 0) * 100)
  const total = online + offline
  const goal = Math.round((doc.goalAmount ?? 0) * 100)
  const live = doc.status === 'active'

  const copy = (text: string) =>
    navigator.clipboard
      .writeText(text)
      .then(() => toast.push({status: 'success', title: 'Link copied'}))
      .catch(() => toast.push({status: 'error', title: 'Couldn’t copy the link'}))

  return (
    <Box padding={4} style={{maxWidth: 880}}>
      <Stack gap={5}>
        <Grid gridTemplateColumns={[1, 3]} gap={3}>
          <Stat
            label="Raised"
            value={dollars(total)}
            note={goal ? `of ${dollars(goal)} goal` : undefined}
          />
          <Stat
            label="Online gifts"
            value={dollars(online)}
            note={`${ledger.donors} ${ledger.donors === 1 ? 'gift' : 'gifts'}`}
          />
          <Stat label="Raised offline" value={dollars(offline)} note="From the Giving tab" />
        </Grid>

        <Card padding={4} radius={2} border>
          <Stack gap={4}>
            <Heading size={1}>Stripe donation link</Heading>
            {ledger.link ? (
              <>
                <Flex gap={2} align="center" wrap="wrap">
                  <Badge tone={ledger.link.active ? 'positive' : 'caution'}>
                    {ledger.link.active ? 'Active' : 'Switched off'}
                  </Badge>
                  <Text size={1} style={{wordBreak: 'break-all'}}>
                    {ledger.link.url}
                  </Text>
                </Flex>
                {!ledger.link.active && (
                  <Text size={1} muted>
                    This campaign has ended, so the link shows Stripe’s “campaign has ended”
                    message.
                  </Text>
                )}
                <Flex gap={2} wrap="wrap">
                  <Button
                    icon={CopyIcon}
                    text="Copy link"
                    mode="ghost"
                    onClick={() => copy(ledger.link!.url)}
                  />
                  <Button
                    icon={LaunchIcon}
                    text="Open"
                    mode="ghost"
                    as="a"
                    href={ledger.link.url}
                    target="_blank"
                    rel="noreferrer"
                  />
                </Flex>
                {qr && (
                  <Flex gap={4} align="center" wrap="wrap">
                    <img
                      src={qr}
                      alt="QR code for the Stripe donation link"
                      width={160}
                      height={160}
                    />
                    <Stack gap={3} style={{maxWidth: 380}}>
                      <Text size={1} muted>
                        Scanning this opens Stripe’s card payment page for this campaign. For
                        posters, the campaign page QR code (which also offers naira) is usually
                        better.
                      </Text>
                      <Flex gap={2} wrap="wrap">
                        <Button
                          icon={DownloadIcon}
                          text="Download link QR"
                          mode="ghost"
                          as="a"
                          href={qr}
                          download={`${slug}-stripe-link-qr.png`}
                        />
                        <Button
                          icon={DownloadIcon}
                          text="Campaign page QR card"
                          mode="ghost"
                          as="a"
                          href={`${SITE_URL}/campaigns/${slug}/qr-card.png`}
                          target="_blank"
                          rel="noreferrer"
                        />
                      </Flex>
                    </Stack>
                  </Flex>
                )}
              </>
            ) : (
              <Text size={1} muted>
                {live
                  ? 'The link is created within a minute of publishing. If it doesn’t appear, check that the campaign is published.'
                  : 'A link is created when the campaign is set to Live and published.'}
              </Text>
            )}
          </Stack>
        </Card>

        <Stack gap={3}>
          <Heading size={1}>Recent gifts</Heading>
          <Text size={1} muted>
            Recorded automatically when Stripe confirms a payment. Refunds are made in the Stripe
            dashboard and show here by themselves.
          </Text>
          {ledger.gifts.length ? (
            <Card radius={2} border>
              {ledger.gifts.map((gift, i) => (
                <Flex
                  key={gift._id}
                  padding={3}
                  gap={3}
                  align="center"
                  style={{borderTop: i ? '1px solid var(--card-border-color)' : undefined}}
                >
                  <Box flex={1}>
                    <Text size={1} weight="semibold">
                      {gift.anonymous
                        ? 'Anonymous'
                        : gift.donorName || gift.displayName || 'Anonymous'}
                    </Text>
                    <Box marginTop={2}>
                      <Text size={0} muted>
                        {new Date(gift.createdAt).toLocaleString('en-US', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                        {' · '}
                        {gift.source === 'payment_link' ? 'Donation link' : 'Website'}
                        {gift.recurring ? ' · Monthly' : ''}
                      </Text>
                    </Box>
                  </Box>
                  {gift.refunded > 0 && (
                    <Badge tone="caution">Refunded {dollars(gift.refunded)}</Badge>
                  )}
                  {gift.status !== 'succeeded' && (
                    <Badge tone={gift.status === 'failed' ? 'critical' : 'default'}>
                      {gift.status === 'failed' ? 'Failed' : 'Clearing'}
                    </Badge>
                  )}
                  <Text size={1} weight="semibold">
                    {dollars(gift.amount)}
                  </Text>
                </Flex>
              ))}
            </Card>
          ) : (
            <Card padding={4} radius={2} border tone="transparent">
              <Text size={1} muted>
                No online gifts yet.
              </Text>
            </Card>
          )}
        </Stack>
      </Stack>
    </Box>
  )
}

function Stat({label, value, note}: {label: string; value: string; note?: string}) {
  return (
    <Card padding={4} radius={2} border>
      <Stack gap={3}>
        <Text size={1} muted>
          {label}
        </Text>
        <Text size={3} weight="bold">
          {value}
        </Text>
        {note && (
          <Text size={1} muted>
            {note}
          </Text>
        )}
      </Stack>
    </Card>
  )
}
