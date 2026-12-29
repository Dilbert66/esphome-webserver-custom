#!/bin/sh
# Copies a built page to the website folder: deploy.sh general|dsc|vista|v2
# Set JS_FILES_DIR if your copy of dilbert66.github.io is somewhere else.
case "$1" in
  general) file=www_v3.js ;;
  dsc) file=www_v3_dsc.js ;;
  vista) file=www_v3_vista.js ;;
  v2) file=www.js ;;
  *) echo "Usage: $0 general|dsc|vista|v2" >&2; exit 1 ;;
esac
cp "$(dirname "$0")/../_static/$1/$file" "${JS_FILES_DIR:-$HOME/dev/dilbert66.github.io/js_files}/$file"
