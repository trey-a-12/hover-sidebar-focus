# Hover Sidebar Focus

This is a plugin for [Obsidian](https://obsidian.md). With the toggle enabled, the left and right sidebars (when unpinned) will show hover overlays upon coming into edge trigger range with the mouse, not moving the note contents in the process.

By default, the tab bar, status bar, and breadcrumbs are hidden when both sidebars are collapsed, and sidebar hover is enabled; these can be changed in the plugin settings. The ribbon, if enabled, is unaffected and remains at the window edge.

| <img width="1440" height="904" alt="Hover Sidebar Focus - Left Sidebar" src="https://github.com/user-attachments/assets/5abe9955-fb42-4e66-a1c7-965f1e64ac81" /> | <img width="1440" height="904" alt="Hover Sidebar Focus - Right Sidebar" src="https://github.com/user-attachments/assets/e4f92b6c-1bc5-442b-b782-4f82b12124a2" /> |
| - | - |
| Left Sidebar | Right Sidebar |

> Demo Video:
> https://github.com/user-attachments/assets/1e0fe69d-8bcc-4c2d-8ffa-73557b54b09c

## Customizations

The following options can be customized via sliders in the Hover Sidebar Focus settings tab:

- Hover edge trigger range (px)
- Hover invoke delay (minimum time the cursor must remain in the edge range before opening)
- Linger duration before closing (ms)
- Animation speed (ms)
- Left and right hover sidebar width, respectively (px)

A keyboard shortcut to expand/collapse both sidebars can also be assigned in the Obsidian "Hotkeys" tab of Settings, under the name "Hover Sidebar Focus: Expand/Collapse both sidebars". It can also be invoked via the Command Palette.

<img width="1440" height="904" alt="Hover Sidebar Focus - Settings Tab" src="https://github.com/user-attachments/assets/c36f6973-6819-4384-aacd-7b56a63fc5bb" />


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

- [Hide Sidebars on Window Resize]([url](https://community.obsidian.md/plugins/obsidian-hide-sidebars-when-narrow)) by [nomarcub](https://community.obsidian.md/plugins/obsidian-hide-sidebars-when-narrow)
    - _No affiliation; I just use this one in my setups as well!_
- This plugin has 0% dependency on [Style Settings](https://community.obsidian.md/plugins/obsidian-style-settings), and does not interact or interfere with it in any way.

## Development

The [Google](https://google.org) [Gemini AI](gemini.google.com) was used in the creation and editing of this plugin, though all testing and features were proposed, tested, and verified manually by [a real human](https://github.com/trey-a-12) on a real device (Apple M4 MacBook Air), as was the writing of this README.

## Credits

This plugin was directly inspired by the [Baseline](https://github.com/svnaxis/obsidian-baseline) and [Cupertino](https://github.com/svnaxis/obsidian-cupertino) themes by [svnaxis](https://github.com/svnaxis), though no code was used from either. The Focus mode of those themes takes precedence over this plugin if both are used simutaneously.

The [Arc](https://arc.net/) browser name and trademark belongs to the [The Browser Company](https://www.thebrowser.company/), and the [Zen Browser](https://zen-browser.app/) name and trademark to the [Zen Team](https://zen-browser.app/about/).

The [Prismatica](https://community.obsidian.md/themes/prismatica) theme by [br1ghtburn](https://community.obsidian.md/users/br1ghtburn) was used for the making of the demo video (though this plugin has been tested with others, including the Default with no other plugins).

## License

Standard MIT license.
