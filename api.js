// The only setting you need to change: paste your Apps Script web app URL (it ends in /exec).
const API_URL = 'https://script.google.com/macros/s/AKfycbw_REYRWnMrUONQVjSSJtXzvH0S4KWXLSECEAE9VEYDDlPlEL6cJ4zYXzTcd01RAJNtGw/exec';

// Lets the pages make the same calls they use inside Apps Script, but over the internet.
(function () {
  function runner(onOk, onFail) {
    return new Proxy({}, {
      get(_, name) {
        if (name === 'withSuccessHandler') return fn => runner(fn, onFail);
        if (name === 'withFailureHandler') return fn => runner(onOk, fn);
        return (...args) => {
          const fail = message => { if (onFail) onFail({ message }); };
          if (API_URL.indexOf('https://script.google.com/') !== 0) {
            return fail('Open api.js and paste your web app URL on line 2.');
          }
          // A plain-text body keeps this a "simple" request, so the browser needs no CORS preflight.
          fetch(API_URL, { method: 'POST', body: JSON.stringify({ fn: name, args }) })
            .then(response => response.json())
            .then(
              data => { if (data.error) fail(data.error); else if (onOk) onOk(data.result); },
              () => fail('Could not reach the server. Check your internet and try again.'));
        };
      }
    });
  }
  window.google = { script: { get run() { return runner(); } } };
})();