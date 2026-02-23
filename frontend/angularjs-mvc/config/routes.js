(function () {
  'use strict';

  angular
    .module('employeeApp')
    .config(routeConfig)
    .run(appRun);

  routeConfig.$inject = ['$routeProvider', '$locationProvider', '$httpProvider'];
  function routeConfig($routeProvider, $locationProvider, $httpProvider) {
    $httpProvider.interceptors.push('HttpInterceptorService');

    $routeProvider
      .when('/', {
        templateUrl: 'angularjs-mvc/views/dashboard.html',
        controller: 'DashboardController',
        controllerAs: 'vm',
        resolve: {
          auth: requireAuth,
        },
      })
      .when('/login', {
        templateUrl: 'angularjs-mvc/views/login.html',
        controller: 'LoginController',
        controllerAs: 'vm',
        resolve: {
          guest: guestOnly,
        },
      })
      .when('/register', {
        templateUrl: 'angularjs-mvc/views/register.html',
        controller: 'RegisterController',
        controllerAs: 'vm',
        resolve: {
          guest: guestOnly,
        },
      })
      .when('/employees', {
        templateUrl: 'angularjs-mvc/views/employee-list.html',
        controller: 'EmployeeListController',
        controllerAs: 'vm',
        resolve: {
          auth: requireAuth,
        },
      })
      .when('/employees/new', {
        templateUrl: 'angularjs-mvc/views/employee-form.html',
        controller: 'EmployeeFormController',
        controllerAs: 'vm',
        resolve: {
          admin: requireAdmin,
        },
      })
      .when('/employees/edit/:id', {
        templateUrl: 'angularjs-mvc/views/employee-form.html',
        controller: 'EmployeeFormController',
        controllerAs: 'vm',
        resolve: {
          admin: requireAdmin,
        },
      })
      .otherwise({ redirectTo: '/' });

    $locationProvider.hashPrefix('');
  }

  requireAuth.$inject = ['AuthService', '$location'];
  function requireAuth(AuthService, $location) {
    return AuthService.initialize().then(function () {
      if (!AuthService.user) {
        $location.path('/login');
      }
    });
  }

  guestOnly.$inject = ['AuthService', '$location'];
  function guestOnly(AuthService, $location) {
    return AuthService.initialize().then(function () {
      if (AuthService.user) {
        $location.path('/');
      }
    });
  }

  requireAdmin.$inject = ['AuthService', '$location'];
  function requireAdmin(AuthService, $location) {
    return AuthService.initialize().then(function () {
      if (!AuthService.user) {
        $location.path('/login');
        return;
      }

      if (AuthService.user.role !== 'ADMIN') {
        $location.path('/employees');
      }
    });
  }

  appRun.$inject = ['$rootScope', 'AuthService'];
  function appRun($rootScope, AuthService) {
    AuthService.initialize();
    $rootScope.$on('$routeChangeStart', function () {
      $rootScope.routeLoading = true;
    });
    $rootScope.$on('$routeChangeSuccess', function () {
      $rootScope.routeLoading = false;
    });
    $rootScope.$on('$routeChangeError', function () {
      $rootScope.routeLoading = false;
    });
  }
})();
