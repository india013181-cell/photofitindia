import { Stack, Text, Heading, Label, Button } from '@primer/react'
import {
  ZapIcon,
  ShieldCheckIcon,
  DeviceMobileIcon,
  PaintbrushIcon,
  RocketIcon,
  CheckCircleFillIcon,
} from '@primer/octicons-react'

const FEATURES = [
  {
    icon: ZapIcon,
    title: 'Instant auto-resize',
    body: 'Crop, resize, and compress to the exact pixels and KB limit in one click.',
  },
  {
    icon: ShieldCheckIcon,
    title: '100% private',
    body: 'Everything runs in your browser. Your photo never gets uploaded to a server.',
  },
  {
    icon: PaintbrushIcon,
    title: 'Background fix',
    body: 'Set a clean white or blue background — the most common exam requirement.',
  },
  {
    icon: DeviceMobileIcon,
    title: 'Works on mobile',
    body: 'Upload straight from your phone gallery or camera. Fully responsive.',
  },
]

export function Features() {
  return (
    <Stack direction="vertical" gap="normal">
      <Heading as="h2" style={{ fontSize: 24 }}>
        Why PhotoFitIndia
      </Heading>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}
      >
        {FEATURES.map((f) => (
          <div
            key={f.title}
            style={{
              backgroundColor: 'var(--bgColor-default)',
              border: '1px solid var(--borderColor-default)',
              borderRadius: 'var(--borderRadius-large)',
              padding: 18,
            }}
          >
            <Stack direction="vertical" gap="condensed">
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--borderRadius-medium)',
                  backgroundColor: 'var(--bgColor-accent-muted)',
                  color: 'var(--fgColor-accent)',
                }}
              >
                <f.icon size={18} />
              </span>
              <Text style={{ fontWeight: 700 }}>{f.title}</Text>
              <Text style={{ color: 'var(--fgColor-muted)', fontSize: 14 }}>{f.body}</Text>
            </Stack>
          </div>
        ))}
      </div>
    </Stack>
  )
}

export function PremiumCallout() {
  const perks = [
    'Bulk resize multiple photos at once',
    'Batch processing for coaching institutes',
    'No watermark, priority support',
  ]
  return (
    <div
      style={{
        borderRadius: 'var(--borderRadius-large)',
        border: '1px solid var(--borderColor-accent-emphasis)',
        padding: 28,
        background:
          'linear-gradient(135deg, var(--bgColor-accent-muted), var(--bgColor-done-muted))',
      }}
    >
      <Stack direction="vertical" gap="normal">
        <Stack direction="horizontal" gap="condensed" align="center">
          <RocketIcon size={20} />
          <Label variant="done">Premium for institutes</Label>
        </Stack>
        <Heading as="h2" style={{ fontSize: 24 }}>
          Resizing for a whole batch?
        </Heading>
        <Text style={{ color: 'var(--fgColor-muted)', maxWidth: 520 }}>
          The core tool is free forever. Upgrade for bulk and batch workflows built for coaching
          centres and cyber cafés.
        </Text>
        <Stack direction="vertical" gap="condensed">
          {perks.map((p) => (
            <Stack key={p} direction="horizontal" gap="condensed" align="center">
              <span style={{ color: 'var(--fgColor-success)' }}>
                <CheckCircleFillIcon size={16} />
              </span>
              <Text>{p}</Text>
            </Stack>
          ))}
        </Stack>
        <div>
          <Button variant="primary" size="large">
            Notify me at launch
          </Button>
        </div>
      </Stack>
    </div>
  )
}
