# MediMind Design Guidelines

## Design Approach

**Selected System**: Material Design with Healthcare Adaptations
**Rationale**: Medical diagnostic tools require information density, clear hierarchy, and trustworthy presentation. Material Design provides excellent structure for complex data while maintaining professional credibility essential for healthcare applications.

**Core Principles**:
- Clinical clarity over visual flair
- Information density with breathing room
- Trust signals through professional polish
- Scannable layouts for quick decision-making

---

## Typography System

**Font Stack**: Inter (primary) via Google Fonts CDN
- **Headings**: font-bold
  - H1: text-3xl (page titles, "MediMind Diagnostic Engine")
  - H2: text-2xl (section headers, "Diagnostic Results")
  - H3: text-xl (subsection headers, disease names)
  - H4: text-lg (evidence article titles)
- **Body**: font-normal, text-base (clinical notes, descriptions)
- **Labels**: font-medium, text-sm (form labels, metadata)
- **Data/Metrics**: font-mono, text-sm (lab values, confidence scores)
- **Captions**: font-normal, text-xs (timestamps, sources)

**Hierarchy**: Bold weights distinguish critical information (diagnoses, confidence scores) from supporting details (evidence summaries).

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, and 8** consistently
- Component padding: p-4, p-6
- Section margins: mb-6, mb-8
- Form gaps: gap-4
- Card spacing: p-6
- Page margins: px-4 md:px-8

**Container Strategy**:
- Main content: max-w-7xl mx-auto (wide for data tables)
- Form sections: max-w-4xl mx-auto
- Evidence panels: full width within container

**Grid Layouts**:
- Diagnostic results: Single column list (stacked for readability)
- Evidence articles: grid grid-cols-1 gap-4 (mobile-first, scannable)
- Lab data: Two-column key-value pairs when space allows

---

## Component Library

### Navigation Header
- Fixed top bar with application title "MediMind"
- Height: h-16
- Shadow: shadow-md for elevation
- Contains: Logo/title (left), utility links (right, e.g., "About", "Help")

### Clinical Input Form
**Structure**: Vertical stack with clear sections
- **Clinical Notes Textarea**: 
  - Rows: 8
  - Placeholder: "Enter patient symptoms, history, physical exam findings..."
  - Border: border-2 with focus states
  
- **Labs Input**:
  - Textarea for JSON input
  - Rows: 6
  - Helper text: "Enter lab values as JSON: {\"WBC\": \"15.2\", \"Glucose\": \"180\"}"
  - Validation indicator space
  
- **Imaging Summary**:
  - Textarea, rows: 4
  - Placeholder: "Describe imaging findings (X-ray, CT, MRI results)"

- **Analyze Button**:
  - Size: px-8 py-3
  - Full width on mobile, inline on desktop
  - Position: mt-6

### Diagnostic Results Panel
**Card-based list layout**:
- Each diagnosis: Individual card with rounded-lg, shadow-sm, p-6
- **Confidence Meter**: 
  - Horizontal progress bar (h-2, rounded-full)
  - Percentage displayed (text-2xl, font-bold) adjacent
  
- **Diagnosis Name**: text-xl, font-bold, mb-2
- **Evidence Count Badge**: Small pill showing "5 Evidence Articles"

### Evidence Article Cards
**Nested within each diagnosis**:
- Border-left accent (border-l-4) for visual separation
- **Article Header**:
  - Title: text-lg, font-semibold, linked (underline on hover)
  - Source badge: "PubMed" with icon
  
- **Summary Section**:
  - Extractive summary: text-sm, leading-relaxed
  - Confidence indicator: "Relevance: 87%"
  
- **Expandable Abstract**:
  - "View full abstract" toggle button (text-sm)
  - Collapsible section with original snippet
  - Subtle inset styling when expanded (bg-gray-50, p-4, rounded)

### Loading States
- Skeleton screens for diagnostic results (animated pulse)
- Spinner with "Analyzing clinical data..." message
- Progress indication for multi-step processing

### Empty States
- Centered icon + message for no results
- Helpful prompt: "Adjust clinical inputs or try different symptoms"

### Error States
- Alert boxes with border-l-4 accent
- Clear error messages with actionable steps
- "Retry Analysis" button

---

## Form Design Patterns

**Input Styling**: Consistent across all fields
- Border: border-2
- Padding: px-4 py-2
- Rounded: rounded-md
- Focus: Prominent focus ring (ring-2)

**Label Placement**: Top-aligned, mb-2 spacing
**Required Fields**: Asterisk indicator, explained in form header
**Validation**: Inline messages below inputs (text-sm)

---

## Data Visualization

**Confidence Scores**: 
- Large numeric display (text-3xl) with percentage
- Visual progress bar for quick scanning
- Color-neutral (avoid red/green for accessibility)

**Lab Values Display**:
- Table format with alternating row treatments
- Key: font-medium, Value: font-mono
- Abnormal ranges: Bold emphasis (avoid color alone)

---

## Responsive Behavior

**Breakpoints**:
- Mobile (base): Single column, stacked inputs
- Tablet (md:): Two-column form layout where logical
- Desktop (lg:): Sidebar potential for persistent navigation

**Touch Targets**: Minimum 44px height for all interactive elements

---

## Accessibility

- Semantic HTML (form, main, article, section)
- ARIA labels for all form inputs
- Keyboard navigation: Full tab order, Enter to submit
- Screen reader announcements for diagnostic results
- High contrast ratios for all text (WCAG AA minimum)
- Focus indicators: Always visible, never disabled

---

## Animation Strategy

**Minimal, purposeful motion**:
- Results reveal: Staggered fade-in (duration-200) for diagnostic cards
- Expand/collapse: Smooth height transition (transition-all duration-300)
- Loading states: Subtle pulse animation
- NO: Decorative animations, parallax, or scroll effects

---

## Professional Medical UI Enhancements

- **Trust Signals**: "Evidence-based" badge, data source attribution
- **Disclaimers**: Prominent medical disclaimer ("Not a substitute for professional diagnosis")
- **Metadata Display**: Timestamps, article publication dates, citation counts
- **Print-friendly**: Clean layout for clinical documentation

---

## Images

**Hero Section**: No hero image - medical tools prioritize immediate utility over visual impact. Lead with the form interface directly.

**Icons**: Font Awesome (medical icon set)
- Stethoscope icon for diagnoses
- Document icon for evidence articles
- Warning icon for disclaimers
- External link icon for PubMed URLs