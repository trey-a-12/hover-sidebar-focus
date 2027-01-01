# Hover Sidebar Focus

This is a desktop-only plugin for [Obsidian](https://obsidian.md). With the toggle enabled, the left and right sidebars (when unpinned) will show hover overlays upon coming into edge trigger range with the mouse, not moving the note contents in the process.

By default, the tab bar, status bar, and breadcrumbs are hidden when both sidebars are collapsed, and sidebar hover is enabled; these can be changed in the plugin settings. The ribbon, if enabled, is unaffected and remains at the window edge.

| ![Left sidebar hover](Assets/hover-sidebar-focus_left_sidebar.png) | ![Right sidebar hover](Assets/hover-sidebar-focus_right_sidebar.png) |
| - | - |
| Left Sidebar | Right Sidebar |

Demo Video:

![Hover Sidebar Focus Demo](Assets/hover-sidebar-focus_demo.gif)

## Customizations

The following options can be customized via sliders in the Hover Sidebar Focus settings tab:

- Hover edge trigger range (px)
- Hover invoke delay (minimum time the cursor must remain in the edge range before opening)
- Linger duration before closing (ms)
- Animation speed (ms)
- Left and right hover sidebar width, respectively (px)

A keyboard shortcut to expand/collapse both sidebars can also be assigned in the Obsidian "Hotkeys" tab of Settings, under the name "Hover Sidebar Focus: Expand/Collapse both sidebars". It can also be invoked via the Command Palette. Customizations are stored in a `data.json` file within the plugin folder.

![Left sidebar hover](Assets/hover-sidebar-focus_settings.png)

### Visibility Options

The following visibility options only take effect when both sidebars are collapsed, and their toggles are enabled in the Hover Sidebar Focus settings tab:

- Tab bar (hidden until at least one sidebar is pinned)
- Status bar (hover reveal at bottom of the screen)
- Breadcrumbs and active file (hover reveal)

## Installation Methods

- Via the Community Plugins tab within the Obsidian app (preferred)
- The official Obsidian Community site: [Obsidian Plugins - Hover Sidebar Focus](https://community.obsidian.md/plugins/hover-sidebar-focus)
- Manually from GitHub releases, by copying a release to your `plugins` folder
    - By default: `.obsidian/plugins/obsidian-hover-sidebar-focus`

---

## This Plugin Works Well With

Most sidebar plugins should work well with this one, but below are a select few that I use/have personally used with Hover Sidebar Focus. I can't promise everything will be 100% compatible, but if you run across an issue, [submit a bug report](https://github.com/trey-a-12/hover-sidebar-focus/issues/new) and I'll give it a look. _I have no affiliation with these plugins, but love them anyway and think they're worth checking out for plugin synergies!_

- [Hide Sidebars on Window Resize](https://community.obsidian.md/plugins/obsidian-hide-sidebars-when-narrow) by [nomarcub](https://community.obsidian.md/plugins/obsidian-hide-sidebars-when-narrow)
- Vertical Tabs plugins such as [Vertical Tabs Lite](https://community.obsidian.md/plugins/vertical-tabs-lite) by [sumi-1124](https://community.obsidian.md/users/sumi-1124)
- Alternative file navigators such as [Notebook Navigator](https://community.obsidian.md/plugins/notebook-navigator) by [johansan](https://community.obsidian.md/users/johansan) and [Lynx](https://community.obsidian.md/plugins/lynx) by [wocerwalker](https://community.obsidian.md/users/wockerwalker) (also shown in demo assets)
    - I recommend increasing the hover sidebar width to use with these plugins if you want to see their folder and file panes at the same time, or you can make it narrow to only show one pane at a time in the hover overlay!
- This plugin has 0% dependency on [Style Settings](https://community.obsidian.md/plugins/obsidian-style-settings), and does not interact or interfere with it in any way.

## Development

The [Google](https://google.org) [Gemini AI](https://gemini.google.com) was used in the creation and editing of this plugin, though all testing and features were proposed, tested, and verified manually by [a real human](https://github.com/trey-a-12) on a real device (Apple M4 MacBook Air), as was the writing of this README.

## Credits

This plugin was directly inspired by the [Baseline](https://github.com/svnaxis/obsidian-baseline) and [Cupertino](https://github.com/svnaxis/obsidian-cupertino) themes by [svnaxis](https://github.com/svnaxis), though no code was used from either. The Focus mode of those themes takes precedence over this plugin if both are used simutaneously.

The [Arc](https://arc.net/) browser name and trademark belongs to the [The Browser Company](https://www.thebrowser.company/), and the [Zen Browser](https://zen-browser.app/) name and trademark to the [Zen Team](https://zen-browser.app/about/).

The [Prismatica](https://community.obsidian.md/themes/prismatica) theme by [br1ghtburn](https://community.obsidian.md/users/br1ghtburn) was used for the making of the demo video (though this plugin has been tested with others, including the Default with no other plugins).

## License

Standard [MIT license](LICENSE).

## Changelog

- Release [1.0.1](https://github.com/trey-a-12/hover-sidebar-focus/releases/tag/1.0.1) (2027-01-01):
    - Updated `main.js`
    - Added the ability to "Toggle hide tab bar" via Command Palette and/or a Hotkey
- Release [1.0.0](https://github.com/trey-a-12/hover-sidebar-focus/releases/tag/1.0.0) (2026-12-29):
    - Initial release.
