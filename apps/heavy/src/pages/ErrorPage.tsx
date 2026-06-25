import { useParams } from '@solidjs/router';
import { currentLocale } from '../i18n';

const messages = {
  en: { 401: 'Please sign in to continue.', 403: 'You do not have access to this page.', 404: 'Page not found.', 500: 'The application could not display this page.', 503: 'The service is temporarily unavailable.', maintenance: 'Maintenance is in progress.' },
  fr: { 401: 'Connectez-vous pour continuer.', 403: 'Vous ne pouvez pas accéder à cette page.', 404: 'Page introuvable.', 500: 'L’application ne peut pas afficher cette page.', 503: 'Le service est temporairement indisponible.', maintenance: 'Une maintenance est en cours.' },
  es: { 401: 'Inicia sesión para continuar.', 403: 'No tienes acceso a esta página.', 404: 'Página no encontrada.', 500: 'La aplicación no pudo mostrar esta página.', 503: 'El servicio no está disponible temporalmente.', maintenance: 'Hay un mantenimiento en curso.' },
  ja: { 401: '続行するにはサインインしてください。', 403: 'このページにアクセスできません。', 404: 'ページが見つかりません。', 500: 'このページを表示できませんでした。', 503: 'サービスは一時的に利用できません。', maintenance: 'メンテナンス中です。' },
} as const;

export default function ErrorPage(props: any) {
  const params = useParams();
  const status = () => props.status ?? params.status ?? '500';
  const message = () => messages[currentLocale()][status() as keyof typeof messages.en] ?? messages[currentLocale()][500];
  return <div class="flex min-h-[70vh] items-center justify-center px-4 text-center">
    <div><p class="text-7xl font-black text-[var(--accent)]">{status() === 'maintenance' ? '503' : status()}</p>
      <h1 class="mt-4 text-2xl font-bold">{message()}</h1>
      <a
        href="/"
        class="mt-6 inline-flex h-[var(--control-height-md)] items-center justify-center rounded-md border border-transparent bg-[var(--accent)] px-3.5 text-base font-medium leading-none text-[var(--accent-fg)] shadow-[var(--shadow-xs)] transition-colors hover:bg-[var(--accent-hover)] focus-visible:shadow-[var(--ring-focus)]"
      >
        Home
      </a>
    </div>
  </div>;
}
