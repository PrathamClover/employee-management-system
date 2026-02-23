(function () {
  'use strict';

  angular.module('employeeApp').controller('DashboardController', DashboardController);

  DashboardController.$inject = ['AuthService', 'EmployeeService'];
  function DashboardController(AuthService, EmployeeService) {
    var vm = this;
    vm.auth = AuthService;
    vm.stats = {
      totalEmployees: 0,
      maleCount: 0,
      femaleCount: 0,
    };

    if (AuthService.user) {
      EmployeeService.getAll().then(function (employees) {
        vm.stats.totalEmployees = employees.length;
        vm.stats.maleCount = employees.filter(function (e) { return e.gender === 'MALE'; }).length;
        vm.stats.femaleCount = employees.filter(function (e) { return e.gender === 'FEMALE'; }).length;
      });
    }
  }
})();
