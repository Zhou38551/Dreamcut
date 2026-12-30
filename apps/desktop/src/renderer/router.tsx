import { useEffect } from 'react';
import { createHashRouter, RouterProvider, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ThemeProvider, useTheme } from '@dreamcut/ui';
import Home from './pages/Home';
import Drafts from './pages/Drafts';
import Settings from './pages/Settings';
import EditorLayout from './editor/layout/EditorLayout';

/** 路由切换强制切主题：/editor/* 一律 editor，其余一律 metro */
function ThemeRouteSync() {
  const location = useLocation();
  const { setTheme } = useTheme();

  useEffect(() => {
    if (location.pathname.startsWith('/editor')) {
      setTheme('editor');
    } else {
      setTheme('metro');
    }
  }, [location.pathname, setTheme]);

  return null;
}

function Root() {
  const navigate = useNavigate();

  return (
    <>
      <ThemeRouteSync />
      <Outlet
        context={{
          navigate,
        }}
      />
    </>
  );
}

export const router = createHashRouter([
  {
    path: '/',
    element: <Root />,
    children: [
      {
        index: true,
        element: (
          <Home
            draftCount={0}
            onCreateDraft={(kind) => {
              window.location.hash = `#/editor/new?kind=${kind}`;
            }}
            onOpenDrafts={() => {
              window.location.hash = '#/drafts';
            }}
            onOpenSettings={() => {
              window.location.hash = '#/settings';
            }}
          />
        ),
      },
      { path: 'drafts', element: <Drafts /> },
      { path: 'settings', element: <Settings /> },
      { path: 'editor/*', element: <EditorLayout /> },
    ],
  },
]);

export function AppRouter() {
  return (
    <ThemeProvider initial="metro">
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}