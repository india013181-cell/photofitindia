'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Stack, Text, Heading, TextInput, Label } from '@primer/react'
import { SearchIcon, ChevronRightIcon } from '@primer/octicons-react'
import { EXAM_SPECS } from '@/lib/specs'

export function CategoryGrid() {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return EXAM_SPECS
    return EXAM_SPECS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.group.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q),
    )
  }, [query])

  return (
    <Stack direction="vertical" gap="normal">
      <Stack direction="vertical" gap="condensed">
        <Heading as="h2" style={{ fontSize: 24 }}>
          Pick your exam or document
        </Heading>
        <Text style={{ color: 'var(--fgColor-muted)' }}>
          Each page loads the exact pixel size, file-size limit, and format required.
        </Text>
      </Stack>

      <div style={{ maxWidth: 420 }}>
        <TextInput
          leadingVisual={SearchIcon}
          block
          placeholder="Search SSC, IBPS, passport, PAN…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search exams and documents"
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        {filtered.map((s) => (
          <Link
            key={s.slug}
            href={`/${s.slug}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div
              className="pf-card"
              style={{
                height: '100%',
                backgroundColor: 'var(--bgColor-default)',
                border: '1px solid var(--borderColor-default)',
                borderRadius: 'var(--borderRadius-large)',
                padding: 18,
                transition: 'transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease',
              }}
            >
              <Stack direction="vertical" gap="condensed">
                <Stack direction="horizontal" align="center" justify="space-between">
                  <Label variant="accent">{s.group}</Label>
                  <ChevronRightIcon />
                </Stack>
                <Text style={{ fontWeight: 700, fontSize: 16 }}>{s.name}</Text>
                <Text style={{ color: 'var(--fgColor-muted)', fontSize: 13 }}>{s.tagline}</Text>
                <Stack direction="horizontal" gap="condensed" wrap="wrap">
                  <Label variant="secondary" size="small">
                    {s.photo.widthPx}x{s.photo.heightPx}px
                  </Label>
                  <Label variant="secondary" size="small">
                    ≤{s.photo.maxKB}KB
                  </Label>
                </Stack>
              </Stack>
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <Text style={{ color: 'var(--fgColor-muted)' }}>
            No match. Use Custom size in the tool above for any other requirement.
          </Text>
        )}
      </div>
    </Stack>
  )
}
