import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
/** Hugeicons only, 2px strokes. */
export const Icon = ({ icon, size = 20, className }: { icon: IconSvgElement; size?: number | string; className?: string }) =>
  <HugeiconsIcon icon={icon} size={size} strokeWidth={2} color="currentColor" {...(className ? { className } : {})} aria-hidden="true" />
