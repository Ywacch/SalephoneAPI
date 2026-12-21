# SalephoneAPI

API for Salephone smartphone market data, plus a self-contained product showcase.

## Product showcase

The original local listing dataset is not available in this repository. The `showcase/` app is a polished frontend demo that uses **realistic synthetic fixtures**. It is not live market data.

![Salephone showcase with synthetic listings, price comparison, and pipeline context](docs/showcase.png)

The demo covers:

- Marketplace-style listings for specific phones and storage sizes
- Cross-source price comparison and a suggested list price
- Synthetic 12-week price trends
- Ingestion and API context, with a link to the collector

Open it locally:

```bash
python3 -m http.server 4173 --directory showcase
```

Then visit [http://localhost:4173](http://localhost:4173).

Data collection lives in [smartphone_datagrabber](https://github.com/Ywacch/smartphone_datagrabber). Sibling Salephone application repositories stay private; this public repo is the API plus the labeled showcase.

## API

Warning: some tests may fail due to differences in test and production database (being fixed)

Application requires the following environment variables for database functionality. I.E Create an env file (i.e `.env`) in the main project folder:
- POSTGRES_USER: database user
- POSTGRES_PASSWORD: database password
- db_host: name of the postgres container `db`
- salephone_dbname: database name
- http_user: username for dashboard access
- http_pass: password for dashboard access
- api_route: name of url for api to route
- REDIS_PASSWORD: password for connecting to redis cache

In `traefik.toml` (near the bottom) enter your email in the email field

In `db_scripts/salephone.sql` add the `create subscription` code which creates the subscription to the master database

```bash
docker compose --env-file .env up -d
```
