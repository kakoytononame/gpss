import { useTebEditorStore } from '../../store/useTebEditorStore';
import { SceneWorkspace } from './SceneWorkspace';
import './scene.css';

export function SceneDocument() {
  const url = useTebEditorStore((s) => s.apiBaseUrl);
  const project = useTebEditorStore((s) => s.project?.Id);
  const model = useTebEditorStore((s) => s.projectModelIndex);
  const prefix = ['gpss.scene.v1', url, project ?? 'local', model].join('/');
  return <SceneWorkspace key={prefix} prefix={prefix} />;
}
