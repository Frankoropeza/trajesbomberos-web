    if (window.trustedTypes && !window.trustedTypes.defaultPolicy) {
      window.trustedTypes.createPolicy('default', {
        createScriptURL: function (u) {
          var h = new URL(u, location.href).hostname;
          if (h === 'clarity.ms' || h.slice(-11) === '.clarity.ms') return u;
          throw new TypeError('Trusted Types: URL de script no permitida: ' + u);
        }
      });
    }
    (function(c,l,a,r,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/zg7o6ju27y";
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script");
