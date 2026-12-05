export type Route =
  | '/hoje'
  | '/registro'
  | '/mensagem'
  | '/jornada'
  | '/diario'
  | '/padroes'
  | '/ajustes'
  | '/semana'
  | '/monitoramento';

/** Rotas de navegação (a barra inferior). */
export const ROUTES: { path: Route; label: string; short: string }[] = [
  { path: '/hoje', label: 'Hoje', short: 'Hoje' },
  { path: '/registro', label: 'Registro', short: 'Registrar' },
  { path: '/mensagem', label: 'Mensagem do dia', short: 'Mensagem' },
  { path: '/jornada', label: 'Jornada', short: 'Jornada' },
  { path: '/diario', label: 'Diário', short: 'Diário' },
  { path: '/padroes', label: 'Padrões', short: 'Padrões' },
  { path: '/monitoramento', label: 'Acompanhar', short: 'Acompanhar' },
  { path: '/ajustes', label: 'Ajustes', short: 'Ajustes' },
];

/** Telas que existem mas não ocupam espaço na barra inferior. */
const EXTRA_ROUTES: Route[] = ['/semana'];

const VALID_ROUTES: Route[] = [...ROUTES.map((route) => route.path), ...EXTRA_ROUTES];

export function currentRoute(): Route {
  const hash = window.location.hash.replace(/^#/, '');
  return VALID_ROUTES.find((route) => route === hash) ?? '/hoje';
}

export function navigate(path: Route): void {
  window.location.hash = path;
}
