import { useEffect, useState } from 'react';
import { CheckInPage } from './features/checkin';
import { JournalPage } from './features/journal';
import { JourneyPage } from './features/journey';
import { MessagePage } from './features/message';
import { PatternsPage } from './features/patterns';
import { SettingsPage } from './features/settings';
import { TodayPage } from './features/today';
import { WeekPage } from './features/week';
import { MonitoringPage } from './features/monitoring';
import { ROUTES, currentRoute, navigate, type Route } from './lib/router';

const NAV_ROUTES = ROUTES.filter((route) => route.path !== '/ajustes');

function pageFor(route: Route) {
  switch (route) {
    case '/hoje':
      return <TodayPage />;
    case '/registro':
      return <CheckInPage />;
    case '/mensagem':
      return <MessagePage />;
    case '/jornada':
      return <JourneyPage />;
    case '/diario':
      return <JournalPage />;
    case '/padroes':
      return <PatternsPage />;
    case '/ajustes':
      return <SettingsPage />;
    case '/semana':
      return <WeekPage />;
    case '/monitoramento':
      return <MonitoringPage />;
  }
}

export function App() {
  const [route, setRoute] = useState<Route>(() => currentRoute());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(currentRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) window.location.hash = '/hoje';
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <div className="print-page mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <div className="no-print flex items-center justify-between py-4">
        <button
          type="button"
          onClick={() => navigate('/hoje')}
          className="flex items-baseline gap-2"
        >
          <span className="font-serif text-lg tracking-tight text-ink-900">Amparo</span>
          <span className="text-[10px] tracking-[0.18em] text-ink-300 uppercase">diário</span>
          <span className="sr-only">— ir para o início</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/ajustes')}
          className={`min-h-11 rounded-full px-3 text-xs ${
            route === '/ajustes' ? 'bg-sand-200 text-ink-700' : 'text-ink-300 hover:bg-sand-100'
          }`}
        >
          Ajustes
        </button>
      </div>

      <main className="flex-1">{pageFor(route)}</main>

      <nav
        aria-label="Navegação principal"
        className="no-print fixed inset-x-0 bottom-0 z-10 border-t border-sand-200 bg-sand-50/95 backdrop-blur"
      >
        <div className="mx-auto flex w-full max-w-lg items-stretch">
          {NAV_ROUTES.map((item) => {
            const active = item.path === route;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-[10px] whitespace-nowrap transition sm:text-[11px] ${
                  active ? 'text-sage-600' : 'text-ink-300'
                }`}
              >
                <span
                  className={`h-1 w-1 rounded-full transition ${active ? 'bg-sage-500' : 'bg-transparent'}`}
                />
                {item.short}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
