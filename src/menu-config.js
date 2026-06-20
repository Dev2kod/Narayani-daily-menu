// Position of each scroll's writing area, expressed as % insets of the
// template image (l = left, r = right, t = top, b = bottom).
// If you swap the background image and the scrolls move, adjust these numbers.
export const BOXES = [
  { key: 'b', label: 'Breakfast', l: 14.34, r: 41.66, t: 32.82, b: 57.21 },
  { key: 'l', label: 'Lunch',     l: 14.25, r: 41.45, t: 54.07, b: 36.02 },
  { key: 'd', label: 'Dinner',    l: 14.15, r: 41.35, t: 75.36, b: 14.68 },
]

// Default menu text size, as a fraction of the poster width. Increase for
// bigger text, decrease for smaller. (Users can also fine-tune in the app.)
export const FONT_FRACTION = 0.028
