module.exports = {
	content: [
		'./index.html',
		'./src/**/*.{js,jsx,ts,tsx,css,astro}',
		// Include the compiled components package so dynamic classes in the dist are scanned
		'../../packages/components/dist/**/*.{js,jsx,ts,tsx}',
		// Also include component sources in case class names are present there
		'../../packages/components/src/**/*.{js,jsx,ts,tsx}'
		,
		// Include the generated class map
		'../../packages/core/classes.html'
	],
	// Safelist common component class patterns that are built dynamically
	safelist: [
		{ pattern: /^badge(-.*)?$/ },
		// Explicit common daisyUI badge variants (helps ensure colors/sizes aren't purged)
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
		'tooltip-right',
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
