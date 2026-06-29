import { Stack, Text, Heading, Label } from '@primer/react'
import { ZapIcon, ShieldCheckIcon } from '@primer/octicons-react'
import { SiteHeader } from '@/components/site/header'
import { SiteFooter } from '@/components/site/footer'
import { CategoryGrid } from '@/components/site/category-grid'
import { Features, PremiumCallout } from '@/components/site/features'
import { ResizerTool } from '@/components/resizer/resizer-tool'

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main style={{ maxWidth: 1080, margin: '0 auto', padding: '0 20px' }}>
        <section className="pf-glow" style={{ padding: '40px 0 8px' }}>
          <Stack direction="vertical" gap="normal" align="center">
            <Label variant="accent">Free · No signup · Private</Label>
            <Heading
              as="h1"
              style={{
                fontSize: 'clamp(28px, 5vw, 48px)',
                textAlign: 'center',
                lineHeight: 1.1,
                maxWidth: 760,
              }}
            >
              Free Photo &amp; Signature Resizer for Exams
            </Heading>
            <Text
              style={{
                color: 'var(--fgColor-muted)',
                textAlign: 'center',
                maxWidth: 620,
                fontSize: 18,
              }}
            >
              Instantly resize, crop, and compress your photo and signature to the exact pixels and
              KB limit required by SSC, UPSC, IBPS, Railway, passport, PAN and more.
            </Text>
            <Stack direction="horizontal" gap="normal" align="center" wrap="wrap">
              <Stack direction="horizontal" gap="condensed" align="center">
                <span style={{ color: 'var(--fgColor-accent)' }}>
                  <ZapIcon size={16} />
                </span>
                <Text style={{ fontSize: 14, color: 'var(--fgColor-muted)' }}>
                  Resizes in one click
                </Text>
              </Stack>
              <Stack direction="horizontal" gap="condensed" align="center">
                <span style={{ color: 'var(--fgColor-success)' }}>
                  <ShieldCheckIcon size={16} />
                </span>
                <Text style={{ fontSize: 14, color: 'var(--fgColor-muted)' }}>
                  Files stay on your device
                </Text>
              </Stack>
            </Stack>
          </Stack>
        </section>

        <section style={{ paddingTop: 24 }}>
          <ResizerTool />
        </section>

        <section style={{ paddingTop: 56 }}>
          <CategoryGrid />
        </section>

        <section style={{ paddingTop: 56 }}>
          <Features />
        </section>

        <section style={{ paddingTop: 56 }}>
          <PremiumCallout />
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
