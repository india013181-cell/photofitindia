'use client'

import Link from 'next/link'
import { Stack, Text, IconButton } from '@primer/react'
import { SunIcon, MoonIcon, ImageIcon } from '@primer/octicons-react'
import { useColorMode } from '@/components/providers'

export function SiteHeader() {
  const { mode, toggle } = useColorMode()
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        backdropFilter: 'saturate(140%) blur(12px)',
        backgroundColor: 'color-mix(in srgb, var(--bgColor-default) 78%, transparent)',
        borderBottom: '1px solid var(--borderColor-muted)',
      }}
    >
      <div
        style={{
          maxWidth: 1080,
          margin: '0 auto',
          padding: '12px 20px',
        }}
      >
        <Stack direction="horizontal" align="center" justify="space-between">
          <Link href="/" style={{ textDecoration: 'none' }}>
            <Stack direction="horizontal" gap="condensed" align="center">
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 32,
                  height: 32,
                  borderRadius: 'var(--borderRadius-medium)',
                  background:
                    'linear-gradient(135deg, var(--bgColor-accent-emphasis), var(--bgColor-done-emphasis))',
                  color: 'var(--fgColor-onEmphasis)',
                }}
              >
                <ImageIcon size={18} />
              </span>
              <Text style={{ fontWeight: 700, fontSize: 18, color: 'var(--fgColor-default)' }}>
                PhotoFit<span style={{ color: 'var(--fgColor-accent)' }}>India</span>
              </Text>
            </Stack>
          </Link>
          <IconButton
            icon={mode === 'day' ? MoonIcon : SunIcon}
            aria-label={mode === 'day' ? 'Switch to dark mode' : 'Switch to light mode'}
            variant="invisible"
            onClick={toggle}
          />
        </Stack>
      </div>
    </header>
  )
}
