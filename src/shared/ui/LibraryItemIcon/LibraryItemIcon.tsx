import { getGpssBlockIconShape } from '../../lib/gpssBlockShapes';
import type { LibraryDropPayload } from '../../lib/libraryDrag';
import { tebIconPath } from '../../lib/tebIconPaths';
import { GpssBlockIcon } from '../GpssBlockIcon/GpssBlockIcon';

type IconItem = Pick<LibraryDropPayload, 'icon' | 'iconShape' | 'imageUrl'> & { label?: string };

export function LibraryItemIcon({ item, className }: { item: IconItem; className?: string }) {
  if (item.imageUrl) {
    return <img className={className} src={item.imageUrl} alt="" draggable={false} />;
  }
  const symbol = item.iconShape && item.iconShape !== 'rect' ? item.iconShape : (item.label ?? '');
  const path = tebIconPath(symbol);
  if (path) {
    return (
      <svg
        className={className}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
    );
  }
  if (getGpssBlockIconShape(symbol) !== 'rect') {
    return <GpssBlockIcon operation={symbol} className={className} />;
  }
  if (item.icon) {
    return <img className={className} src={item.icon} alt="" draggable={false} />;
  }
  return <GpssBlockIcon operation="rect" className={className} />;
}
