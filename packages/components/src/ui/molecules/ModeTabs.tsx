import { Component } from "solid-js";

export type ModeTabsProps = {
  mode: 'tauri' | 'api';
  onChange?: (m: 'tauri' | 'api') => void;
  tauriAvailable?: boolean;
  class?: string;
};

export const ModeTabs: Component<ModeTabsProps> = (props) => {
  return (
    <div class={(props.class ?? "") + " flex justify-center mb-6"}>
      <div role="tablist" class="tabs tabs-boxed">
        <a
          role="tab"
          class={`tab ${props.mode === 'tauri' ? 'tab-active' : ''} ${props.tauriAvailable === false ? 'opacity-50' : ''}`}
          onClick={() => props.onChange && props.onChange('tauri')}
        >
          Tauri API
        </a>
        <a
          role="tab"
          class={`tab ${props.mode === 'api' ? 'tab-active' : ''}`}
          onClick={() => props.onChange && props.onChange('api')}
        >
          HTTP API
        </a>
      </div>
    </div>
  );
};

export default ModeTabs;
