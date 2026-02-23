(function () {
  'use strict';

  angular.module('employeeApp').controller('EmployeeFormController', EmployeeFormController);

  EmployeeFormController.$inject = ['$scope', '$routeParams', '$location', 'EmployeeService'];
  function EmployeeFormController($scope, $routeParams, $location, EmployeeService) {
    var vm = this;

    vm.id = $routeParams.id;
    vm.isEditMode = !!vm.id;
    vm.loading = false;
    vm.error = '';

    vm.hobbiesOptions = ['Reading', 'Sports', 'Music', 'Traveling', 'Cooking', 'Gaming', 'Photography', 'Gardening', 'Dancing', 'Painting'];
    vm.showCustomHobbyInput = false;
    vm.customHobbyInput = '';

    vm.form = {
      firstName: '',
      lastName: '',
      birthdate: null,
      gender: '',
      hobbies: [],
      addr1: '',
      addr2: '',
      city: '',
      state: '',
      pin: '',
      pan: '',
      profilePic: null,
      addressProof: null,
      addressProofType: '',
    };

    vm.employeeData = null;
    vm.profilePreviewUrl = '';
    vm.profilePreviewFile = null;

    vm.addCustomHobby = addCustomHobby;
    vm.removeHobby = removeHobby;
    vm.toggleHobby = toggleHobby;
    vm.handlePanChange = handlePanChange;
    vm.handlePinChange = handlePinChange;
    vm.submit = submit;
    vm.cancel = function () { $location.path('/employees'); };
    vm.getProfilePicUrl = getProfilePicUrl;
    vm.getDocumentName = getDocumentName;

    $scope.$on('$destroy', function () {
      cleanupPreviewUrl();
    });

    if (vm.isEditMode) {
      loadEmployee();
    }

    function loadEmployee() {
      EmployeeService.getById(vm.id)
        .then(function (employee) {
          vm.employeeData = employee;
          var nameParts = (employee.employeeName || '').split(' ');
          vm.form.firstName = nameParts[0] || '';
          vm.form.lastName = nameParts.slice(1).join(' ') || '';
          vm.form.birthdate = employee.birthdate ? new Date(employee.birthdate) : null;
          vm.form.gender = employee.gender || '';
          vm.form.hobbies = employee.hobbies || [];
          vm.form.addr1 = employee.address && employee.address.addr1 || '';
          vm.form.addr2 = employee.address && employee.address.addr2 || '';
          vm.form.city = employee.address && employee.address.city || '';
          vm.form.state = employee.address && employee.address.state || '';
          vm.form.pin = employee.address && employee.address.pin || '';
          vm.form.pan = employee.pan || '';
          vm.form.addressProofType = employee.addressProofType || '';
        })
        .catch(function () {
          vm.error = 'Failed to fetch employee data';
        });
    }

    function toggleHobby(hobby) {
      var idx = vm.form.hobbies.indexOf(hobby);
      if (idx >= 0) {
        vm.form.hobbies.splice(idx, 1);
        return;
      }
      vm.form.hobbies.push(hobby);
    }

    function addCustomHobby() {
      var hobby = (vm.customHobbyInput || '').trim();
      if (!hobby) {
        return;
      }
      if (vm.form.hobbies.indexOf(hobby) === -1) {
        vm.form.hobbies.push(hobby);
      }
      vm.customHobbyInput = '';
      vm.showCustomHobbyInput = false;
    }

    function removeHobby(hobby) {
      vm.form.hobbies = vm.form.hobbies.filter(function (item) {
        return item !== hobby;
      });
    }

    function handlePanChange() {
      var value = (vm.form.pan || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      vm.form.pan = value.slice(0, 10);
    }

    function handlePinChange() {
      var value = (vm.form.pin || '').replace(/\D/g, '');
      vm.form.pin = value.slice(0, 6);
    }

    function validateForm() {
      if (!vm.form.firstName || vm.form.firstName.length < 2) {
        return 'First name must be at least 2 characters';
      }
      if (!vm.form.lastName || vm.form.lastName.length < 1) {
        return 'Last name is required';
      }
      if (!vm.form.birthdate) {
        return 'Birthdate is required';
      }
      if (!vm.form.gender) {
        return 'Gender is required';
      }
      if (!vm.form.addr1 || !vm.form.city || !vm.form.state) {
        return 'Address line 1, city and state are required';
      }
      if (!/^[1-9][0-9]{5}$/.test(vm.form.pin || '')) {
        return 'PIN must be 6 digits';
      }
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(vm.form.pan || '')) {
        return 'Invalid PAN format';
      }
      return '';
    }

    function submit() {
      vm.error = validateForm();
      if (vm.error) {
        return;
      }

      vm.loading = true;
      var formData = new FormData();

      formData.append('employeeName', (vm.form.firstName + ' ' + vm.form.lastName).trim());
      formData.append('birthdate', formatBirthdate(vm.form.birthdate));
      formData.append('gender', vm.form.gender);
      formData.append('addr1', vm.form.addr1);
      formData.append('addr2', vm.form.addr2 || '');
      formData.append('city', vm.form.city);
      formData.append('state', vm.form.state);
      formData.append('pin', vm.form.pin);
      formData.append('pan', vm.form.pan);
      formData.append('addressProofType', vm.form.addressProofType || '');

      vm.form.hobbies.forEach(function (hobby) {
        formData.append('hobbies', hobby);
      });

      if (vm.form.profilePic) {
        formData.append('profilePic', vm.form.profilePic);
      }
      if (vm.form.addressProof) {
        formData.append('addressProof', vm.form.addressProof);
      }

      var request = vm.isEditMode
        ? EmployeeService.update(vm.id, formData)
        : EmployeeService.create(formData);

      request
        .then(function () {
          $location.path('/employees');
        })
        .catch(function (error) {
          vm.error = (error.data && JSON.stringify(error.data)) || 'Failed to save employee';
        })
        .finally(function () {
          vm.loading = false;
        });
    }

    function getProfilePicUrl() {
      if (vm.form.profilePic) {
        if (vm.profilePreviewFile !== vm.form.profilePic || !vm.profilePreviewUrl) {
          cleanupPreviewUrl();
          vm.profilePreviewFile = vm.form.profilePic;
          vm.profilePreviewUrl = URL.createObjectURL(vm.form.profilePic);
        }
        return vm.profilePreviewUrl;
      }

      cleanupPreviewUrl();

      if (vm.employeeData && vm.employeeData.profilePicPath) {
        return EmployeeService.uploadUrl(vm.employeeData.profilePicPath);
      }
      return 'https://via.placeholder.com/150';
    }

    function cleanupPreviewUrl() {
      if (vm.profilePreviewUrl) {
        URL.revokeObjectURL(vm.profilePreviewUrl);
      }
      vm.profilePreviewUrl = '';
      vm.profilePreviewFile = null;
    }

    function getDocumentName() {
      if (vm.form.addressProof) {
        return vm.form.addressProof.name;
      }
      if (vm.employeeData && vm.employeeData.addressProofPath) {
        var parts = vm.employeeData.addressProofPath.split('/');
        return parts[parts.length - 1];
      }
      return '';
    }

    function formatBirthdate(value) {
      if (!value) {
        return '';
      }
      if (typeof value === 'string') {
        return value;
      }
      return value.toISOString().split('T')[0];
    }
  }
})();
