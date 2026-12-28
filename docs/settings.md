# Settings

Use long CLI flags such as `--themeColor` or the corresponding JavaScript property. Pass lists as space-separated values on the CLI and arrays in JavaScript.

| Option | Default | Purpose |
| --- | --- | --- |
| input, -i | assets/favicon.png | Source image path |
| output, -o | img/favicons | Directory on disk |
| destination, -d | Same as output | Public path for generated links, for example icons when output is public/icons |
| url | Empty | Optional origin, for example https://example.com |
| sets | All | android, appleIcon, appleStartup, coast, favicons, firefox, windows, yandex |
| meta | Matching sets | android, firefox, windows, yandex, or none on its own |
| color, -c | white | Manifest background and tile color |
| themeColor | white | Browser theme color |
| appleStatusBarStyle | default | Apple status bar style |
| appName | Empty | Display name in manifests and HTML |
| appDescription | Empty | Application description |
| appDeveloper | Empty | Developer name in the Firefox manifest |
| appDeveloperUrl | Empty | Developer link in the Firefox manifest |
| logging | Normal | silent, inline, minimal or debug |
| debug | false | Print resolved settings unless silent |

Empty arrays select the defaults. Metadata is limited to the chosen icon sets, so `--sets favicons` generates no Android manifest. Use `--meta none` to skip all metadata. Set `destination` explicitly if the disk path is absolute.
