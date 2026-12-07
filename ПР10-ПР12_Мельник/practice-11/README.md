# ПР11. База данных PostgreSQL

Создание роли и базы (один раз, под postgres):

    CREATE ROLE tip_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
    \password tip_app
    CREATE DATABASE tip_tasks OWNER tip_app ENCODING 'UTF8' TEMPLATE template0;

Из папки practice-11:

    psql -X -h 127.0.0.1 -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -1 -f sql/01_schema.sql
    psql -X -h 127.0.0.1 -U tip_app -d tip_tasks -v ON_ERROR_STOP=1 -1 -f sql/02_seed.sql
    psql -X -h 127.0.0.1 -U tip_app -d tip_tasks -f sql/03_queries.sql
    psql -X -h 127.0.0.1 -U tip_app -d tip_tasks -f sql/04_variant.sql
    psql -X -h 127.0.0.1 -U tip_app -d tip_tasks -f examples/transaction.sql

04_variant.sql содержит вариант 1, все восемь вариантов — в variants_all.sql.
