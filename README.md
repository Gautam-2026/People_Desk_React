# People Desk

Product inventory, users, and employee workspace built with React Router.

## Features

- Header navigation with active Products, Users, and Employees links.
- Searchable product catalog with stock filters, sorting, and inventory totals.
- Product creation with validation and success/error feedback.
- Loading, empty, and network error states with retry controls.
- Responsive layouts, accessible form labels, and Lucide icons.

## Tech Stack

React 19, React Router 7, Vite 8, Axios, Lucide React, and ESLint.

## Getting Started

Use Node.js 22.12 or newer and npm. Run these commands from the project folder:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.
The backend is a separate application and is not included in this project.

Start the existing API at `http://127.0.0.1:8000`. The Vite development proxy
forwards GET and POST `/api/products/` requests to `/products/` on that backend.
The browser calls its own origin, avoiding browser CORS checks. An unavailable
backend is a connection/proxy error, not a browser CORS rejection.

## Pages

- `/products`: product creation, catalog, search, stock filters, sorting, refresh.
- `/users`: existing DummyJSON user directory.
- `/employees`: existing local directory; entries reset on navigation/reload.
- `/`: redirects to `/products`; unknown paths also redirect to Products.

Routes are configured in [src/route.js](src/route.js). Employees are stored only
in component state; Users are loaded from `https://dummyjson.com/users`.

Prices have no currency symbol because the API does not specify a currency.
Low stock means 1-5 units; zero means out of stock. Creation requires a positive
price and nonnegative whole-number quantity. POST requests are not automatically
retried, to avoid duplicates after timeouts.

## Product API

### Get Products

```sh
curl http://127.0.0.1:8000/products/ -H 'accept: */*'
```

Example response:

```json
[
	{
		"id": 1,
		"name": "TV",
		"description": "Electronic device",
		"price": 40500,
		"quantity": 2
	}
]
```

### Create a Product

```sh
curl -X POST http://127.0.0.1:8000/products/ \
	-H 'accept: */*' \
	-H 'Content-Type: application/json' \
	-d '{"name":"Computer","description":"Desktop computer","price":28800,"quantity":10}'
```

This command creates a real backend record. The frontend adds the returned
product to the catalog if POST returns a product object; otherwise it reloads
the catalog after a successful response.

### API Configuration

The default frontend API base is `/api`, as shown in [.env.example](.env.example).
To use a different base, create a local `.env` file containing:

```dotenv
VITE_API_BASE_URL=https://your-api.example.com
```

The client appends `/products/` to this base. Restart Vite after changing it;
production values must be set before building. Client environment variables
are public configuration and must not contain secrets.

## Project Structure

```text
src/
	App.jsx             Shared header, route outlet, and footer
	route.js            Browser router and page routes
	Product.jsx         Product API integration and inventory interface
	UserComponent.jsx   DummyJSON user directory
	Employee.jsx        Local employee directory
	header.jsx          Navigation and branding
	footer.jsx          Shared footer
	App.css             Workspace and responsive styles
	index.css           Global styles and fonts
	main.jsx            React entry point and RouterProvider
vite.config.js        React plugin and development API proxy
.env.example          Example API base configuration
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Build the application into `dist/` |
| `npm run preview` | Preview the production build locally |

Preview is not a production server and does not provide the configured
development API proxy. Product requests in the built app need a reverse proxy
or an explicitly configured API base.

## Production and CORS

```sh
npm run lint
npm run build
```

Deploy `dist/` with a same-origin reverse proxy for `/api/` and a fallback to
`index.html` for React Router deep links. **The Vite development proxy is not
included in the production build.** Example Nginx location blocks:

```nginx
location /api/ {
	proxy_pass http://127.0.0.1:8000/;
	proxy_set_header Host $proxy_host;
}
location / {
	try_files $uri $uri/ /index.html;
}
```

Alternatively, set `VITE_API_BASE_URL=https://your-api.example.com` before
building and configure that backend to allow your exact frontend origin.
`.env.example` shows the default `/api` base. Restart Vite after environment
changes. These variables are public client settings, not a place for secrets.

For FastAPI, add this to your existing backend application, adjusting origins
to match your actual frontend URLs and port:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
	CORSMiddleware,
	allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
	allow_methods=["GET", "POST"],
	allow_headers=["Content-Type"],
)
```

Add your HTTPS frontend origin for production. Frontend response headers or
`no-cors` cannot fix CORS: the backend or a same-origin proxy must allow it.

Use HTTPS for both the frontend and API to avoid mixed-content blocking.
The backend address must be reachable from the deployed proxy: `127.0.0.1`
refers to that server or container, not the user's machine.

## Troubleshooting

- **Products cannot load:** check the backend at `http://127.0.0.1:8000/products/`
	and confirm the development proxy is running. Requests time out after 12 seconds.
- **Direct API requests fail with CORS:** allow the exact frontend origin on
	the backend, including Vite's port. `localhost` and `127.0.0.1` are different origins.
- **A product save times out:** refresh the catalog before submitting again;
	the backend may already have created the record.
- **Users cannot load:** the Users page requires access to DummyJSON. Avatar
	initials remain available when external images fail.
- **A deployed page returns 404 on refresh:** configure the hosting server's
	SPA fallback to `index.html`.
