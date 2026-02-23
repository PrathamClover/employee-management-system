(function () {
  'use strict';

  angular.module('employeeApp').directive('fileModel', fileModel);

  function fileModel() {
    return {
      restrict: 'A',
      scope: {
        fileModel: '=',
      },
      link: function (scope, element) {
        element.bind('change', function () {
          scope.$apply(function () {
            scope.fileModel = element[0].files[0] || null;
          });
        });
      },
    };
  }
})();
