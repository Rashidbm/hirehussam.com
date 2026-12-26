// Where the Hussam server answers. A local copy of the site talks to a local server.
window.HUSSAM_API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? ['http://localhost:8788'] : ['https://hussam-lookup.vercel.app'];
