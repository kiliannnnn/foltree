import { Component } from "solid-js";
import { t } from "../i18n";

const NotFound: Component = () => {
  return (
    <div class="px-4 py-6">
      <h1 class="text-2xl font-bold mb-4">{t('notfound.title')}</h1>
      <p class="text-base-content/60">{t('notfound.message')}</p>
    </div>
  );
};

export default NotFound;
