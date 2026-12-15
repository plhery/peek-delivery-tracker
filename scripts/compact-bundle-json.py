"""Strips the whitespace from the JSON files a target copied into its bundle, as the target's last build step.

The sources stay readable for people and for the Android build, which syncs them; the app reads the same values from
smaller files. Each file's tokens are kept byte for byte, and a file whose values would change fails the build. Shop
files keep their bytes as they are, signatures included.
"""
import json
import os
import re
import sys

WHITESPACE_OUTSIDE_STRINGS = re.compile(r'"(?:[^"\\]|\\.)*"|[ \t\r\n]+')


def compact(text):
    return WHITESPACE_OUTSIDE_STRINGS.sub(lambda match: match.group(0) if match.group(0)[0] == '"' else '', text)


def main(folder):
    for name in sorted(os.listdir(folder)):
        if not name.endswith('.json') or name.startswith('Shop'):
            continue
        path = os.path.join(folder, name)
        with open(path, encoding='utf-8') as file:
            text = file.read()
        smaller = compact(text)
        if smaller == text:
            continue
        if json.loads(smaller) != json.loads(text):
            sys.exit(f'error: compacting {name} would change its values')
        # A new file, never the copied one written in place, which may share its storage with the source.
        partial = path + '.compacting'
        with open(partial, 'w', encoding='utf-8') as file:
            file.write(smaller)
        os.replace(partial, path)


if __name__ == '__main__':
    main(sys.argv[1])
