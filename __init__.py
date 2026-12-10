"""
ComfyUI-Mykee-TabStyler

Frontend-only extension that restyles the workflow tabs in the ComfyUI top bar
(font family, size, weight, padding, minimum width, tab shrinking mode,
space saving, active/inactive tab colors).

This package intentionally registers no nodes, no HTTP routes and touches no
files on the server. It only serves the static JavaScript in ./web.
"""

WEB_DIRECTORY = "./web"

NODE_CLASS_MAPPINGS = {}
NODE_DISPLAY_NAME_MAPPINGS = {}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
