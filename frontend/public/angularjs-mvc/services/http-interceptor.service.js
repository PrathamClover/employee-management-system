(function () {
  'use strict';

  angular.module('employeeApp').factory('HttpInterceptorService', HttpInterceptorService);

  HttpInterceptorService.$inject = ['$q', '$location'];
  function HttpInterceptorService($q, $location) {
    var CRYPTO_KEY = window.CRYPTO_KEY || '12345678901234567890123456789012';

    function toBase64(bytes) {
      var binary = '';
      for (var i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }

    function fromStringToBytes(str) {
      return new TextEncoder().encode(str);
    }

    function encryptJson(jsonString, keyString) {
      var keyBytes = fromStringToBytes(keyString);
      if ([16, 24, 32].indexOf(keyBytes.length) === -1) {
        return Promise.reject(new Error('Invalid crypto key length'));
      }

      var iv = crypto.getRandomValues(new Uint8Array(16));

      return crypto.subtle
        .importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['encrypt'])
        .then(function (cryptoKey) {
          var dataBytes = fromStringToBytes(jsonString);
          return crypto.subtle.encrypt({ name: 'AES-CBC', iv: iv }, cryptoKey, dataBytes);
        })
        .then(function (cipherBuffer) {
          return {
            iv: toBase64(iv),
            data: toBase64(new Uint8Array(cipherBuffer)),
          };
        });
    }

    function request(config) {
      var token = localStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = 'Bearer ' + token;
      }

      var method = ((config.method || '') + '').toUpperCase();
      var shouldEncrypt = ['POST', 'PUT', 'PATCH', 'DELETE'].indexOf(method) !== -1;
      var url = (config.url || '') + '';

      if (!shouldEncrypt || url.indexOf('/email') !== -1 || !config.data) {
        return config;
      }

      if (config.data instanceof FormData || (config.data.iv && config.data.data)) {
        return config;
      }

      return encryptJson(angular.toJson(config.data), CRYPTO_KEY)
        .then(function (payload) {
          config.data = payload;
          config.headers = config.headers || {};
          config.headers['Content-Type'] = 'application/json';
          return config;
        })
        .catch(function () {
          return config;
        });
    }

    function responseError(error) {
      if (error && error.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        localStorage.removeItem('role');
        $location.path('/login');
      }
      return $q.reject(error);
    }

    return {
      request: request,
      responseError: responseError,
    };
  }
})();
