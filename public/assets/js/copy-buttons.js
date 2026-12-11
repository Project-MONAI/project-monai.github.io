/**
 * Copy-to-clipboard buttons for code blocks.
 *
 * Opt in per block or per container:
 *   <pre data-copy-id="core_bibtex">...</pre>      one block, explicit id
 *   <div data-copy-blocks="cite">... <pre> ...</div>  every <pre> inside; ids are
 *       "<prefix>_<slug of the nearest preceding heading>", e.g. cite_maisi
 *
 * Each button carries data-track="copy_code" data-track-snippet-id="<id>", so
 * track.js reports copies to GA4 without extra wiring. Buttons are injected by
 * script, so pages without JS show plain code blocks and no dead buttons.
 */
(function () {
  var COPY_ICON =
    '<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>';
  var CHECK_ICON =
    '<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>';

  function slug(text) {
    return (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  }

  function headingBefore(pre, container) {
    var el = pre;
    while (el && el !== container) {
      var prev = el.previousElementSibling;
      while (prev) {
        if (/^H[1-6]$/.test(prev.tagName)) return prev.textContent;
        prev = prev.previousElementSibling;
      }
      el = el.parentElement;
    }
    return '';
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy') ? resolve() : reject();
      } catch (e) {
        reject(e);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  function addButton(pre, id) {
    if (pre.dataset.copyReady) return;
    pre.dataset.copyReady = '1';

    // Anchor the button to a non-scrolling wrapper so it stays put when a long
    // line scrolls the <pre> horizontally. The wrapper takes over the <pre>'s
    // outer margins (prose styles give it some) so the layout does not shift.
    var wrapper = document.createElement('div');
    var cs = window.getComputedStyle(pre);
    wrapper.style.position = 'relative';
    wrapper.style.marginTop = cs.marginTop;
    wrapper.style.marginBottom = cs.marginBottom;
    pre.style.marginTop = '0';
    pre.style.marginBottom = '0';
    pre.style.paddingRight = '3rem';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-button';
    btn.setAttribute('aria-label', 'Copy to clipboard');
    btn.setAttribute('title', 'Copy to clipboard');
    btn.setAttribute('data-track', 'copy_code');
    btn.setAttribute('data-track-snippet-id', id);
    btn.innerHTML = COPY_ICON;
    wrapper.appendChild(btn);

    var timer;
    btn.addEventListener('click', function () {
      copyText(pre.textContent.trim()).then(function () {
        btn.classList.add('copied');
        btn.innerHTML = CHECK_ICON;
        btn.setAttribute('aria-label', 'Copied');
        btn.setAttribute('title', 'Copied');
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('copied');
          btn.innerHTML = COPY_ICON;
          btn.setAttribute('aria-label', 'Copy to clipboard');
          btn.setAttribute('title', 'Copy to clipboard');
        }, 2000);
      }, function () {
        btn.setAttribute('title', 'Copy failed; select the text instead');
      });
    });
  }

  function init() {
    document.querySelectorAll('pre[data-copy-id]').forEach(function (pre) {
      addButton(pre, pre.getAttribute('data-copy-id'));
    });
    document.querySelectorAll('[data-copy-blocks]').forEach(function (container) {
      var prefix = container.getAttribute('data-copy-blocks') || 'code';
      container.querySelectorAll('pre').forEach(function (pre, i) {
        var name = slug(headingBefore(pre, container)) || String(i + 1);
        addButton(pre, prefix + '_' + name);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
