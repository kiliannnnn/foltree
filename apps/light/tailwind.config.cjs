module.exports = {
	content: [
		'./src/**/*.{js,jsx,ts,tsx,astro,css}',
		'./index.html',
		// include components package
		'../../packages/components/dist/**/*.{js,jsx,ts,tsx}',
		'../../packages/components/src/**/*.{js,jsx,ts,tsx}'
		,
		// generated class map for dynamic component classes
		'../../packages/core/classes.html'
	],
	safelist: [
		{ pattern: /^badge(-.*)?$/ },
		'badge-primary',
		'badge-secondary',
		'badge-accent',
		'badge-info',
		'badge-success',
		'badge-warning',
		'badge-error',
		'badge-neutral',
		'badge-outline',
		'badge-soft',
		'badge-ghost',
		'badge-dash',
		'badge-xs',
		'badge-sm',
		'badge-md',
		'badge-lg',
		{ pattern: /^btn(-.*)?$/ },
		{ pattern: /^input(-.*)?$/ },
		{ pattern: /^select(-.*)?$/ },
		{ pattern: /^textarea(-.*)?$/ },
		{ pattern: /^avatar(-.*)?$/ },
		{ pattern: /^indicator(-.*)?$/ },
		{ pattern: /^tab(-.*)?$/ },
		{ pattern: /^mask(-.*)?$/ },
		{ pattern: /^file-input(-.*)?$/ },
		{ pattern: /^card(-.*)?$/ },
	],
	theme: { extend: {} },
	plugins: [ require('daisyui') ],
	daisyui: { themes: ['light','dark'] },
}
