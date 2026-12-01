import { getGpssBlockIconShape } from '../../../shared/lib/gpssBlockShapes';
import type { LibraryDropPayload } from '../../../shared/lib/libraryDrag';
import type { SchemeNode } from '../../../shared/types/teb';

export function createLibrarySchemeNode(payload: LibraryDropPayload, position: { x: number; y: number }): SchemeNode {
  const isEntity = payload.kind === 'entity';
  const iconShape = payload.iconShape ?? (payload.id.startsWith('standard-block-') ? getGpssBlockIconShape(payload.label) : undefined);
  const slug = payload.label
    .toLowerCase()
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-|-$/g, '');

  return {
    id: `library-${slug}-${Date.now()}`,
    label: payload.label,
    iconShape: isEntity || iconShape === 'rect' ? undefined : iconShape,
    libraryItemId: payload.id,
    imageUrl: payload.imageUrl,
    nameInModel: payload.label.replace(/[^A-Za-zА-Яа-яЁё0-9_]+/g, '_').replace(/^_|_$/g, ''),
    kind: isEntity ? 'data' : 'teb',
    ...position,
    width: isEntity ? 150 : payload.label.length > 18 ? 190 : 160,
    height: isEntity ? 58 : 76,
    className: isEntity ? 'GpssEntityTebClass' : 'SimpleTebClass',
    backgroundColor: isEntity ? '#dddddd' : '#80c7ee',
    borderColor: isEntity ? '#b4b4b4' : '#3f9fcd',
    textColor: '#1d2d3a',
    fontFamily: 'Arial',
    fontSize: 12,
  };
}
