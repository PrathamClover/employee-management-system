(function () {
  'use strict';

  angular.module('employeeApp')
         .controller('EmployeeListController', EmployeeListController);

  EmployeeListController.$inject = ['AuthService', 'EmployeeService', 'EmployeeModel'];
  function EmployeeListController(AuthService, EmployeeService, EmployeeModel) {
    var vm = this;

    vm.auth = AuthService;
    vm.employees = [];
    vm.loading = true;
    vm.error = '';
    vm.searchTerm = '';
    vm.sortConfig = { key: null, direction: 'asc' };
    vm.currentPage = 1;
    vm.employeesPerPage = 5;

    vm.showDeleteModal = false;
    vm.selectedEmployee = null;

    vm.showImageModal = false;
    vm.selectedImageUrl = '';

    vm.showEmailModal = false;
    vm.emailForm = { to: '', subject: '', body: '' };
    vm.isSendingEmail = false;
    vm.emailStatus = null;

    vm.requestSort = requestSort;
    vm.filteredEmployees = filteredEmployees;
    vm.pagedEmployees = pagedEmployees;
    vm.pageCount = pageCount;
    vm.openDeleteModal = openDeleteModal;
    vm.confirmDelete = confirmDelete;
    vm.openImageModal = openImageModal;
    vm.closeModals = closeModals;
    vm.sendEmail = sendEmail;
    vm.maskPan = EmployeeModel.maskPan;
    vm.getAge = EmployeeModel.getAge;
    vm.getFullAddress = EmployeeModel.getFullAddress;
    vm.getUploadUrl = EmployeeService.uploadUrl;

    vm.isAdmin = function () {
      return vm.auth.user && vm.auth.user.role === 'ADMIN';
    };

    vm.canSendEmail = function () {
      if (!vm.auth.user) {
        return false;
      }
      return vm.auth.user.role === 'ADMIN' || vm.auth.user.role === 'MANAGER';
    };

    vm.setPage = function (page) {
      var total = vm.pageCount();
      if (page < 1 || page > total) {
        return;
      }
      vm.currentPage = page;
    };

    vm.clearSearch = function () {
      vm.searchTerm = '';
      vm.currentPage = 1;
    };

    loadEmployees();

    function loadEmployees() {
      vm.loading = true;
      EmployeeService.getAll()
        .then(function (employees) {
          vm.employees = employees;
        })
        .catch(function () {
          vm.error = 'Failed to fetch employees';
        })
        .finally(function () {
          vm.loading = false;
        });
    }

    function requestSort(key) {
      var nextDirection = 'asc';
      if (vm.sortConfig.key === key && vm.sortConfig.direction === 'asc') {
        nextDirection = 'desc';
      }
      vm.sortConfig = { key: key, direction: nextDirection };
    }

    function filteredEmployees() {
      var term = (vm.searchTerm || '').toLowerCase();
      var list = vm.employees.filter(function (employee) {
        if (!term) {
          return true;
        }

        var city = (employee.address && employee.address.city) || '';
        return (
          (employee.employeeName || '').toLowerCase().indexOf(term) !== -1 ||
          (employee.pan || '').toLowerCase().indexOf(term) !== -1 ||
          city.toLowerCase().indexOf(term) !== -1 ||
          (employee.gender || '').toLowerCase().indexOf(term) !== -1
        );
      });

      if (!vm.sortConfig.key) {
        return list;
      }

      return list.sort(function (a, b) {
        var aValue;
        var bValue;

        if (vm.sortConfig.key === 'name') {
          aValue = (a.employeeName || '').toLowerCase();
          bValue = (b.employeeName || '').toLowerCase();
        } else if (vm.sortConfig.key === 'age') {
          aValue = EmployeeModel.getAge(a);
          bValue = EmployeeModel.getAge(b);
        } else if (vm.sortConfig.key === 'gender') {
          aValue = a.gender || '';
          bValue = b.gender || '';
        } else {
          aValue = a[vm.sortConfig.key];
          bValue = b[vm.sortConfig.key];
        }

        if (aValue < bValue) {
          return vm.sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return vm.sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    function pagedEmployees() {
      var filtered = vm.filteredEmployees();
      var start = (vm.currentPage - 1) * vm.employeesPerPage;
      return filtered.slice(start, start + vm.employeesPerPage);
    }

    function pageCount() {
      return Math.max(1, Math.ceil(vm.filteredEmployees().length / vm.employeesPerPage));
    }

    function openDeleteModal(employee) {
      vm.selectedEmployee = employee;
      vm.showDeleteModal = true;
    }

    function confirmDelete() {
      if (!vm.selectedEmployee) {
        return;
      }

      EmployeeService.remove(vm.selectedEmployee.id)
        .then(function () {
          vm.showDeleteModal = false;
          vm.selectedEmployee = null;
          loadEmployees();
        })
        .catch(function () {
          vm.error = 'Failed to delete employee';
        });
    }

    function openImageModal(employee) {
      if (!employee || !employee.profilePicPath) {
        return;
      }
      vm.selectedImageUrl = EmployeeService.uploadUrl(employee.profilePicPath);
      vm.showImageModal = true;
    }

    function sendEmail() {
      vm.isSendingEmail = true;
      vm.emailStatus = null;

      var recipients = (vm.emailForm.to || '')
        .split(',')
        .map(function (item) { return item.trim(); })
        .filter(function (item) { return item.length > 0; });

      if (!recipients.length) {
        vm.emailStatus = { type: 'error', message: 'Please enter at least one valid email.' };
        vm.isSendingEmail = false;
        return;
      }

      EmployeeService.sendEmail({
        to: recipients,
        subject: (vm.emailForm.subject || '').trim(),
        body: (vm.emailForm.body || '').trim(),
      })
        .then(function (response) {
          var data = response.data || {};
          if (data.failed && data.failed > 0) {
            vm.emailStatus = {
              type: 'error',
              message: 'Sent to ' + (data.sent || 0) + ' recipient(s), failed for ' + data.failed + '.',
            };
          } else {
            vm.emailStatus = { type: 'success', message: 'Email sent successfully.' };
          }
          vm.emailForm = { to: '', subject: '', body: '' };
        })
        .catch(function (error) {
          vm.emailStatus = {
            type: 'error',
            message: (error.data && (error.data.error || error.data.message)) || 'Failed to send email.',
          };
        })
        .finally(function () {
          vm.isSendingEmail = false;
        });
    }

    function closeModals() {
      vm.showDeleteModal = false;
      vm.showImageModal = false;
      vm.showEmailModal = false;
      vm.selectedEmployee = null;
      vm.selectedImageUrl = '';
    }
  }
})();
