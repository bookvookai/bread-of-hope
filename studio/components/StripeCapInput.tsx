import {Card, Stack, Text} from '@sanity/ui'
import type {NumberInputProps} from 'sanity'
import {STRIPE_LINK_MAX} from '../schemaTypes/constants'

const cap = `$${STRIPE_LINK_MAX.toLocaleString('en-US')}`

/** The “Largest gift” number, with Stripe’s per-gift limit spelled out above it. */
export function StripeCapInput(props: NumberInputProps) {
  return (
    <Stack gap={3}>
      <Card padding={3} radius={2} tone="caution" border>
        <Text size={1}>
          Stripe only accepts up to {cap} per gift through a donation link, so the largest gift can
          be at most {STRIPE_LINK_MAX}. Set it to {STRIPE_LINK_MAX} to allow the most.
        </Text>
      </Card>
      {props.renderDefault(props)}
    </Stack>
  )
}
