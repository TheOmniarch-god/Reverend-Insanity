/* Load the large artwork catalogue only when a visitor opens a gallery-dependent feature. */
(function () {
  'use strict';
  var loading = null;
  window.loadGalleryData = function () {
    if (window.GZR_GALLERY) return Promise.resolve(window.GZR_GALLERY);
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = '/js/gallery-data.js?v=fd962a8edde434a9';
      script.async = true;
      script.onload = function () {
        if (window.GZR_GALLERY) {
          window.dispatchEvent(new Event('gallerydataready'));
          resolve(window.GZR_GALLERY);
        }
        else { loading = null; reject(new Error('Gallery data did not initialise')); }
      };
      script.onerror = function () {
        loading = null;
        reject(new Error('Gallery data could not be downloaded'));
      };
      document.head.appendChild(script);
    });
    return loading;
  };
})();
