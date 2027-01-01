# Eskala brand files

Files to upload by hand. Nothing in this folder is published with the website.

| Folder | What |
| --- | --- |
| `logos/` | Logo, symbol and app icon of Eskala, plus the logo and icon of each product |
| `social/` | Images for each network, at the size in the file name |
| `generate-social.mjs` | Renders `social/` from the website's own hill and logos: `node brand/generate-social.mjs [name filter]` |

## Which product logo

| Where | File | Reads |
| --- | --- | --- |
| Inside the product (sidebar, header, login) | `logos/cash-logo-*` | Cash |
| Outside it (website, social networks, share images, emails, stores) | `logos/eskala-cash-logo-*` | Eskala Cash |
| Small square spots (favicon, app icon) | `logos/eskala-cash-icon` | Icon only |

`-dark` is for dark backgrounds and `-light` for light ones.

## Which profile picture

If the account speaks as a person, use the photo. If it only holds products, use the symbol. Never put both in one avatar.

| Account | Picture | Cover |
| --- | --- | --- |
| LinkedIn (personal) | `profile/elmer-photo-1080` | `linkedin/personal-cover-1584x396` |
| TikTok `@eskaladev` | `profile/elmer-photo-1080` | `tiktok/profile-cover-1500x1000` (mobile app only); `tiktok/video-cover-base-1080x1920` is the base for video covers |
| GitHub `elmerjacobo97` | `profile/elmer-photo-1080` | `assets/hero-{dark,light}.svg` in the `elmerjacobo97/elmerjacobo97` repository |
| GitHub `eskaladev` | `profile/eskala-symbol-1080` | `github/repo-social-preview-1280x640` in each public repository |
| YouTube, Instagram, X | `profile/elmer-photo-1080` | `youtube/`, `instagram/`, `x/` |
| WhatsApp | `profile/elmer-photo-1080` | None |
| Facebook page, LinkedIn page (only if created) | `profile/eskala-symbol-1080` | `facebook/`, `linkedin/company-cover-1512x256` |
