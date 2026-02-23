(function () {
  'use strict';

  angular.module('employeeApp').controller('RegisterController', RegisterController);

  RegisterController.$inject = ['$location', 'AuthService'];
  function RegisterController($location, AuthService) {
    var vm = this;

    vm.form = {
      employeeName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    };
    vm.validationErrors = { email: '', password: '' };
    vm.error = '';
    vm.loading = false;

    vm.generateUsername = function () {
      var name = (vm.form.employeeName || '').trim().toLowerCase();
      if (!name) {
        vm.form.username = '';
        return;
      }

      var parts = name.split(/\s+/);
      if (parts.length === 1) {
        vm.form.username = parts[0];
        return;
      }
      vm.form.username = parts[0] + '.' + parts[parts.length - 1];
    };

    vm.validateEmail = function (email) {
      if (!email) {
        return 'Email is required';
      }

      var value = email.trim();
      var emailRegex = /^[a-zA-Z0-9._%+-]+@(gmail\.com|googlemail\.com|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;

      if (!emailRegex.test(value)) {
        return 'Please enter a valid email address';
      }
      if (value.indexOf('..') !== -1) {
        return 'Email cannot contain consecutive dots';
      }
      if (value.charAt(0) === '.' || value.charAt(value.length - 1) === '.') {
        return 'Email cannot start or end with a dot';
      }
      if ((value.match(/@/g) || []).length !== 1) {
        return 'Email must contain exactly one @ symbol';
      }
      return '';
    };

    vm.validatePassword = function (password) {
      var errors = [];
      if (!password || password.length < 6) {
        errors.push('Password must be at least 6 characters');
      }
      if (!/(?=.*[A-Z])/.test(password || '')) {
        errors.push('At least 1 uppercase letter');
      }
      if (!/(?=.*[a-z])/.test(password || '')) {
        errors.push('At least 1 lowercase letter');
      }
      if (!/(?=.*\d)/.test(password || '')) {
        errors.push('At least 1 number');
      }
      if (!/(?=.*[@$!%*?&])/.test(password || '')) {
        errors.push('At least 1 special character (@$!%*?&)');
      }
      return errors.join(', ');
    };

    vm.submit = function () {
      vm.error = '';
      vm.validationErrors = { email: '', password: '' };

      if (!vm.form.employeeName || !vm.form.employeeName.trim()) {
        vm.error = 'Employee name is required';
        return;
      }

      vm.generateUsername();
      vm.validationErrors.email = vm.validateEmail(vm.form.email);
      vm.validationErrors.password = vm.validatePassword(vm.form.password);

      if (vm.validationErrors.email || vm.validationErrors.password) {
        return;
      }

      if (vm.form.password !== vm.form.confirmPassword) {
        vm.error = 'Passwords do not match';
        return;
      }

      vm.loading = true;

      AuthService.register(vm.form.username, vm.form.email, vm.form.password)
        .then(function (result) {
          if (result.success) {
            $location.path('/login');
            return;
          }
          vm.error = result.error || 'Registration failed';
        })
        .finally(function () {
          vm.loading = false;
        });
    };
  }
})();
