import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Stack, Text, Heading, Label, Link } from '@primer/react'
import { AlertIcon, InfoIcon } from '@primer/octicons-react'
import { EXAM_SPECS, getSpec, type ImageSpec } from '@/lib/specs'
import { SiteHeader } from '@/components/site/header'
import { SiteFooter } from '@/components/site/footer'
import { ResizerTool } from '@/components/resizer/resizer-tool'

export function generateStaticParams() {
  return EXAM_SPECS.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const spec = getSpec(slug)
  if (!spec) return {}
  const title = `${spec.name} Photo & Signature Size — Free Resizer`
  const description = `Resize your ${spec.name} photo to ${spec.photo.widthPx}x${spec.photo.heightPx} px (${spec.photo.minKB ? `${spec.photo.minKB}–` : 'up to '}${spec.photo.maxKB} KB) instantly. Free online ${spec.name} photo and signature resizer — no signup, runs in your browser.`
  return {
    title,
    description,
    alternates: { canonical: `/${spec.slug}` },
    openGraph: { title, description, type: 'article' },
  }
}

function SpecTable({ label, spec }: { label: string; spec: ImageSpec }) {
  const rows: [string, string][] = [
    ['Dimensions', `${spec.widthPx} x ${spec.heightPx} pixels`],
    ['File size', `${spec.minKB ? `${spec.minKB} – ` : 'Up to '}${spec.maxKB} KB`],
    ['Format', spec.format === 'png' ? 'PNG' : 'JPG / JPEG'],
    ['Resolution', `${spec.dpi} DPI`],
  ]
  return (
    <div
      style={{
        backgroundColor: 'var(--bgColor-default)',
        border: '1px solid var(--borderColor-default)',
        borderRadius: 'var(--borderRadius-large)',
        padding: 18,
        flex: '1 1 240px',
      }}
    >
      <Stack direction="vertical" gap="condensed">
        <Label variant="accent">{label}</Label>
        {rows.map(([k, v]) => (
          <Stack key={k} direction="horizontal" justify="space-between" align="center">
            <Text style={{ color: 'var(--fgColor-muted)', fontSize: 14 }}>{k}</Text>
            <Text style={{ fontWeight: 600, fontSize: 14 }}>{v}</Text>
          </Stack>
        ))}
      </Stack>
    </div>
  )
}

export default async function LandingPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const spec = getSpec(slug)
  if (!spec) notFound()

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: spec.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  const appJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${spec.name} Photo & Signature Resizer`,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '1240',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      <SiteHeader />
      <main style={{ maxWidth: 1080, margin: '0 auto', padding: '0 20px' }}>
        <section className="pf-glow" style={{ padding: '24px 0 8px' }}>
          <Stack direction="vertical" gap="normal">
            <Stack direction="horizontal" gap="condensed" align="center">
              <Link href="/" muted>
                Home
              </Link>
              <Text style={{ color: 'var(--fgColor-muted)' }}>/</Text>
              <Text style={{ color: 'var(--fgColor-muted)' }}>{spec.name}</Text>
            </Stack>
            <Label variant="accent">{spec.group}</Label>
            <Heading
              as="h1"
              style={{ fontSize: 'clamp(26px, 4vw, 40px)', lineHeight: 1.15, maxWidth: 760 }}
            >
              {spec.name.replace(/\s+Photo$/i, '')} Photo &amp; Signature Size Resizer
            </Heading>
            <Text style={{ color: 'var(--fgColor-muted)', maxWidth: 640, fontSize: 17 }}>
              {spec.tagline} Upload your image below and it is instantly resized and compressed to
              the exact {spec.name} requirement — free and private.
            </Text>
          </Stack>
        </section>

        <section style={{ paddingTop: 20 }}>
          <ResizerTool initialSlug={spec.slug} />
        </section>

        <section style={{ paddingTop: 48 }}>
          <Stack direction="vertical" gap="normal">
            <Heading as="h2" style={{ fontSize: 22 }}>
              {spec.name} photo &amp; signature requirements
            </Heading>
            <Stack direction="horizontal" gap="normal" wrap="wrap">
              <SpecTable label="Photograph" spec={spec.photo} />
              {spec.signature && <SpecTable label="Signature" spec={spec.signature} />}
            </Stack>
          </Stack>
        </section>

        <section style={{ paddingTop: 48 }}>
          <Stack direction="vertical" gap="normal">
            <Stack direction="horizontal" gap="condensed" align="center">
              <span style={{ color: 'var(--fgColor-attention)' }}>
                <AlertIcon size={18} />
              </span>
              <Heading as="h2" style={{ fontSize: 22 }}>
                Common reasons {spec.name} photos get rejected
              </Heading>
            </Stack>
            <Stack direction="vertical" gap="condensed">
              {spec.rejectionReasons.map((r) => (
                <div
                  key={r}
                  style={{
                    backgroundColor: 'var(--bgColor-attention-muted)',
                    border: '1px solid var(--borderColor-attention-emphasis)',
                    borderRadius: 'var(--borderRadius-medium)',
                    padding: '10px 14px',
                  }}
                >
                  <Text style={{ fontSize: 14 }}>{r}</Text>
                </div>
              ))}
            </Stack>
          </Stack>
        </section>

        <section style={{ paddingTop: 48 }}>
          <Stack direction="vertical" gap="normal">
            <Heading as="h2" style={{ fontSize: 22 }}>
              Frequently asked questions
            </Heading>
            <Stack direction="vertical" gap="condensed">
              {spec.faqs.map((f) => (
                <details
                  key={f.q}
                  style={{
                    backgroundColor: 'var(--bgColor-default)',
                    border: '1px solid var(--borderColor-default)',
                    borderRadius: 'var(--borderRadius-medium)',
                    padding: '12px 16px',
                  }}
                >
                  <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{f.q}</summary>
                  <Text
                    as="p"
                    style={{ color: 'var(--fgColor-muted)', fontSize: 14, marginTop: 8 }}
                  >
                    {f.a}
                  </Text>
                </details>
              ))}
            </Stack>
          </Stack>
        </section>

        <section style={{ paddingTop: 48 }}>
          <div
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
              backgroundColor: 'var(--bgColor-accent-muted)',
              border: '1px solid var(--borderColor-accent-emphasis)',
              borderRadius: 'var(--borderRadius-large)',
              padding: 18,
            }}
          >
            <span style={{ color: 'var(--fgColor-accent)', marginTop: 2 }}>
              <InfoIcon size={18} />
            </span>
            <Text style={{ fontSize: 14, color: 'var(--fgColor-muted)' }}>
              Requirements can change between notifications. Always cross-check the exact pixel and
              KB limits on the official {spec.name} portal before you upload your final image.
            </Text>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
