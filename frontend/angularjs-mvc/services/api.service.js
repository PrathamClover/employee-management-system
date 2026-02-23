(function () {
  'use strict';

  angular.module('employeeApp').factory('ApiService', ApiService);

  ApiService.$inject = ['$http'];
  function ApiService($http) {
    var BASE_URL = 'http://localhost:8080/api';

    function url(path) {
      if (!path) {
        return BASE_URL;
      }
      return BASE_URL + (path.charAt(0) === '/' ? path : '/' + path);
    }

    return {
      get: function (path, config) {
        return $http.get(url(path), config || {});
      },
      post: function (path, data, config) {
        return $http.post(url(path), data, config || {});
      },
      put: function (path, data, config) {
        return $http.put(url(path), data, config || {});
      },
      delete: function (path, config) {
        return $http.delete(url(path), config || {});
      },
    };
  }
})();
