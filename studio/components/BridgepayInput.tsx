import {Card, Stack, Text} from '@sanity/ui'
import {type BooleanInputProps, useFormValue} from 'sanity'
import {bridgepayEmbedUrl} from '../lib/bridgepay'

/**
 * The “Match widget with Bread of Hope style” checkbox, with a live preview
 * of the naira widget underneath, styled the way the checkbox says.
 */
export function BridgepayInput(props: BooleanInputProps) {
  const embed = useFormValue(['bridgepayEmbed']) as string | undefined
  const src = bridgepayEmbedUrl(embed, props.value !== false)

  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      {embed?.trim() ? (
        src ? (
          <Card radius={2} border overflow="hidden" style={{maxWidth: 420}}>
            <iframe
              key={src}
              src={src}
              title="BridgePay widget preview"
              style={{display: 'block', width: '100%', height: 560, border: 0}}
              loading="lazy"
            />
          </Card>
        ) : (
          <Card padding={3} radius={2} tone="critical" border>
            <Text size={1}>
              The embed code above isn’t a BridgePay widget, so there is nothing to preview.
            </Text>
          </Card>
        )
      ) : (
        <Card padding={3} radius={2} tone="transparent" border>
          <Text size={1} muted>
            Paste a BridgePay embed code above to preview the naira widget here.
          </Text>
        </Card>
      )}
    </Stack>
  )
}
