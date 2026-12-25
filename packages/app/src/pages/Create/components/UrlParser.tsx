// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useState } from 'react';
import type { ParseProgress } from '../../../../electron/ipc/types';
import { LinkIcon } from './icons';

const HOSTS = ['抖音', 'B 站', '快手', '小红书'];

export function UrlParser({
  busy,
  progress,
  onParse,
}: {
  busy: boolean;
  progress: ParseProgress | null;
  /** 返回错误文案，null 表示成功 */
  onParse: (url: string) => Promise<string | null>;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const submit = useCallback(async () => {
    const url = value.trim();
    if (!url) {
      setError('请先粘贴链接');
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      setError('链接需要以 http:// 或 https:// 开头');
      return;
    }
    setError('');
    const err = await onParse(url);
    if (err) {
      setError(err);
    } else {
      setValue('');
    }
  }, [onParse, value]);

  const indeterminate = !progress || progress.percent < 0;

  return (
    <div className="url-parser">
      <div className="url-parser__input">
        <span className="url-parser__icon">
          <LinkIcon size={14} />
        </span>
        <input
          type="text"
          value={value}
          spellCheck={false}
          placeholder={`粘贴${HOSTS.join(' / ')}作品链接`}
          disabled={busy}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !busy) void submit();
          }}
        />
        <button
          type="button"
          className="url-parser__btn"
          disabled={busy}
          onClick={() => void submit()}
        >
          {busy ? '提取中…' : '提取音频'}
        </button>
      </div>

      {busy && (
        <div
          className="url-parser__progress"
          data-indeterminate={indeterminate ? 'true' : 'false'}
        >
          <div className="url-parser__bar">
            <i
              style={{
                width: indeterminate
                  ? '100%'
                  : `${Math.min(100, Math.max(0, progress.percent))}%`,
              }}
            />
          </div>
          <span className="url-parser__stage">
            {progress?.stage ?? '正在准备…'}
            {!indeterminate && ` ${progress.percent}%`}
          </span>
        </div>
      )}

      {error && <p className="url-parser__error">{error}</p>}

      <p className="url-parser__note">
        仅提取你有权使用的内容。请遵守目标平台服务条款与著作权法规，
        由此产生的责任由使用者承担；DreamCut 不存储、不分发第三方内容。
        解析能力可在设置中关闭或替换为自有解析器。
      </p>
    </div>
  );
}