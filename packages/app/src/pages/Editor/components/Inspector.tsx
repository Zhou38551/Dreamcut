// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { EditorProject, Selection } from '../types';
import { formatDuration } from '../../../utils/format';

/** 右侧属性面板：骨架阶段只读展示，写入逻辑接剪辑引擎时再补 */
export function Inspector({
  project,
  selection,
}: {
  project: EditorProject;
  selection: Selection;
}) {
  const clip =
    selection?.kind === 'clip'
      ? project.tracks
          .flatMap((t) => t.clips)
          .find((c) => c.id === selection.clipId) ?? null
      : null;

  const media = clip?.mediaId
    ? project.media.find((m) => m.id === clip.mediaId) ?? null
    : null;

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
            <dt>类型</dt>
            <dd>{media ? media.kind : '占位片段'}</dd>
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
            <dt>轨道</dt>
            <dd>{project.tracks.length} 条</dd>
          </>
        )}
      </dl>

      <p className="ed-inspector__note">
        骨架阶段属性为只读。片段裁剪、变速与转场将在剪辑引擎接入后开放。
      </p>
    </aside>
  );
}