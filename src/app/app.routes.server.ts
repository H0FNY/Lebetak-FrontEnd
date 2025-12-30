import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'specialist/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'specialist/project/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'companies/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'companies/project/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'chats/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'ads/:id',
    renderMode: RenderMode.Server
  },
  {
    path: '**',
    renderMode: RenderMode.Server
  }
];
