(function () {
  'use strict';

  angular.module('employeeApp').controller('MainController', MainController);

  MainController.$inject = ['$scope', '$location', 'AuthService'];
  function MainController($scope, $location, AuthService) {
    var vm = this;
    vm.auth = AuthService;

    vm.logout = function () {
      AuthService.logout();
      $location.path('/login');
    };

    vm.isActive = function (path) {
      return $location.path() === path;
    };

    $scope.$on('$routeChangeSuccess', function () {
      vm.currentPath = $location.path();
    });
  }
})();
