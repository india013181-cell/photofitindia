import Link from 'next/link'
import { Stack, Text } from '@primer/react'
import { EXAM_SPECS } from '@/lib/specs'

export function SiteFooter() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--borderColor-muted)',
        marginTop: 64,
        backgroundColor: 'var(--bgColor-muted)',
      }}
    >
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '40px 20px' }}>
        <Stack direction="vertical" gap="normal">
          <Text style={{ fontWeight: 700, fontSize: 18 }}>
            PhotoFit<span style={{ color: 'var(--fgColor-accent)' }}>India</span>
          </Text>
          <Text style={{ color: 'var(--fgColor-muted)', maxWidth: 560 }}>
            Free online photo &amp; signature resizer for Indian competitive exams and
            government documents. All image processing happens in your browser — your files never
            leave your device.
          </Text>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: 8,
              marginTop: 8,
            }}
          >
            {EXAM_SPECS.map((s) => (
              <Link
                key={s.slug}
                href={`/${s.slug}`}
                style={{ color: 'var(--fgColor-muted)', textDecoration: 'none', fontSize: 13 }}
              >
                {s.name} photo size
              </Link>
            ))}
          </div>
          <Text style={{ color: 'var(--fgColor-muted)', fontSize: 12, marginTop: 8 }}>
            © {new Date().getFullYear()} PhotoFitIndia. Always confirm requirements on the
            official exam portal before submitting.
          </Text>
        </Stack>
      </div>
    </footer>
  )
}
