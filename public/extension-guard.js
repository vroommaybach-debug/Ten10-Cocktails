(function () {
  if (typeof window === 'undefined') return;

  function textOf(val) {
    if (!val) return '';
    if (typeof val === 'string') return val;
    var parts = [];
    if (typeof val.message === 'string') parts.push(val.message);
    if (typeof val.stack === 'string') parts.push(val.stack);
    try {
      parts.push(String(val));
    } catch (_) {
      // ignore
    }
    return parts.join('\n');
  }

  function isExtensionMetaMaskNoise(msg, srcOrStack) {
    var combinedMsg = textOf(msg);
    var combinedSrc = textOf(srcOrStack) + '\n' + combinedMsg;
    return (
      combinedSrc.indexOf('chrome-extension://') !== -1 &&
      (combinedMsg.indexOf('MetaMask') !== -1 ||
        combinedSrc.indexOf('MetaMask') !== -1)
    );
  }

  window.addEventListener(
    'unhandledrejection',
    function (event) {
      if (
        event &&
        isExtensionMetaMaskNoise(
          event.reason,
          event.reason && event.reason.stack
        )
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );

  window.addEventListener(
    'error',
    function (event) {
      if (
        event &&
        isExtensionMetaMaskNoise(
          event.message || event.error,
          (event.filename || '') + '\n' + textOf(event.error && event.error.stack)
        )
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );

  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    var originalConsoleError = console.error;
    console.error = function () {
      var joined = '';
      for (var i = 0; i < arguments.length; i += 1) {
        joined += '\n' + textOf(arguments[i]);
      }
      if (
        joined.indexOf('chrome-extension://') !== -1 &&
        joined.indexOf('MetaMask') !== -1
      ) {
        return;
      }
      return originalConsoleError.apply(console, arguments);
    };
  }
})();
