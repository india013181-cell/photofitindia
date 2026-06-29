export type ImageFormat = 'jpeg' | 'png'

export interface ImageSpec {
  /** Target width in pixels */
  widthPx: number
  /** Target height in pixels */
  heightPx: number
  /** Minimum acceptable file size in KB (optional) */
  minKB?: number
  /** Maximum acceptable file size in KB */
  maxKB: number
  /** Recommended DPI (informational — most portals validate pixels + size) */
  dpi: number
  format: ImageFormat
}

export interface ExamSpec {
  /** URL slug used for the SEO landing page, e.g. "ssc-chsl-photo-size" */
  slug: string
  /** Display name, e.g. "SSC CHSL" */
  name: string
  /** Short label used in cards / search */
  shortName: string
  /** Grouping for the category selector */
  group:
    | 'SSC'
    | 'UPSC'
    | 'Banking'
    | 'Railway'
    | 'State PCS'
    | 'Police'
    | 'Documents'
  /** One-line description shown on cards and landing pages */
  tagline: string
  photo: ImageSpec
  signature?: ImageSpec
  /** Common reasons applications get rejected for this exam/document */
  rejectionReasons: string[]
  faqs: { q: string; a: string }[]
}

export const EXAM_SPECS: ExamSpec[] = [
  {
    slug: 'ssc-cgl-photo-size',
    name: 'SSC CGL',
    shortName: 'SSC CGL',
    group: 'SSC',
    tagline: 'Combined Graduate Level photo & signature resizer.',
    photo: { widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 140, heightPx: 60, minKB: 10, maxKB: 20, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'Photograph older than 3 months or without a visible name and date strip (when required).',
      'File size above the 50 KB limit or below the 20 KB minimum.',
      'Blurred, dark, or low-contrast photo where the face is not clearly visible.',
    ],
    faqs: [
      { q: 'What is the photo size for SSC CGL?', a: 'The photograph should be 200 x 230 pixels in JPG format, between 20 KB and 50 KB.' },
      { q: 'What is the signature size for SSC CGL?', a: 'The signature should be 140 x 60 pixels in JPG format, between 10 KB and 20 KB.' },
    ],
  },
  {
    slug: 'ssc-chsl-photo-size',
    name: 'SSC CHSL',
    shortName: 'SSC CHSL',
    group: 'SSC',
    tagline: 'Combined Higher Secondary Level photo & signature resizer.',
    photo: { widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 140, heightPx: 60, minKB: 10, maxKB: 20, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'Photo not taken against a light/plain background.',
      'File exceeds 50 KB or signature exceeds 20 KB.',
      'Signature in capital letters or not done with black/blue ink on white paper.',
    ],
    faqs: [
      { q: 'What is the photo size for SSC CHSL?', a: 'The photo must be 200 x 230 pixels, JPG, 20–50 KB.' },
      { q: 'Can I upload a selfie for SSC CHSL?', a: 'No. Use a recent passport-style photo with a plain light background and a clearly visible face.' },
    ],
  },
  {
    slug: 'ssc-mts-photo-size',
    name: 'SSC MTS',
    shortName: 'SSC MTS',
    group: 'SSC',
    tagline: 'Multi-Tasking Staff photo & signature resizer.',
    photo: { widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 140, heightPx: 60, minKB: 10, maxKB: 20, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'File size outside the 20–50 KB range for photo.',
      'Cropped or tilted face, or face covering more/less than the required frame.',
      'Coloured or patterned background instead of a plain light one.',
    ],
    faqs: [
      { q: 'What photo size does SSC MTS require?', a: 'A 200 x 230 pixel JPG between 20 KB and 50 KB.' },
    ],
  },
  {
    slug: 'upsc-photo-size',
    name: 'UPSC Civil Services',
    shortName: 'UPSC',
    group: 'UPSC',
    tagline: 'Civil Services (IAS/IPS) photo & signature resizer.',
    photo: { widthPx: 350, heightPx: 350, minKB: 20, maxKB: 300, dpi: 300, format: 'jpeg' },
    signature: { widthPx: 350, heightPx: 100, minKB: 20, maxKB: 300, dpi: 300, format: 'jpeg' },
    rejectionReasons: [
      'Photo without the candidate name and date of capture printed at the bottom (UPSC requirement).',
      'File size above 300 KB or below 20 KB.',
      'Photo not in JPG format or dimensions far from 350 x 350 pixels.',
    ],
    faqs: [
      { q: 'What is the UPSC photo size?', a: 'UPSC recommends a 350 x 350 pixel JPG photo between 20 KB and 300 KB, ideally with your name and date printed at the bottom.' },
      { q: 'Does UPSC need name on the photo?', a: 'Yes, UPSC asks for the candidate name and the date the photo was taken to be visible on the photograph.' },
    ],
  },
  {
    slug: 'ibps-photo-size',
    name: 'IBPS PO & Clerk',
    shortName: 'IBPS',
    group: 'Banking',
    tagline: 'IBPS PO / Clerk photo, signature, thumb & handwriting resizer.',
    photo: { widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 140, heightPx: 60, minKB: 10, maxKB: 20, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'Photo or signature file size outside the prescribed KB range.',
      'Signature done in capital letters (IBPS requires running handwriting).',
      'Low-resolution or pixelated image after resizing.',
    ],
    faqs: [
      { q: 'What is the IBPS photo size?', a: 'IBPS requires a 200 x 230 pixel JPG photo of 20–50 KB.' },
      { q: 'What is the IBPS signature size?', a: 'The signature should be 140 x 60 pixels, JPG, 10–20 KB.' },
    ],
  },
  {
    slug: 'sbi-po-clerk-photo-size',
    name: 'SBI PO & Clerk',
    shortName: 'SBI',
    group: 'Banking',
    tagline: 'SBI PO / Clerk photo & signature resizer.',
    photo: { widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 140, heightPx: 60, minKB: 10, maxKB: 20, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'File size above 50 KB for photo or 20 KB for signature.',
      'Signature scanned with a dark or coloured background.',
      'Old or unclear photograph.',
    ],
    faqs: [
      { q: 'What is the SBI PO photo size?', a: 'A 200 x 230 pixel JPG photo between 20 KB and 50 KB.' },
    ],
  },
  {
    slug: 'railway-rrb-photo-size',
    name: 'Railway RRB (Group D / NTPC)',
    shortName: 'Railway RRB',
    group: 'Railway',
    tagline: 'RRB Group D & NTPC photo & signature resizer.',
    photo: { widthPx: 320, heightPx: 240, minKB: 15, maxKB: 40, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 160, heightPx: 80, minKB: 10, maxKB: 30, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'Colour photo not used (RRB requires a recent colour passport photo).',
      'File size outside the 15–40 KB range for the photo.',
      'Signature not in running handwriting with black ink.',
    ],
    faqs: [
      { q: 'What is the Railway RRB photo size?', a: 'RRB applications typically require a 320 x 240 pixel colour JPG photo of 15–40 KB.' },
    ],
  },
  {
    slug: 'state-pcs-photo-size',
    name: 'State PCS (UP / Bihar / MP)',
    shortName: 'State PCS',
    group: 'State PCS',
    tagline: 'UPPSC / BPSC / MPPSC photo & signature resizer.',
    photo: { widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 140, heightPx: 60, minKB: 10, maxKB: 30, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'Each State PCS portal sets its own limits — confirm on the official notification.',
      'File size above the prescribed maximum.',
      'Scanned signature with shadows or a tinted background.',
    ],
    faqs: [
      { q: 'What photo size do State PCS exams need?', a: 'Most State PCS portals (UPPSC, BPSC, MPPSC) accept a 200 x 230 pixel JPG of 20–50 KB, but always check the official notification.' },
    ],
  },
  {
    slug: 'police-bharti-photo-size',
    name: 'Police Bharti (State-wise)',
    shortName: 'Police Bharti',
    group: 'Police',
    tagline: 'State Police constable recruitment photo & signature resizer.',
    photo: { widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 140, heightPx: 60, minKB: 10, maxKB: 20, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'Photo and signature limits vary by state board — verify the notification.',
      'File too large or saved in PNG when JPG is required.',
      'Face not centred or background not plain.',
    ],
    faqs: [
      { q: 'What is the Police Bharti photo size?', a: 'Most state police boards accept a 200 x 230 pixel JPG of 20–50 KB. Use Custom mode if your state specifies different limits.' },
    ],
  },
  {
    slug: 'passport-photo-size-india',
    name: 'Indian Passport Photo',
    shortName: 'Passport',
    group: 'Documents',
    tagline: 'Indian passport (online application) photo resizer.',
    photo: { widthPx: 413, heightPx: 531, minKB: 10, maxKB: 50, dpi: 300, format: 'jpeg' },
    rejectionReasons: [
      'Photo not on a plain white background.',
      'Dimensions not matching 35 x 45 mm (≈ 413 x 531 px at 300 DPI).',
      'Face not occupying the central 70–80% of the frame.',
    ],
    faqs: [
      { q: 'What is the passport photo size in India?', a: 'A passport photo is 35 x 45 mm, which is about 413 x 531 pixels at 300 DPI, on a plain white background.' },
      { q: 'What background colour for an Indian passport photo?', a: 'A plain white background is required. Use the white background option in the tool.' },
    ],
  },
  {
    slug: 'pan-card-photo-size',
    name: 'PAN Card Photo',
    shortName: 'PAN Card',
    group: 'Documents',
    tagline: 'PAN card (NSDL / UTIITSL) photo & signature resizer.',
    photo: { widthPx: 213, heightPx: 213, minKB: 5, maxKB: 30, dpi: 200, format: 'jpeg' },
    signature: { widthPx: 200, heightPx: 60, minKB: 5, maxKB: 20, dpi: 200, format: 'jpeg' },
    rejectionReasons: [
      'Photo not 3.5 x 2.5 cm or signature outside the box.',
      'File size above the portal limit.',
      'Signature touching the edges of the box.',
    ],
    faqs: [
      { q: 'What photo size is needed for a PAN card?', a: 'PAN card applications use a 3.5 x 2.5 cm photo (≈ 213 x 213 px), JPG, under 30 KB.' },
    ],
  },
  {
    slug: 'aadhar-card-photo-size',
    name: 'Aadhaar Card Photo',
    shortName: 'Aadhaar',
    group: 'Documents',
    tagline: 'Aadhaar enrolment / update photo resizer.',
    photo: { widthPx: 413, heightPx: 531, minKB: 10, maxKB: 100, dpi: 300, format: 'jpeg' },
    rejectionReasons: [
      'Blurred or low-resolution photo.',
      'Non-neutral facial expression or coloured background.',
      'File size above the accepted limit.',
    ],
    faqs: [
      { q: 'What is the Aadhaar photo size?', a: 'A passport-style colour photo of roughly 413 x 531 px on a plain background, under 100 KB.' },
    ],
  },
  {
    slug: 'visa-photo-size',
    name: 'Visa Application Photo',
    shortName: 'Visa',
    group: 'Documents',
    tagline: 'Generic 2x2 inch visa application photo resizer.',
    photo: { widthPx: 600, heightPx: 600, minKB: 10, maxKB: 240, dpi: 300, format: 'jpeg' },
    rejectionReasons: [
      'Photo not square (most visas require a 2 x 2 inch / 51 x 51 mm square photo).',
      'Background not plain white or off-white.',
      'Head size outside the 50–69% of frame height range.',
    ],
    faqs: [
      { q: 'What is the standard visa photo size?', a: 'Many visa applications (including the US) require a 2 x 2 inch square photo, which is 600 x 600 pixels at 300 DPI, on a white background.' },
    ],
  },
]

export const GROUPS: ExamSpec['group'][] = [
  'SSC',
  'UPSC',
  'Banking',
  'Railway',
  'State PCS',
  'Police',
  'Documents',
]

export function getSpec(slug: string): ExamSpec | undefined {
  return EXAM_SPECS.find((s) => s.slug === slug)
}

export function getSpecsByGroup(group: ExamSpec['group']): ExamSpec[] {
  return EXAM_SPECS.filter((s) => s.group === group)
}
