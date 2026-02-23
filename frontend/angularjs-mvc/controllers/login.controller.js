(function () {
  'use strict';

  angular.module('employeeApp').controller('LoginController', LoginController);

  LoginController.$inject = ['$location', 'AuthService'];
  function LoginController($location, AuthService) {
    var vm = this;

    vm.form = { username: '', password: '' };
    vm.loading = false;
    vm.error = '';

    vm.submit = function () {
      vm.loading = true;
      vm.error = '';

      AuthService.login(vm.form.username, vm.form.password)
        .then(function (result) {
          if (result.success) {
            $location.path('/');
            return;
          }
          vm.error = result.error || 'Login failed';
        })
        .finally(function () {
          vm.loading = false;
        });
    };
  }
})();
