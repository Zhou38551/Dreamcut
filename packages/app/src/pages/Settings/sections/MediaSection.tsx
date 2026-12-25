// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useState } from 'react';
import { Button, useToast } from '@dreamcut/ui';
import type { AppPaths } from '../../../../electron/ipc/types';
import { PathField, Section, SettingRow, Toggle } from '../components/controls';
import type { SectionProps } from '../types';

function formatSize(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function MediaSection({ settings, update }: SectionProps) {
  const toast = useToast();
  const [paths, setPaths] = useState<AppPaths | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    let disposed = false;
    window.api.app
      .getPaths()
      .then((p) => {
        if (!disposed) setPaths(p);
      })
      .catch(() => undefined);
    return () => {
      disposed = true;
    };
  }, []);

  const openPath = useCallback(
    async (target: 'drafts' | 'downloads') => {
      try {
        const err = await window.api.app.openPath(target);
        if (err) toast.show(err, { kind: 'error' });
      } catch {
        toast.show('无法打开目录', { kind: 'error' });
      }
    },
    [toast],
  );

  const clearCache = useCallback(async () => {
    setClearing(true);
    try {
      const freed = await window.api.app.clearCache();
      toast.show(
        freed > 0 ? `已清理 ${formatSize(freed)}` : '没有可清理的缓存',
        { kind: 'success', duration: 1600 },
      );
    } catch {
      toast.show('缓存清理失败', { kind: 'error' });
    } finally {
      setClearing(false);
    }
  }, [toast]);

  return (
    <>
      <Section title="目录" desc="草稿与下载素材的存放位置">
        <SettingRow label="草稿目录" desc="project.json、media 与封面所在位置" stack>
          <PathField
            value={paths?.drafts ?? null}
            onOpen={() => void openPath('drafts')}
          />
        </SettingRow>
        <SettingRow label="下载目录" desc="从链接解析出的音频会保存到这里" stack>
          <PathField
            value={paths?.downloads ?? null}
            onOpen={() => void openPath('downloads')}
          />
        </SettingRow>
      </Section>

      <Section title="链接解析" desc="粘贴第三方平台链接自动提取音频">
        <SettingRow
          label="启用链接解析"
          desc="关闭后仅支持本地文件导入"
        >
          <Toggle
            label="启用链接解析"
            checked={settings.parserEnabled}
            onChange={(v) => void update({ parserEnabled: v })}
          />
        </SettingRow>
        <SettingRow label="使用须知" stack>
          <p className="license-note">
            解析功能仅用于提取你有权使用的内容。请遵守各平台服务条款与著作权法规，
            由此产生的法律责任由使用者自行承担。DreamCut
            不存储、不分发任何第三方内容。
          </p>
        </SettingRow>
      </Section>

      <Section title="缓存" desc="清理缩略图与临时转码文件，不影响草稿工程">
        <SettingRow label="清理缓存" desc="删除可再生成的临时文件">
          <Button
            size="sm"
            variant="secondary"
            disabled={clearing}
            onClick={() => void clearCache()}
          >
            {clearing ? '清理中…' : '立即清理'}
          </Button>
        </SettingRow>
      </Section>
    </>
  );
}