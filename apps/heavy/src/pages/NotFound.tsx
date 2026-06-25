import { Component } from "solid-js";
import { t } from "../i18n";

const NotFound: Component = () => {
  return (
    <div class="px-4 py-6">
      <h1 class="mb-4 text-2xl font-bold">{t('notfound.title')}</h1>
      <p class="text-[var(--text-muted)]">{t('notfound.message')}</p>
    </div>
  );
};

export default NotFound;
