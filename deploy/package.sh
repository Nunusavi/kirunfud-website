#!/bin/sh
set -eu
folder=$(node deploy/build.mjs)
php -l "$folder/inquiry.php"
(
  cd "$folder"
  zip -q -r ../"$(basename "$folder")".zip .
)
mv "$folder.zip" dist/krinfud-cpanel.zip
rm -r "$folder"
echo "Created dist/krinfud-cpanel.zip"
