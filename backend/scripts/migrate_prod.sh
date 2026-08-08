#!/bin/sh
set -eu

python manage.py migrate
python manage.py collectstatic --noinput
python manage.py initial_setup
