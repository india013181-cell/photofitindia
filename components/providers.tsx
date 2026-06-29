'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { ThemeProvider, BaseStyles } from '@primer/react'
import { StyledComponentsRegistry } from './styled-components-registry'

type Mode = 'day' | 'night'

interface ColorModeContextValue {
  mode: Mode
  toggle: () => void
}

const ColorModeContext = createContext<ColorModeContextValue>({
  mode: 'night',
  toggle: () => {},
})

export function useColorMode() {
  return useContext(ColorModeContext)
}

/**
 * App-wide Primer providers. We keep `data-color-mode` on <html> in sync with
 * the ThemeProvider `colorMode` so styled-components and the primitive token
 * CSS always resolve to the same theme.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>('night')

  useEffect(() => {
    const stored = (typeof window !== 'undefined' &&
      window.localStorage.getItem('pf-color-mode')) as Mode | null
    if (stored === 'day' || stored === 'night') setMode(stored)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-color-mode', mode === 'day' ? 'light' : 'dark')
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('pf-color-mode', mode)
    }
  }, [mode])

  const toggle = useCallback(() => {
    setMode((m) => (m === 'day' ? 'night' : 'day'))
  }, [])

  return (
    <StyledComponentsRegistry>
      <ColorModeContext.Provider value={{ mode, toggle }}>
        <ThemeProvider
          colorMode={mode}
          dayScheme="light"
          nightScheme="dark"
          preventSSRMismatch
        >
          <BaseStyles>{children}</BaseStyles>
        </ThemeProvider>
      </ColorModeContext.Provider>
    </StyledComponentsRegistry>
  )
}
