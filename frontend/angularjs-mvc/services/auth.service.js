(function () {
  'use strict';

  angular.module('employeeApp').factory('AuthService', AuthService);

  AuthService.$inject = ['$q', 'ApiService', 'UserModel'];
  function AuthService($q, ApiService, UserModel) {
    var service = {
      user: null,
      token: localStorage.getItem('token') || null,
      initialize: initialize,
      login: login,
      register: register,
      logout: logout,
      sendResetPasswordEmail: sendResetPasswordEmail,
      resetPassword: resetPassword,
    };

    var initialized = false;
    var initPromise = null;

    function setAuthData(token, username, role) {
      localStorage.setItem('token', token);
      localStorage.setItem('username', username || '');
      localStorage.setItem('role', role || '');
      service.token = token;
      service.user = UserModel.fromAuthResponse({ username: username, role: role });
    }

    function clearAuthData() {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      service.token = null;
      service.user = null;
    }

    function initialize() {
      if (initialized && initPromise) {
        return initPromise;
      }

      var storedToken = localStorage.getItem('token');
      if (!storedToken) {
        initialized = true;
        initPromise = $q.resolve();
        return initPromise;
      }

      initPromise = ApiService.post('/auth/validate', {}, {
        headers: { Authorization: 'Bearer ' + storedToken },
      })
        .then(function (response) {
          var data = response.data || {};
          if (data.valid) {
            var role = data.role || localStorage.getItem('role') || '';
            setAuthData(storedToken, data.username, role);
          } else {
            clearAuthData();
          }
        })
        .catch(function () {
          clearAuthData();
        })
        .finally(function () {
          initialized = true;
        });

      return initPromise;
    }

    function login(username, password) {
      return ApiService.post('/auth/login', {
        username: username,
        password: password,
      }).then(function (response) {
        var data = response.data || {};
        if (data.success) {
          setAuthData(data.token, data.username, data.role || '');
          return { success: true };
        }

        return {
          success: false,
          error: data.message || 'Login failed',
        };
      }).catch(function (error) {
        return {
          success: false,
          error: (error.data && (error.data.message || error.data.error)) || 'Login failed',
        };
      });
    }

    function register(username, email, password) {
      return ApiService.post('/auth/register', {
        username: username,
        email: email,
        password: password,
      }).then(function (response) {
        var data = response.data || {};
        return {
          success: !!data.success,
          error: data.error,
        };
      }).catch(function (error) {
        return {
          success: false,
          error: (error.data && (error.data.message || error.data.error)) || 'Registration failed',
        };
      });
    }

    function sendResetPasswordEmail(email) {
      return ApiService.post('/auth/forgot-password', { email: email });
    }

    function resetPassword(email, token, newPassword) {
      return ApiService.post('/auth/reset-password', {
        email: email,
        token: token,
        newPassword: newPassword,
      });
    }

    function logout() {
      clearAuthData();
    }

    return service;
  }
})();
