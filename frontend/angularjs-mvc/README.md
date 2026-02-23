# AngularJS MVC Frontend

This folder contains a full AngularJS 1.x MVC-style conversion of the React frontend.

## Structure

- `controllers/`: page and layout controllers
- `models/`: reusable UI/domain helpers
- `services/`: API/auth/employee services and HTTP interceptor
- `views/`: route templates and shared partials
- `directives/`: file upload binding directive
- `config/routes.js`: route map and role guards

## Run

Serve this folder as static files and open `index.html`.

Example with PowerShell from project root:

```powershell
cd frontend/angularjs-mvc
python -m http.server 5500
```

Open: `http://localhost:5500/#/login`
