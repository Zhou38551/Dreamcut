// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useState } from 'react';
import { Button, useToast } from '@dreamcut/ui';
import type { UpdateCheckResult } from '../../../../electron/ipc/types';
import { ExternalIcon, BugIcon, HeartIcon, RefreshIcon } from '../components/icons';
import { Modal, Section, SettingRow } from '../components/controls';

const REPO_URL = 'https://github.com/Zhou38551/Dreamcut';
const ISSUES_URL = `${REPO_URL}/issues/new/choose`;
const CONTRIBUTING_URL = `${REPO_URL}/blob/main/CONTRIBUTING.md`;

type CheckState = 'idle' | 'checking' | 'done' | 'error';

export function AboutSection() {
  const toast = useToast();
  const [version, setVersion] = useState('—');
  const [state, setState] = useState<CheckState>('idle');
  const [result, setResult] = useState<UpdateCheckResult | null>(null);
  const [error, setError] = useState('');
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    let disposed = false;
    window.api.app
      .getVersion()
      .then((v) => {
        if (!disposed) setVersion(v);
      })
      .catch(() => undefined);
    return () => {
      disposed = true;
    };
  }, []);

  const openExternal = useCallback(
    async (url: string) => {
      try {
        await window.api.app.openExternal(url);
      } catch {
        toast.show('无法打开浏览器', { kind: 'error' });
      }
    },
    [toast],
  );

  const checkUpdate = useCallback(async () => {
    setState('checking');
    setError('');
    try {
      const r = await window.api.app.checkUpdate();
      setResult(r);
      setState('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : '检查更新失败');
      setState('error');
    }
  }, []);

  return (
    <>
      <Section title="演示版本" desc="当前安装的版本与应用信息">
        <SettingRow label="DreamCut" desc={`版本 ${version} · GPL-3.0`}>
          <Button size="sm" variant="secondary" onClick={() => setAboutOpen(true)}>
            关于
          </Button>
        </SettingRow>
      </Section>

      <Section title="更新与帮助" desc="从 GitHub 获取新版本、反馈问题或参与贡献">
        <SettingRow
          label="检查更新"
          desc="读取 GitHub Releases 的最新正式版本"
          stack
        >
          <div className="entry-actions">
            <Button
              size="sm"
              variant="primary"
              disabled={state === 'checking'}
              onClick={() => void checkUpdate()}
            >
              <span className="entry-btn">
                <RefreshIcon />
                {state === 'checking' ? '检查中…' : '检查更新'}
              </span>
            </Button>
          </div>

          {state === 'done' && result && (
            <div className="update-panel">
              <div className="update-panel__head">
                <span className="update-panel__ver">
                  {result.hasUpdate
                    ? `发现新版本 ${result.latest}`
                    : '已是最新版本'}
                </span>
                <span className="update-panel__cur">当前 {result.current}</span>
              </div>
              {result.hasUpdate && result.notes && (
                <p className="update-panel__notes">{result.notes}</p>
              )}
              <div className="update-panel__actions">
                {result.hasUpdate ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void openExternal(result.url)}
                  >
                    <span className="entry-btn">
                      打开发布页
                      <ExternalIcon />
                    </span>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void openExternal(`${REPO_URL}/releases`)}
                  >
                    <span className="entry-btn">
                      查看全部版本
                      <ExternalIcon />
                    </span>
                  </Button>
                )}
              </div>
            </div>
          )}

          {state === 'error' && (
            <p className="update-panel__err">{error}</p>
          )}
        </SettingRow>

        <SettingRow label="反馈问题" desc="附带复现步骤与日志会更快定位">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void openExternal(ISSUES_URL)}
          >
            <span className="entry-btn">
              <BugIcon />
              提交 Issue
              <ExternalIcon />
            </span>
          </Button>
        </SettingRow>

        <SettingRow label="贡献代码" desc="提交前请先阅读贡献指南">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void openExternal(CONTRIBUTING_URL)}
          >
            <span className="entry-btn">
              <HeartIcon />
              贡献指南
              <ExternalIcon />
            </span>
          </Button>
        </SettingRow>
      </Section>

      <Modal
        open={aboutOpen}
        title="关于 DreamCut"
        onClose={() => setAboutOpen(false)}
        footer={
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setAboutOpen(false)}
          >
            关闭
          </Button>
        }
      >
        <dl className="about-list">
          <dt>版本</dt>
          <dd>{version}</dd>
          <dt>技术栈</dt>
          <dd>Electron + React + TypeScript</dd>
          <dt>开源协议</dt>
          <dd>GPL-3.0</dd>
          <dt>仓库</dt>
          <dd>
            <button
              type="button"
              className="about-link"
              onClick={() => void openExternal(REPO_URL)}
            >
              {REPO_URL}
            </button>
          </dd>
        </dl>
        <p className="license-note">
          DreamCut 是自由软件：你可以依据自由软件基金会发布的 GNU
          通用公共许可证（第 3 版或你选择的更高版本）条款重新分发和/或修改它。
          本程序不提供任何担保，也不对适销性或特定用途适用性作暗示担保。
        </p>
      </Modal>
    </>
  );
}