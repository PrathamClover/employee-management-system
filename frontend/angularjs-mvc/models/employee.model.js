(function () {
  'use strict';

  angular.module('employeeApp').factory('EmployeeModel', function () {
    function getAge(employee) {
      if (!employee || !employee.birthdate) {
        return 0;
      }
      return new Date().getFullYear() - new Date(employee.birthdate).getFullYear();
    }

    function getFullAddress(employee) {
      var a = (employee && employee.address) || {};
      var line2 = a.addr2 ? ', ' + a.addr2 : '';
      return (a.addr1 || '') + line2 + ', ' + (a.city || '') + ', ' + (a.state || '') + ' - ' + (a.pin || '');
    }

    function maskPan(pan) {
      if (!pan) {
        return '';
      }
      var value = String(pan);
      if (value.length <= 4) {
        return '*'.repeat(value.length);
      }
      return value.slice(0, 2) + '*'.repeat(value.length - 4) + value.slice(-2);
    }

    return {
      getAge: getAge,
      getFullAddress: getFullAddress,
      maskPan: maskPan,
    };
  });
})();
