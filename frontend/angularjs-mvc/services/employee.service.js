(function () {
  'use strict';

  angular.module('employeeApp')
         .factory('EmployeeService', EmployeeService);

  EmployeeService.$inject = ['ApiService'];
  function EmployeeService(ApiService) {
    return {
      getAll: function () {
        return ApiService.get('/employees').then(function (response) {
          return response.data || [];
        });
      },
      getById: function (id) {
        return ApiService.get('/employees/' + id).then(function (response) {
          return response.data;
        });
      },
      create: function (formData) {
        return ApiService.post('/employees', formData, {
          headers: { 'Content-Type': undefined },
          transformRequest: angular.identity,
        });
      },
      update: function (id, formData) {
        return ApiService.put('/employees/' + id, formData, {
          headers: { 'Content-Type': undefined },
          transformRequest: angular.identity,
        });
      },
      remove: function (id) {
        return ApiService.delete('/employees/' + id);
      },
      sendEmail: function (payload) {
        return ApiService.post('/email/send', payload);
      },
      uploadUrl: function (path) {
        if (!path) {
          return '';
        }
        return 'http://localhost:8080/api/uploads/' + path;
      },
    };
  }
})();
