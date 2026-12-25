#!/bin/sh
set -eu
folder=$(node deploy/build.mjs)
php -l "$folder/inquiry.php"
(
  cd "$folder"
  zip -q -r ../"$(basename "$folder")".zip .
)
# Publish the same files for Git checkouts and manual ZIP uploads.
cp -R "$folder"/. .
mv "$folder.zip" dist/krinfud-cpanel.zip
rm -r "$folder"
echo "Updated site root and dist/krinfud-cpanel.zip"
