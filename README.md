# ComfyUI-Mykee-TabStyler

A frontend-only ComfyUI extension that makes the workflow tabs in the top bar readable again.
You can change the font, the spacing and the sizing of the tabs, and decide how they behave when many workflows are open.

No nodes, no server routes, no file access. Everything happens in the browser through ComfyUI's own Settings panel, and changes apply live.

## Installation

### Option 1: ComfyUI-Manager / Comfy Registry

Search for **Mykee Tab Styler** in ComfyUI-Manager and install it, or use the Comfy CLI:

```bash
comfy node install comfyui-mykee-tabstyler
```

### Option 2: git clone

Open a terminal in your `ComfyUI/custom_nodes/` folder and run:

```bash
git clone https://github.com/Mykeehu/ComfyUI-Mykee-TabStyler.git
```

To update later:

```bash
cd ComfyUI-Mykee-TabStyler
git pull
```

### Option 3: manual download

Download the repository as a ZIP (**Code → Download ZIP**) and extract it into `ComfyUI/custom_nodes/`.
GitHub names the extracted folder `ComfyUI-Mykee-TabStyler-main`; you can rename it to `ComfyUI-Mykee-TabStyler`.
Make sure that `__init__.py` sits directly inside that folder, not one level deeper.

Restart ComfyUI after installing. No Python dependencies are needed.
Settings are under **Settings → Mykee Tab Styler**.

## Settings

| Section | Setting | Default |
|---|---|---|
| General | Enable tab styling | on |
| General | Reset all to defaults (switches itself back off) | off |
| Font | Font family (presets or Custom) | ComfyUI default |
| Font | Custom font family | empty |
| Font | Font size (px) | 13 |
| Font | Font weight | Normal (400) |
| Sizing | Tab shrinking: *shrink to minimum width, then scroll* / *never shrink, scroll only* | shrink |
| Sizing | Tab minimum width (px) | 90 |
| Sizing | Label maximum width (px, 0 = unlimited) | 220 |
| Spacing | Horizontal / vertical padding (px) | 6 / 4 |
| Spacing | Gap between icons and label (px) | 4 |
| Spacing | Space saving: hide empty status icon slot | on |
| Spacing | Space saving: close button overlays inactive tabs | on |
| Colors | Bold label on active tab | off |
| Colors | Accent underline on active tab + accent color | off |
| Colors | Inactive tab text color | default |

### Space saving

By default a squeezed tab spends most of its width on padding, an empty status icon slot and reserved space for the close button.
With space saving on, the empty status slot disappears.
Inactive tabs also stop reserving room for the close button: on hover it appears over the end of the label, which fades out under it.
Tabs with unsaved changes keep the reserved space, because the unsaved dot sits there.

## Compatibility

Written for and checked against the ComfyUI frontend 1.61.13 and 1.62.0 tab markup.
Future frontend versions may change the markup. If the tabs stop reacting to the settings, turn the extension off and report the frontend version.

## Credits

The code of this extension was written by Claude (Anthropic's AI assistant), based on the ideas, design and testing of Mykee.

## Security

The extension only writes a `<style>` element using `textContent`.
All values are validated before they reach CSS. Numbers are clamped to their range and combo values must match a known option.
Colors must be strict hex values, and custom font names may only contain letters, digits, spaces, `-` and `_`.
