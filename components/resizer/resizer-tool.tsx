'use client'

import { useCallback, type ChangeEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Button,
  FormControl,
  Select,
  Stack,
  Text,
  Heading,
  Label,
  Flash,
  Spinner,
  Radio,
  RadioGroup,
  TextInput,
  IconButton,
} from '@primer/react'
import {
  UploadIcon,
  DownloadIcon,
  ImageIcon,
  SyncIcon,
  TrashIcon,
  CheckCircleFillIcon,
  AlertIcon,
} from '@primer/octicons-react'
import {
  EXAM_SPECS,
  GROUPS,
  getSpec,
  type ExamSpec,
  type ImageSpec,
  type ImageFormat,
} from '@/lib/specs'
import {
  loadImage,
  renderToCanvas,
  compressToTarget,
  downloadBlob,
  DEFAULT_TRANSFORM,
  type Transform,
} from '@/lib/image-processor'

type BgMode = 'original' | 'white' | 'blue'
type TargetKind = 'photo' | 'signature'

const BG_HEX: Record<Exclude<BgMode, 'original'>, string> = {
  white: '#ffffff',
  blue: '#4c84ff',
}

interface ResultState {
  url: string
  blob: Blob
  sizeKB: number
  width: number
  height: number
  format: ImageFormat
}

const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bgColor-default)',
  border: '1px solid var(--borderColor-default)',
  borderRadius: 'var(--borderRadius-large)',
  boxShadow: 'var(--shadow-resting-medium)',
  padding: 24,
}

export function ResizerTool({ initialSlug }: { initialSlug?: string }) {
  const [slug, setSlug] = useState<string>(initialSlug ?? EXAM_SPECS[0].slug)
  const [useCustom, setUseCustom] = useState(false)
  const [targetKind, setTargetKind] = useState<TargetKind>('photo')

  // Custom-mode fields
  const [customW, setCustomW] = useState('200')
  const [customH, setCustomH] = useState('230')
  const [customKB, setCustomKB] = useState('50')
  const [customFormat, setCustomFormat] = useState<ImageFormat>('jpeg')

  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [transform, setTransform] = useState<Transform>(DEFAULT_TRANSFORM)
  const [bgMode, setBgMode] = useState<BgMode>('original')
  const [removeBg, setRemoveBg] = useState(false)

  const [result, setResult] = useState<ResultState | null>(null)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const previewRef = useRef<HTMLCanvasElement>(null)
  const dragState = useRef<{ x: number; y: number } | null>(null)

  const spec: ExamSpec | undefined = getSpec(slug)

  const activeSpec: ImageSpec = useMemo(() => {
    if (useCustom) {
      return {
        widthPx: Math.max(1, parseInt(customW) || 1),
        heightPx: Math.max(1, parseInt(customH) || 1),
        maxKB: Math.max(1, parseInt(customKB) || 50),
        dpi: 300,
        format: customFormat,
      }
    }
    if (!spec) return EXAM_SPECS[0].photo
    if (targetKind === 'signature' && spec.signature) return spec.signature
    return spec.photo
  }, [useCustom, customW, customH, customKB, customFormat, spec, targetKind])

  const hasSignature = !useCustom && !!spec?.signature

  // Reset result whenever inputs that affect output change.
  useEffect(() => {
    setResult((r) => {
      if (r) URL.revokeObjectURL(r.url)
      return null
    })
  }, [activeSpec, transform, bgMode, removeBg, img])

  // Live preview draw.
  useEffect(() => {
    const canvas = previewRef.current
    if (!canvas || !img) return
    renderToCanvas(
      img,
      {
        ...transform,
        targetW: activeSpec.widthPx,
        targetH: activeSpec.heightPx,
        bgColor: bgMode === 'original' ? null : BG_HEX[bgMode],
        removeBg,
        format: activeSpec.format,
      },
      canvas,
    )
  }, [img, transform, activeSpec, bgMode, removeBg])

  const onFiles = useCallback(async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG or PNG).')
      return
    }
    setError(null)
    try {
      const image = await loadImage(file)
      setImg(image)
      setFileName(file.name)
      setTransform(DEFAULT_TRANSFORM)
    } catch {
      setError('Could not read that image. Try a different file.')
    }
  }, [])

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    onFiles(e.dataTransfer.files)
  }

  // Drag-to-reposition on the preview canvas.
  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!img) return
    ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
    dragState.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragState.current || !previewRef.current) return
    const rect = previewRef.current.getBoundingClientRect()
    const scaleX = activeSpec.widthPx / rect.width
    const scaleY = activeSpec.heightPx / rect.height
    const dx = (e.clientX - dragState.current.x) * scaleX
    const dy = (e.clientY - dragState.current.y) * scaleY
    dragState.current = { x: e.clientX, y: e.clientY }
    setTransform((t) => ({ ...t, offsetX: t.offsetX + dx, offsetY: t.offsetY + dy }))
  }
  const onPointerUp = () => {
    dragState.current = null
  }

  const generate = useCallback(async () => {
    if (!img) return
    setProcessing(true)
    setError(null)
    try {
      const canvas = renderToCanvas(img, {
        ...transform,
        targetW: activeSpec.widthPx,
        targetH: activeSpec.heightPx,
        bgColor: bgMode === 'original' ? null : BG_HEX[bgMode],
        removeBg,
        format: activeSpec.format,
      })
      const { blob, sizeKB } = await compressToTarget(
        canvas,
        activeSpec.format,
        activeSpec.maxKB,
        activeSpec.minKB,
      )
      setResult({
        url: URL.createObjectURL(blob),
        blob,
        sizeKB,
        width: activeSpec.widthPx,
        height: activeSpec.heightPx,
        format: activeSpec.format,
      })
    } catch {
      setError('Something went wrong while processing the image.')
    } finally {
      setProcessing(false)
    }
  }, [img, transform, activeSpec, bgMode, removeBg])

  const onDownload = () => {
    if (!result) return
    const base =
      (fileName.replace(/\.[^.]+$/, '') || 'image') +
      `_${result.width}x${result.height}`
    downloadBlob(result.blob, `${base}.${result.format === 'png' ? 'png' : 'jpg'}`)
  }

  // Portals enforce the maximum; being under the cap is a pass. Below the
  // minimum is acceptable but we surface a tip to nudge the size up.
  const underMax = !!result && result.sizeKB <= activeSpec.maxKB
  const belowMin =
    !!result && !!activeSpec.minKB && result.sizeKB < activeSpec.minKB
  const overMax = !!result && result.sizeKB > activeSpec.maxKB

  return (
    <div style={cardStyle}>
      <Stack direction="vertical" gap="normal">
        {/* Spec selectors */}
        <Stack direction="horizontal" gap="normal" wrap="wrap" align="end">
          <div style={{ flex: '1 1 240px' }}>
            <FormControl disabled={useCustom}>
              <FormControl.Label>Exam / document</FormControl.Label>
              <Select
                block
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value)
                  setTargetKind('photo')
                }}
              >
                {GROUPS.map((g) => (
                  <optgroup key={g} label={g}>
                    {EXAM_SPECS.filter((s) => s.group === g).map((s) => (
                      <Select.Option key={s.slug} value={s.slug}>
                        {s.name}
                      </Select.Option>
                    ))}
                  </optgroup>
                ))}
              </Select>
            </FormControl>
          </div>
          <FormControl>
            <FormControl.Label>Mode</FormControl.Label>
            <Button
              variant={useCustom ? 'primary' : 'default'}
              onClick={() => setUseCustom((v) => !v)}
            >
              {useCustom ? 'Custom size: ON' : 'Use custom size'}
            </Button>
          </FormControl>
        </Stack>

        {useCustom ? (
          <Stack direction="horizontal" gap="condensed" wrap="wrap">
            <FormControl>
              <FormControl.Label>Width (px)</FormControl.Label>
              <TextInput
                type="number"
                value={customW}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setCustomW(e.target.value)}
              />
            </FormControl>
            <FormControl>
              <FormControl.Label>Height (px)</FormControl.Label>
              <TextInput
                type="number"
                value={customH}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setCustomH(e.target.value)}
              />
            </FormControl>
            <FormControl>
              <FormControl.Label>Max size (KB)</FormControl.Label>
              <TextInput
                type="number"
                value={customKB}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setCustomKB(e.target.value)}
              />
            </FormControl>
            <FormControl>
              <FormControl.Label>Format</FormControl.Label>
              <Select
                value={customFormat}
                onChange={(e) => setCustomFormat(e.target.value as ImageFormat)}
              >
                <Select.Option value="jpeg">JPG</Select.Option>
                <Select.Option value="png">PNG</Select.Option>
              </Select>
            </FormControl>
          </Stack>
        ) : (
          hasSignature && (
            <RadioGroup
              name="target-kind"
              onChange={(sel) => setTargetKind((sel as TargetKind) ?? 'photo')}
            >
              <RadioGroup.Label>Resize which item?</RadioGroup.Label>
              <Stack direction="horizontal" gap="normal">
                <FormControl>
                  <Radio value="photo" checked={targetKind === 'photo'} />
                  <FormControl.Label>Photo</FormControl.Label>
                </FormControl>
                <FormControl>
                  <Radio value="signature" checked={targetKind === 'signature'} />
                  <FormControl.Label>Signature</FormControl.Label>
                </FormControl>
              </Stack>
            </RadioGroup>
          )
        )}

        {/* Required spec summary */}
        <Stack direction="horizontal" gap="condensed" wrap="wrap" align="center">
          <Label variant="accent">
            {activeSpec.widthPx} x {activeSpec.heightPx} px
          </Label>
          <Label variant="success">
            {activeSpec.minKB ? `${activeSpec.minKB}–` : 'max '}
            {activeSpec.maxKB} KB
          </Label>
          <Label variant="secondary">{activeSpec.format === 'png' ? 'PNG' : 'JPG'}</Label>
          <Label variant="secondary">{activeSpec.dpi} DPI</Label>
        </Stack>

        {error && (
          <Flash variant="danger">
            <AlertIcon /> {error}
          </Flash>
        )}

        {/* Upload + workspace */}
        {!img ? (
          <label
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              padding: '48px 24px',
              borderRadius: 'var(--borderRadius-large)',
              border: `2px dashed ${
                dragOver ? 'var(--borderColor-accent-emphasis)' : 'var(--borderColor-default)'
              }`,
              backgroundColor: dragOver
                ? 'var(--bgColor-accent-muted)'
                : 'var(--bgColor-muted)',
              cursor: 'pointer',
              transition: 'background-color 120ms ease, border-color 120ms ease',
            }}
          >
            <UploadIcon size={32} />
            <Text style={{ fontWeight: 600 }}>Drag &amp; drop your image here</Text>
            <Text style={{ color: 'var(--fgColor-muted)' }}>or click to browse (JPG / PNG)</Text>
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>
        ) : (
          <Stack direction="horizontal" gap="spacious" wrap="wrap">
            {/* Before / After previews */}
            <Stack direction="vertical" gap="condensed" style={{ flex: '1 1 220px' }}>
              <Text style={{ fontWeight: 600, color: 'var(--fgColor-muted)' }}>Original</Text>
              <div
                style={{
                  borderRadius: 'var(--borderRadius-medium)',
                  border: '1px solid var(--borderColor-default)',
                  overflow: 'hidden',
                  backgroundColor: 'var(--bgColor-inset)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 160,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src || '/placeholder.svg'}
                  alt="Original upload"
                  style={{ maxWidth: '100%', maxHeight: 260, display: 'block' }}
                />
              </div>
            </Stack>

            <Stack direction="vertical" gap="condensed" style={{ flex: '1 1 220px' }}>
              <Text style={{ fontWeight: 600, color: 'var(--fgColor-accent)' }}>
                Preview (drag to reposition)
              </Text>
              <div
                style={{
                  borderRadius: 'var(--borderRadius-medium)',
                  border: '1px solid var(--borderColor-accent-emphasis)',
                  overflow: 'hidden',
                  backgroundColor: 'var(--bgColor-inset)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 160,
                }}
              >
                <canvas
                  ref={previewRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  style={{
                    maxWidth: '100%',
                    maxHeight: 260,
                    display: 'block',
                    cursor: 'grab',
                    touchAction: 'none',
                  }}
                />
              </div>
            </Stack>
          </Stack>
        )}

        {/* Adjustment controls */}
        {img && (
          <Stack direction="vertical" gap="normal">
            <Stack direction="horizontal" gap="spacious" wrap="wrap">
              <div style={{ flex: '1 1 200px' }}>
                <Text style={{ fontSize: 12, color: 'var(--fgColor-muted)' }}>
                  Zoom ({transform.zoom.toFixed(2)}x)
                </Text>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.01}
                  value={transform.zoom}
                  onChange={(e) =>
                    setTransform((t) => ({ ...t, zoom: parseFloat(e.target.value) }))
                  }
                  style={{ width: '100%', accentColor: 'var(--fgColor-accent)' }}
                />
              </div>
              <div style={{ flex: '1 1 200px' }}>
                <Text style={{ fontSize: 12, color: 'var(--fgColor-muted)' }}>
                  Rotate ({transform.rotation}&deg;)
                </Text>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={transform.rotation}
                  onChange={(e) =>
                    setTransform((t) => ({ ...t, rotation: parseInt(e.target.value) }))
                  }
                  style={{ width: '100%', accentColor: 'var(--fgColor-accent)' }}
                />
              </div>
            </Stack>

            <Stack direction="horizontal" gap="condensed" wrap="wrap" align="center">
              <Text style={{ fontSize: 12, color: 'var(--fgColor-muted)' }}>Background:</Text>
              <Button
                size="small"
                variant={bgMode === 'original' ? 'primary' : 'default'}
                onClick={() => setBgMode('original')}
              >
                Original
              </Button>
              <Button
                size="small"
                variant={bgMode === 'white' ? 'primary' : 'default'}
                onClick={() => setBgMode('white')}
              >
                White
              </Button>
              <Button
                size="small"
                variant={bgMode === 'blue' ? 'primary' : 'default'}
                onClick={() => setBgMode('blue')}
              >
                Blue
              </Button>
              <Button
                size="small"
                leadingVisual={removeBg ? CheckCircleFillIcon : undefined}
                variant={removeBg ? 'primary' : 'default'}
                onClick={() => setRemoveBg((v) => !v)}
              >
                Remove background
              </Button>
              <IconButton
                icon={SyncIcon}
                size="small"
                aria-label="Reset adjustments"
                onClick={() => setTransform(DEFAULT_TRANSFORM)}
              />
              <IconButton
                icon={TrashIcon}
                size="small"
                variant="danger"
                aria-label="Remove image"
                onClick={() => {
                  setImg(null)
                  setFileName('')
                }}
              />
            </Stack>

            {removeBg && (
              <Text style={{ fontSize: 12, color: 'var(--fgColor-muted)' }}>
                Background removal works best on photos shot against a plain, evenly lit wall.
                Pick White or Blue to fill behind your subject.
              </Text>
            )}

            {/* Actions */}
            <Stack direction="horizontal" gap="condensed" wrap="wrap" align="center">
              <Button
                variant="primary"
                leadingVisual={ImageIcon}
                onClick={generate}
                disabled={processing}
              >
                {processing ? 'Processing…' : 'Generate & check size'}
              </Button>
              <Button
                leadingVisual={DownloadIcon}
                onClick={onDownload}
                disabled={!result}
              >
                Download
              </Button>
              {processing && <Spinner size="small" srText="Processing image" />}
            </Stack>

            {/* Result summary */}
            {result && (
              <Flash variant={overMax ? 'warning' : 'success'}>
                <Stack direction="horizontal" gap="condensed" align="center" wrap="wrap">
                  {overMax ? <AlertIcon /> : <CheckCircleFillIcon />}
                  <Text style={{ fontWeight: 600 }}>
                    {result.width} x {result.height} px · {result.sizeKB} KB ·{' '}
                    {result.format === 'png' ? 'PNG' : 'JPG'}
                  </Text>
                  <Text style={{ color: 'var(--fgColor-muted)' }}>
                    {overMax
                      ? `Still above the ${activeSpec.maxKB} KB limit — lower the zoom or switch to JPG.`
                      : belowMin
                        ? `Ready. It is just under the ${activeSpec.minKB} KB minimum — zoom in slightly if your portal strictly requires it.`
                        : 'Ready — matches the required specification.'}
                  </Text>
                </Stack>
              </Flash>
            )}
          </Stack>
        )}
      </Stack>
    </div>
  )
}
