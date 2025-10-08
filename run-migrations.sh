#!/bin/bash
set -e

echo "Running migrations..."
for file in $(ls migrations/*_up.sql | sort); do
  echo "Applying $file"
  psql "$DATABASE_URL" -f "$file"
done
echo "Migrations finished"
