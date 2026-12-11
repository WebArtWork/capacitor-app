// Sets dark mode before the first paint. A file, not an inline script, so a strict Content Security Policy allows it.
try {
	const saved = localStorage.getItem('mode');
	const dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
	if (dark) document.documentElement.dataset.mode = 'dark';
} catch {
	// Blocked storage: keep light mode.
}
