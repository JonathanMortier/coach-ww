import {
  ChartLine,
  ChevronLeft,
  ChevronRight,
  createElement,
  Download,
  House,
  Minus,
  Plus,
  Settings,
  Trash2,
  Upload,
  Volume2,
  type IconNode,
} from 'lucide';

export const icons = {
  today: House,
  history: ChartLine,
  settings: Settings,
  prev: ChevronLeft,
  next: ChevronRight,
  minus: Minus,
  plus: Plus,
  speak: Volume2,
  download: Download,
  upload: Upload,
  trash: Trash2,
} satisfies Record<string, IconNode>;

export function icon(name: keyof typeof icons, size = 20): SVGElement {
  const el = createElement(icons[name]);
  el.setAttribute('width', String(size));
  el.setAttribute('height', String(size));
  el.setAttribute('aria-hidden', 'true');
  return el;
}
