// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { Button } from '@dreamcut/ui';
import type { EditorProject, Selection } from '../types';
import { formatDuration } from '../../../utils/format';
import { removeClip } from '../utils/clip';

export function Inspector({
  project,
  selection,
  onTracksChange,
}: {
  project: EditorProject;
  selection: Selection;
  onTracksChange: (tracks: EditorProject['tracks']) => void;
}) {
  const track =
    selection?.kind === 'clip'
      ? project.tracks.find((t) =>
          t.clips.some((c) => c.id === selection.clipId),
        ) ?? null
      : null;

  const clip = track
    ? track.clips.find((c) => c.id === (selection as { clipId: string }).clipId) ??
      null
    : null;

  const media = clip?.mediaId
    ? project.media.find((m) => m.id === clip.mediaId) ?? null
    : null;

  const handleRemove = () => {
    if (!track || !clip) return;
    onTracksChange(
      project.tracks.map((t) =>
        t.id === track.id ? removeClip(t, clip.id) : t,
      ),
    );
  };

  return (
    <aside className="ed-inspector">
      <div className="ed-inspector__head">
        <span className="ed-inspector__title">
          {clip ? '片段属性' : '草稿信息'}
        </span>
      </div>

      <dl className="ed-inspector__list">
        {clip ? (
          <>
            <dt>名称</dt>
            <dd title={clip.name}>{clip.name}</dd>
            <dt>起始</dt>
            <dd>{formatDuration(clip.start)}</dd>
            <dt>时长</dt>
            <dd>{formatDuration(clip.duration)}</dd>
            <dt>入点</dt>
            <dd>{formatDuration(clip.inPoint)}</dd>
            <dt>类型</dt>
            <dd>{media ? media.kind : '未知'}</dd>
            {media?.sourceUrl && (
              <>
                <dt>来源</dt>
                <dd className="ed-inspector__url">{media.sourceUrl}</dd>
              </>
            )}
          </>
        ) : (
          <>
            <dt>名称</dt>
            <dd title={project.name}>{project.name}</dd>
            <dt>类型</dt>
            <dd>{project.type === 'video' ? '视频草稿' : '图片草稿'}</dd>
            <dt>总时长</dt>
            <dd>{formatDuration(project.duration)}</dd>
            <dt>素材</dt>
            <dd>{project.media.length} 个</dd>
            <dt>片段</dt>
            <dd>
              {project.tracks.reduce((n, t) => n + t.clips.length, 0)} 个
            </dd>
          </>
        )}
      </dl>

      {clip && (
        <div className="ed-inspector__actions">
          <Button size="sm" variant="secondary" block onClick={handleRemove}>
            删除片段
          </Button>
        </div>
      )}

      <p className="ed-inspector__note">
        裁剪与移动已支持；变速、转场与关键帧将在剪辑引擎完整版接入。
      </p>
    </aside>
  );
}