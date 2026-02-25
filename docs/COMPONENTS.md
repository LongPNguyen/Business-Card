# CMS Components Reference

## EditableText

Renders editable text content that can be modified in edit mode.

### Props
| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| contentKey | string | Yes | - | Unique key for storing in database |
| defaultValue | string | Yes | - | Fallback value when no content saved |
| as | 'span' \| 'h1' \| 'h2' \| 'h3' \| 'h4' \| 'p' \| 'div' | No | 'span' | HTML element to render |
| className | string | No | '' | CSS classes |
| multiline | boolean | No | false | Allow multiline text entry |

### Example
```tsx
<EditableText
  contentKey="about_title"
  defaultValue="About Us"
  as="h2"
  className="text-3xl font-bold"
/>
```

---

## EditableImage

Renders an editable image with upload functionality in edit mode.

### Props
| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| contentKey | string | Yes | - | Unique key for storing in database |
| defaultSrc | string | Yes | - | Fallback image URL |
| alt | string | Yes | - | Alt text for accessibility |
| className | string | No | '' | CSS classes for the img element |
| containerClassName | string | No | '' | CSS classes for the wrapper div |
| width | number | No | - | Image width |
| height | number | No | - | Image height |
| showPlaceholder | boolean | No | true | Show placeholder when no image |

### Example
```tsx
<EditableImage
  contentKey="team_photo"
  defaultSrc="/images/team-placeholder.jpg"
  alt="Our team"
  className="w-full h-96 object-cover rounded-lg"
/>
```

---

## EditableLink

Renders an editable link/button with customizable text and URL.

### Props
| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| contentKey | string | Yes | - | Base key (creates .text and .href) |
| href | string | Yes | - | Default link URL |
| defaultText | string | Yes | - | Default link text |
| className | string | No | '' | CSS classes |
| external | boolean | No | false | Open in new tab |
| icon | ReactNode | No | - | Icon to display with link |

### Example
```tsx
<EditableLink
  contentKey="header_cta"
  href="/contact"
  defaultText="Contact Us"
  className="px-4 py-2 bg-brand-primary text-white rounded"
  icon={<ArrowRight size={16} />}
/>
```
