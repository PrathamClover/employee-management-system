(function () {
  'use strict';

  angular.module('employeeApp').factory('UserModel', function () {
    function fromAuthResponse(response) {
      if (!response) {
        return null;
      }

      return {
        username: response.username || '',
        role: response.role || '',
      };
    }

    return {
      fromAuthResponse: fromAuthResponse,
    };
  });
})();
