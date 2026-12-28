# Changelog

Every release lists the icons that were added, renamed, removed, redrawn or moved to another category since the release before.

## 5.7.0

Clothing and Education become categories of their own, with dresses, jackets, shoes and sunglasses on one side and chalkboards, an abacus and a drafting compass on the other. The marks of AI providers join the brands, like `anthropic`, `openai`, `google-gemini` and `mcp`, for model pickers and account pages. Pentagon, square and diamond get the signs and progress steps circle already has, and bell, heart, star, clock, alarm, tag and shopping bag get the missing states. There are also image effects like `background-blur`, `inner-shadow` and three more gradients, borders per side, more food, household and weather, and people from `user-tie` to `user-graduate`.

In Fill, calendars, windows, packages, archives and clipboards are now filled completely instead of only at their header or clip, and so are `exit`, `import`, `export`, `megaphone`, `rotate-left` and `rotate-right`. Every shield rises to a point at the top, key and globe sit closer to their corner badges, and `star-half`, `houses`, `building-1`, `building-3`, `security-camera` and `file-braces` round their last sharp corners. `tally-1` is now an alias of `divider` and `cloud-sync-corner-alt` one of `cloud-sync-corner`, so both names keep working.

The CLI and the MCP server also find icons by purpose: `add to cart` or `turn off wifi` list the icons that fit as suggestions, apart from the real matches. `x` and `slash` in a search find the `close` and `off` icons.

`npx @coolicons/cli shadcn src` previews a switch from Lucide in a React or shadcn/ui project as a diff and leaves your files alone. Add `--write` to apply it. It covers 227 reviewed names with their aliases and types, and uncertain icons stay on Lucide.

The MCP server supports MCP 2026-07-28 over stdio next to older clients, takes up to 20 searches of up to 64 characters each per call and suggests close names faster.

2,340 icons with 15 aliases in 35 categories.

### New

`abacus`, `agent-edit-corner`, `agent-minus-corner`, `agent-search-corner`, `alarm-check`, `alarm-minus`, `alarm-plus`, `american-football`, `anthropic`, `background-blur`, `badge-4k`, `badge-hd`, `balloon`, `banana`, `battery-warning`, `bell-close`, `bell-minus`, `bell-plus`, `bell-snooze`, `blender`, `bluetooth-connected`, `bluetooth-off`, `blur`, `bomb`, `bookmark-close`, `border-bottom`, `border-horizontal`, `border-left`, `border-none`, `border-right`, `border-top`, `border-vertical`, `bottle`, `bread`, `bring-to-front`, `bucket`, `bug-off`, `bulb-off`, `calendar-download`, `calendar-download-corner`, `calendar-heart`, `calendar-star`, `calendar-upload`, `calendar-upload-corner`, `calendar-user`, `camera-switch`, `candy`, `cap`, `captions-off`, `chair`, `chalkboard`, `chalkboard-text`, `chalkboard-user`, `chat-lock-corner`, `chat-star`, `chat-star-corner`, `cheese`, `cherry`, `cigarette`, `cigarette-off`, `circle-dashed-user`, `circle-hand`, `circle-lock`, `circle-progress-full`, `claude`, `cloche`, `clock-minus`, `clock-plus`, `cloud-code`, `cloud-drizzle`, `cloud-hail`, `cloud-lock-corner`, `cloud-moon-rain`, `cloud-network`, `cloud-settings-corner`, `cloud-sun-rain`, `clouds`, `copyright`, `credit-card-lock-corner`, `credit-card-off`, `credit-card-settings-corner`, `cursor-logo`, `deepseek`, `desk-lamp`, `diamond-dashed`, `diamond-dashed-check`, `diamond-dashed-close`, `diamond-dashed-minus`, `diamond-dashed-plus`, `diamond-dotted`, `diamond-progress-full`, `diamond-progress-half`, `diamond-progress-quarter`, `diamond-progress-three-quarter`, `donut`, `donut-bite`, `door-open`, `drafting-compass`, `dress`, `elevator`, `escalator`, `face-mask`, `file-diff`, `file-link-corner`, `file-user`, `fire-truck`, `flag-off`, `floor-lamp`, `folder-archive`, `folder-link-corner`, `folder-off`, `folder-shield`, `folder-shield-corner`, `folder-user`, `forklift`, `github-copilot`, `glasses`, `globe-settings-corner`, `google-gemini`, `gradient`, `gradient-angular`, `gradient-diamond`, `gradient-radial`, `grok`, `guitar`, `hand-truck`, `hanger`, `hat`, `hdr`, `headphones-off`, `headset-off`, `heart-broken`, `heart-check`, `heart-close`, `heart-minus`, `heart-plus`, `high-heel`, `hospital-bed`, `house-alt-5`, `house-heart`, `hugging-face`, `hurricane`, `inner-shadow`, `jacket`, `keyboard-off`, `layers-minus`, `layers-plus`, `lectern`, `locate-off`, `lungs`, `mail-lock-corner`, `man`, `map-pin-star`, `map-pin-star-corner`, `mcp`, `meeting-table`, `meta`, `milk`, `minus-large`, `mistral`, `mobile-lock-corner`, `mobile-settings-corner`, `monitor-lock-corner`, `monitor-settings-corner`, `network-mesh`, `network-user`, `ollama`, `openai`, `openrouter`, `panel-bottom-close`, `panel-bottom-open`, `panel-top-close`, `panel-top-open`, `pants`, `parentheses`, `password`, `pencil-off`, `pentagon`, `pentagon-check`, `pentagon-close`, `pentagon-help`, `pentagon-info`, `pentagon-minus`, `pentagon-plus`, `pentagon-warning`, `perplexity`, `phone-check`, `phone-minus`, `piano`, `plane-off`, `plus-large`, `printer-off`, `projector`, `registered`, `restroom`, `ring`, `rotate-device`, `ruler-triangle`, `satellite`, `scan-qr-code`, `scan-user`, `section-sign`, `send-to-back`, `shield-search`, `shoe`, `shopping-bag-check`, `shopping-bag-close`, `shopping-bag-heart`, `shopping-bag-minus`, `shopping-bag-plus`, `shorts`, `skateboard`, `skirt`, `soap`, `soap-dispenser`, `sock`, `sort-0-9`, `sort-9-0`, `spinner-dashed`, `spinner-ring`, `square-dashed-user`, `square-dotted`, `square-lock`, `square-pause`, `square-play`, `square-progress-full`, `square-progress-half`, `square-progress-quarter`, `square-progress-three-quarter`, `square-slash`, `star-check`, `star-close`, `star-minus`, `star-plus`, `steak`, `steering-wheel`, `sunglasses`, `table-tennis`, `tag-check`, `tag-close`, `tag-off`, `thermometer-sun`, `tie`, `tools`, `trademark`, `user-chat`, `user-graduate`, `user-heart-corner`, `user-tie`, `users-chat`, `users-minus-corner`, `users-plus-corner`, `video-plus`, `volleyball`, `webcam-off`, `woman`

### Redrawn

- In fill: `archive-restore`, `clipboard`, `clipboard-check`, `clipboard-check-corner`, `clipboard-close`, `clipboard-close-corner`, `clipboard-edit`, `clipboard-edit-corner`, `clipboard-list`, `clipboard-minus`, `clipboard-minus-corner`, `clipboard-plus`, `clipboard-plus-corner`, `clipboard-search`, `clipboard-search-corner`, `clipboard-warning`, `clipboard-warning-corner`, `package-check-corner`, `package-close-corner`, `package-download-corner`, `package-edit-corner`, `package-minus-corner`, `package-plus-corner`, `package-return-corner`, `package-search-corner`, `package-tracking-corner`, `package-upload-corner`, `package-warning-corner`, `paste`, `window-check-corner`, `window-close-corner`, `window-edit-corner`, `window-lock-corner`, `window-minus-corner`, `window-plus-corner`, `window-search-corner`, `window-settings-corner`, `window-sync-corner`, `window-warning-corner`
- In all five styles: `building-3`, `cloud-rain`, `cloud-sync-corner-alt`, `drop-shadow`, `file-braces`, `file-shield`, `file-shield-corner`, `globe-check-corner`, `globe-close-corner`, `globe-lock-corner`, `globe-search-corner`, `house-shield`, `house-shield-corner`, `key-check-corner`, `key-clock-corner`, `key-close-corner`, `key-plus-corner`, `key-sync-corner`, `police-station-alt`, `security-camera`, `shield`, `shield-check`, `shield-close`, `shield-help`, `shield-info`, `shield-lock`, `shield-minus`, `shield-off`, `shield-plus`, `shield-sparkle`, `shield-user`, `shield-warning`, `shopping-bag`, `star-half`
- In duotone, fill, bulk: `export`, `import`, `megaphone`, `notebook`, `package-check`, `package-close`, `package-download`, `package-edit`, `package-minus`, `package-plus`, `package-search`, `package-upload`, `package-warning`, `window`, `window-check`, `window-close`, `window-code`, `window-edit`, `window-minus`, `window-plus`, `window-search`, `window-terminal`, `window-warning`
- In fill, bulk: `archive`, `calendar`, `calendar-check`, `calendar-close`, `calendar-days`, `calendar-dot`, `calendar-edit`, `calendar-event`, `calendar-minus`, `calendar-off`, `calendar-plus`, `calendar-search`, `calendar-text`, `calendar-warning`, `calendar-week`, `exit`, `external-link-alt`, `note-edit`, `rotate-left`, `rotate-right`
- In line, duocolor, duotone, fill: `building-1`, `houses`
- In line, duocolor, duotone: `agent-clock-corner`
- In duotone, fill: `package`

### Category changed

- `backpack` moved from Science to Education
- `certificate` moved from Science to Education
- `graduation-cap` moved from Science to Education
- `library` moved from Science to Education
- `pencil-ruler` moved from Science to Education
- `school` moved from Science to Education
- `shirt` moved from Commerce to Clothing

## 5.6.0

Every common file type gets its own icon, from documents, sheets and slides to images, audio, video and code like `file-ts`, `file-py` and `file-rs`, with folders for images, music and video. Outdoor and camping brings hiking, climbing, skiing, surfing and rowing, cabins, a motorhome, a roof tent, lakes, rivers and trees, and coding agents get `agents` and agent states from `agent-check-corner` to `agent-warning-corner`. There are also keys with states, compass directions, gauges, inboxes, layout boards, rollout and rollback, a sauna and a hot tub.

Corner badges now cut into their icon along their own outline, with 2 px of air as the rule. Shapes drawn as one single form, like `house`, `heart` and `folder`, get a full outline over the tone in Bulk, so they no longer look disabled next to the others. In Fill, objects drawn with open lines, like `share`, `log-in` and `gauge`, get their own filled surface. Corners at an angle get the same rounding as square ones, and the pencil in edit signs has the rounded head of `pencil`.

`@coolicons/react/meta` and `@coolicons/vue/meta` list every name with its category, aliases and search keywords as plain data without React or Vue, for build scripts, lint rules and agents. `fillIsLine` marks the names where Fill draws the same lines as Line, like arrows and checks. The readme now says how wide the stroke draws at 12 and 16 px.

Search in the CLI and the MCP server ranks whole words first, so `plan` finds `floor-plan` before `plane`, and a name with hyphens like `phone-forward` finds its icon by its parts, the same search as on coolicons.cool. When an icon is missing, the MCP server and the skill help your agent draft one icon request for all the gaps, which you review before posting.

2,084 icons with 13 aliases in 33 categories.

### New

`agent-check-corner`, `agent-clock-corner`, `agent-close-corner`, `agent-pause-corner`, `agent-plus-corner`, `agent-sync-corner`, `agent-warning-corner`, `agents`, `arrow-big-turn-up-left`, `arrow-big-turn-up-right`, `arrow-scatter`, `bike-mountain`, `bike-rider`, `blockquote-alt`, `building-5`, `building-arch`, `building-tree`, `cabin`, `cabin-alt`, `calendar-dot-corner`, `car-roof-tent`, `cards`, `chat-zap`, `chat-zap-corner`, `check-small`, `circle-dotted`, `circle-parking`, `circle-reload`, `circle-skip-back`, `circle-skip-forward`, `climbing`, `code-alt`, `coins-stack`, `compass-down`, `compass-down-left`, `compass-down-right`, `compass-left`, `compass-right`, `compass-up`, `compass-up-left`, `compass-up-right`, `concierge-bell`, `cursor-click-alt`, `dot`, `expand-alt`, `eye-closed`, `face-smile-beam`, `file-braces`, `file-c`, `file-chart`, `file-cpp`, `file-cs`, `file-css`, `file-csv`, `file-currency-euro`, `file-doc`, `file-env`, `file-gif`, `file-go`, `file-html`, `file-image`, `file-jpg`, `file-js`, `file-jsx`, `file-md`, `file-mdx`, `file-mov`, `file-mp3`, `file-mp4`, `file-music-note`, `file-pdf`, `file-php`, `file-play`, `file-png`, `file-ppt`, `file-presentation`, `file-py`, `file-rb`, `file-rs`, `file-sh`, `file-sql`, `file-svg`, `file-ts`, `file-tsx`, `file-txt`, `file-vector`, `file-vue`, `file-wav`, `file-waveform`, `file-xls`, `file-xml`, `file-yml`, `file-zip`, `flag-check`, `folder-image`, `folder-music-note`, `folder-play`, `gauge-high`, `gauge-low`, `gauge-medium`, `gift-card`, `globe-check-corner`, `globe-close-corner`, `globe-stand`, `grass`, `grill`, `hand-pointer-click`, `hiking`, `hot-tub`, `house-circle`, `house-square`, `inbox-download`, `inbox-upload`, `inboxes`, `key-check-corner`, `key-clock-corner`, `key-close-corner`, `key-off`, `key-plus-corner`, `keyframes-alt`, `lake`, `laurel-wreath`, `layout-board`, `layout-board-split`, `list-close`, `lotus`, `mail-dots`, `map-map-pin-corner`, `minus-small`, `mobile-chat-corner`, `mobile-chat-corner-top-right`, `motorhome`, `network-hub`, `parallel`, `pinwheel`, `playground`, `plus-small`, `propeller`, `river`, `rollback`, `rollout`, `rowing`, `ruler-measure`, `sauna`, `shadow`, `shrink-alt`, `skiing`, `solar-panel-sun`, `spinner-track`, `square-dashed-square-top-right-arrow-up-right`, `square-dashed-terminal`, `square-hash`, `square-number-0`, `square-text`, `squares-plus`, `surfing`, `tent-tree`, `towel`, `trees`, `user-link-corner`, `user-off`, `van`, `walking`, `waste-water`, `wave-sine-line`, `wheat`

### Redrawn

- In all five styles: `agent`, `autoplay`, `award`, `bank`, `broom`, `calendar-check-corner`, `calendar-clock-corner`, `calendar-close-corner`, `calendar-edit`, `calendar-edit-corner`, `calendar-lock-corner`, `calendar-minus-corner`, `calendar-phone-corner`, `calendar-plus-corner`, `calendar-search`, `calendar-search-corner`, `calendar-settings-corner`, `calendar-sparkle-corner`, `calendar-sync-corner`, `calendar-warning-corner`, `car`, `car-electric`, `caret-down`, `caret-left`, `caret-right`, `caret-up`, `caret-up-down`, `cassette`, `chapters`, `chart-burndown`, `chart-combo`, `chart-line-multi`, `chart-sparkline`, `chat-check-corner`, `chat-circle-check-corner`, `chat-circle-close-corner`, `chat-circle-edit`, `chat-circle-edit-corner`, `chat-circle-heart-corner`, `chat-circle-help`, `chat-circle-help-corner`, `chat-circle-minus-corner`, `chat-circle-plus-corner`, `chat-circle-search`, `chat-circle-search-corner`, `chat-circle-share-corner`, `chat-circle-warning`, `chat-circle-warning-corner`, `chat-close-corner`, `chat-edit`, `chat-edit-corner`, `chat-heart-corner`, `chat-help-corner`, `chat-minus-corner`, `chat-plus-corner`, `chat-search`, `chat-search-corner`, `chat-settings-corner`, `chat-share-corner`, `chat-sparkle-corner`, `chat-warning-corner`, `clipboard-check-corner`, `clipboard-close-corner`, `clipboard-edit`, `clipboard-edit-corner`, `clipboard-minus-corner`, `clipboard-plus-corner`, `clipboard-search`, `clipboard-search-corner`, `clipboard-warning-corner`, `clock-edit`, `cloud-check-corner`, `cloud-close-corner`, `cloud-download-corner`, `cloud-edit`, `cloud-edit-corner`, `cloud-minus-corner`, `cloud-plus-corner`, `cloud-search`, `cloud-search-corner`, `cloud-sync-corner`, `cloud-upload-corner`, `cloud-warning-corner`, `courthouse`, `credit-card-check-corner`, `credit-card-clock-corner`, `credit-card-close-corner`, `credit-card-edit-corner`, `credit-card-minus-corner`, `credit-card-plus-corner`, `credit-card-return-corner`, `credit-card-search-corner`, `credit-card-sync-corner`, `credit-card-warning-corner`, `cursor-click`, `cursor-not-allowed`, `cursor-sparkle`, `database-backup-corner`, `database-check-corner`, `database-close-corner`, `database-edit-corner`, `database-lock-corner`, `database-minus-corner`, `database-plus-corner`, `database-restore-corner`, `database-search-corner`, `database-settings-corner`, `database-share-corner`, `database-sync-corner`, `database-warning-corner`, `database-zap-corner`, `engine`, `excavator`, `ferry`, `file-check-corner`, `file-clock-corner`, `file-close-corner`, `file-download-corner`, `file-edit`, `file-edit-corner`, `file-help-corner`, `file-lock-corner`, `file-minus-corner`, `file-pause-corner`, `file-percent-corner`, `file-phone-corner`, `file-pin-corner`, `file-plus-corner`, `file-search`, `file-search-corner`, `file-settings-corner`, `file-share-corner`, `file-shield-corner`, `file-sparkle-corner`, `file-star-corner`, `file-sync-corner`, `file-upload-corner`, `file-warning-corner`, `file-zap-corner`, `filter`, `filter-off`, `flame-map-pin-corner`, `folder-check-corner`, `folder-clock-corner`, `folder-close-corner`, `folder-download-corner`, `folder-edit`, `folder-edit-corner`, `folder-help-corner`, `folder-lock-corner`, `folder-minus-corner`, `folder-pause-corner`, `folder-pin-corner`, `folder-plus-corner`, `folder-search`, `folder-search-corner`, `folder-settings-corner`, `folder-share-corner`, `folder-sparkle-corner`, `folder-star-corner`, `folder-sync-corner`, `folder-upload-corner`, `folder-warning-corner`, `globe-search-corner`, `graduation-cap`, `hdmi`, `house-check-corner`, `house-close-corner`, `house-edit`, `house-edit-corner`, `house-help-corner`, `house-leaf-corner`, `house-lock-corner`, `house-map-pin-corner`, `house-minus-corner`, `house-percent-corner`, `house-pin-corner`, `house-plus-corner`, `house-search`, `house-search-corner`, `house-settings-corner`, `house-shield-corner`, `house-solar-panel-corner`, `house-star-corner`, `house-sun-corner`, `house-sync-corner`, `house-thermometer-corner`, `house-user-corner`, `house-warning-corner`, `house-wifi-corner`, `house-zap-corner`, `image-check-corner`, `image-close-corner`, `image-download-corner`, `image-edit`, `image-edit-corner`, `image-minus-corner`, `image-plus-corner`, `image-search`, `image-search-corner`, `image-sparkle-corner`, `image-upload-corner`, `image-warning-corner`, `inbox`, `kite`, `list-search`, `lock-check-corner`, `lock-close-corner`, `lock-edit`, `lock-edit-corner`, `lock-minus-corner`, `lock-plus-corner`, `lock-search`, `lock-search-corner`, `lock-warning-corner`, `mail-check-corner`, `mail-close-corner`, `mail-edit-corner`, `mail-help-corner`, `mail-minus-corner`, `mail-plus-corner`, `mail-search`, `mail-search-corner`, `mail-sparkle-corner`, `mail-warning-corner`, `map-pin-check-corner`, `map-pin-close-corner`, `map-pin-edit`, `map-pin-edit-corner`, `map-pin-heart-corner`, `map-pin-minus-corner`, `map-pin-plus-corner`, `map-pin-search`, `map-pin-search-corner`, `map-pin-warning-corner`, `map-pin-zap-corner`, `medal`, `mobile-download-corner`, `mobile-foldable`, `mobile-upload-corner`, `navigation`, `navigation-alt`, `note-check-corner`, `note-clock-corner`, `note-close-corner`, `note-download-corner`, `note-edit`, `note-edit-corner`, `note-help-corner`, `note-lock-corner`, `note-minus-corner`, `note-pause-corner`, `note-pin-corner`, `note-plus-corner`, `note-search-corner`, `note-settings-corner`, `note-share-corner`, `note-sparkle-corner`, `note-star-corner`, `note-sync-corner`, `note-upload-corner`, `note-warning-corner`, `package-check-corner`, `package-close-corner`, `package-download-corner`, `package-edit`, `package-edit-corner`, `package-minus-corner`, `package-plus-corner`, `package-return-corner`, `package-search`, `package-search-corner`, `package-tracking-corner`, `package-upload-corner`, `package-warning-corner`, `paper-plane-clock-corner`, `parallelogram`, `party-popper`, `plane-side`, `police-car`, `receipt`, `receipt-plus`, `school`, `search-chart`, `server-check-corner`, `server-close-corner`, `server-edit-corner`, `server-lock-corner`, `server-minus-corner`, `server-plus-corner`, `server-search-corner`, `server-settings-corner`, `server-sync-corner`, `server-warning-corner`, `ship-side`, `square-dashed-cursor`, `square-dashed-sparkle`, `star`, `star-off`, `stroller`, `synagogue`, `table-minus-corner`, `table-plus-corner`, `taxi`, `text-edit`, `transmission-tower`, `trapezoid`, `tree-pine`, `university`, `user-check-corner`, `user-clock-corner`, `user-close-corner`, `user-edit-corner`, `user-help-corner`, `user-info-corner`, `user-lock-corner`, `user-minus-corner`, `user-pause-corner`, `user-phone-corner`, `user-pin-corner`, `user-plus-corner`, `user-search-corner`, `user-settings-corner`, `user-share-corner`, `user-sparkle-corner`, `user-star-corner`, `user-sync-corner`, `user-warning-corner`, `window-check-corner`, `window-close-corner`, `window-edit`, `window-edit-corner`, `window-lock-corner`, `window-minus-corner`, `window-plus-corner`, `window-search`, `window-search-corner`, `window-settings-corner`, `window-sync-corner`, `window-warning-corner`, `yacht`
- In bulk: `arrow-badge-down`, `arrow-badge-left`, `arrow-badge-right`, `arrow-badge-up`, `arrow-big-down`, `arrow-big-left`, `arrow-big-right`, `arrow-big-up`, `bone`, `book-open`, `bookmark`, `boolean-exclude`, `boolean-union`, `bridge`, `chat`, `chat-circle`, `checkbox`, `circle`, `circle-medium`, `circle-small`, `cloud`, `clover`, `columns`, `command`, `component`, `component-instance`, `cursor`, `diamond`, `fast-forward`, `first-aid`, `flame`, `folder`, `hand`, `hand-grab`, `hand-pointer`, `heart`, `heart-alt`, `hexagon`, `house`, `house-alt-1`, `house-alt-3`, `house-garage-open`, `label`, `mobile`, `moon`, `mountain`, `octagon`, `pause`, `pencil-alt`, `phone`, `plane`, `play`, `puzzle`, `radio`, `ratio-1-1`, `ratio-16-9`, `ratio-21-9`, `ratio-3-2`, `ratio-4-3`, `ratio-9-16`, `rectangle-horizontal`, `rectangle-vertical`, `rewind`, `rows`, `shield`, `shift`, `shirt`, `sparkle`, `square`, `square-medium`, `square-small`, `stairs`, `stop`, `tablet`, `text-segments`, `tooth`, `triangle`, `vercel`, `volume`, `vr-headset`, `wavy`, `wrench`, `zap`, `zap-alt`, `zap-flame`
- In fill, bulk: `airplay`, `cast`, `clock-check`, `clock-close`, `clock-help`, `clock-pause`, `clock-search`, `clock-warning`, `external-link`, `globe-lock-corner`, `log-in`, `log-out`, `music-notes`, `music-notes-double`, `share`
- In duotone, fill, bulk: `gauge`
- In line, duocolor, duotone: `star-half`
## 5.5.0

1,918 icons with 12 aliases in 33 categories.

### New

`audio-description`, `braille`, `building-apartment`, `building-dome`, `building-office`, `calendar-warning`, `chat-check-corner`, `chat-circle-check-corner`, `chat-circle-close-corner`, `chat-circle-edit`, `chat-circle-edit-corner`, `chat-circle-heart-corner`, `chat-circle-help-corner`, `chat-circle-minus-corner`, `chat-circle-plus-corner`, `chat-circle-search`, `chat-circle-search-corner`, `chat-circle-share-corner`, `chat-circle-warning-corner`, `chat-close-corner`, `chat-edit`, `chat-edit-corner`, `chat-heart-corner`, `chat-help-corner`, `chat-minus-corner`, `chat-plus-corner`, `chat-search`, `chat-search-corner`, `chat-settings-corner`, `chat-share-corner`, `chat-sparkle-corner`, `chat-warning-corner`, `circus-tent`, `city`, `clipboard-check-corner`, `clipboard-close-corner`, `clipboard-edit`, `clipboard-edit-corner`, `clipboard-minus-corner`, `clipboard-plus-corner`, `clipboard-search`, `clipboard-search-corner`, `clipboard-warning`, `clipboard-warning-corner`, `clock-check`, `clock-close`, `clock-edit`, `clock-help`, `clock-search`, `clock-warning`, `cloud-check-corner`, `cloud-close-corner`, `cloud-download-corner`, `cloud-edit`, `cloud-edit-corner`, `cloud-minus-corner`, `cloud-plus-corner`, `cloud-search`, `cloud-search-corner`, `cloud-sync-corner-alt`, `cloud-upload-corner`, `cloud-warning`, `cloud-warning-corner`, `control-tower`, `cooling-tower`, `corner-regular`, `corner-round`, `corner-sharp`, `courthouse`, `credit-card-edit-corner`, `credit-card-minus-corner`, `credit-card-search-corner`, `credit-card-warning-corner`, `database-edit-corner`, `dialpad`, `ferris-wheel`, `file-percent-corner`, `file-shield-corner`, `file-warning`, `fire-station`, `folder-help`, `folder-warning`, `house-edit`, `house-help`, `house-sun`, `house-sun-corner`, `house-user-corner`, `house-warning`, `image-minus`, `image-minus-corner`, `image-sparkle-corner`, `lighthouse`, `lock-check-corner`, `lock-close`, `lock-close-corner`, `lock-edit`, `lock-edit-corner`, `lock-minus`, `lock-minus-corner`, `lock-plus`, `lock-plus-corner`, `lock-search`, `lock-search-corner`, `lock-warning`, `lock-warning-corner`, `mail-edit-corner`, `mail-help-corner`, `mail-sparkle-corner`, `mail-warning-corner`, `map-pin-check-corner`, `map-pin-close-corner`, `map-pin-edit`, `map-pin-edit-corner`, `map-pin-heart-corner`, `map-pin-minus-corner`, `map-pin-plus-corner`, `map-pin-search-corner`, `map-pin-warning`, `map-pin-warning-corner`, `map-pin-zap-corner`, `masks-theater`, `package-check`, `package-close`, `package-close-corner`, `package-edit`, `package-edit-corner`, `package-minus`, `package-minus-corner`, `package-plus`, `package-search`, `package-search-corner`, `package-warning`, `package-warning-corner`, `pencil-minus`, `pencil-plus`, `person-cane`, `phone-arrow-left`, `phone-arrow-right`, `phone-arrow-u-turn-up-left`, `phone-arrow-u-turn-up-right`, `phone-desk`, `phone-list`, `phone-parking`, `phone-pause`, `phone-plus`, `phone-record`, `police-station`, `police-station-alt`, `pyramid`, `radio-tower`, `receipt-plus`, `server-edit-corner`, `server-search-corner`, `silo`, `skyscraper`, `town-hall`, `university`, `user-headset`, `user-info-corner`, `windmill`, `window-edit`, `window-edit-corner`, `window-minus`, `window-plus`, `window-search`, `window-search-corner`, `window-warning`

### Redrawn

- `calendar-edit` in bulk
- `cloud-sync-corner` in line, duocolor, duotone, fill, bulk
- `database-zap-corner` in line, duocolor, duotone, fill, bulk
- `download` in line, duocolor, duotone, fill, bulk
- `image-edit` in line, duocolor, duotone, fill, bulk
- `image-edit-corner` in line, duocolor, duotone, fill, bulk
- `image-search-corner` in line, duocolor, duotone, fill, bulk
- `lock` in line, duocolor, duotone, fill, bulk
- `lock-check` in line, duocolor, duotone, fill, bulk
- `lock-keyhole` in line, duocolor, duotone, fill, bulk
- `lock-off` in line, duocolor, duotone, fill, bulk
- `lock-open` in line, duocolor, duotone, fill, bulk
- `mail-search-corner` in line, duocolor, duotone, fill, bulk
- `receipt` in line, duocolor, duotone, fill, bulk
- `upload` in line, duocolor, duotone, fill, bulk

### Category changed

- `accessibility` moved from Symbols to Accessibility
- `accessibility-alt` moved from Symbols to Accessibility
- `captions` moved from Media to Accessibility
- `cctv` moved from Devices to Security
- `contrast` moved from Symbols to Accessibility
- `fingerprint` moved from System to Security
- `firewall` moved from Development to Security
- `hand-key` moved from System to Security
- `hearing` moved from Health to Accessibility
- `hearing-aid` moved from Health to Accessibility
- `hearing-off` moved from Health to Accessibility
- `incognito` moved from User to Security
- `key` moved from System to Security
- `key-sync-corner` moved from System to Security
- `lock` moved from System to Security
- `lock-check` moved from System to Security
- `lock-keyhole` moved from System to Security
- `lock-off` moved from System to Security
- `lock-open` moved from System to Security
- `microphone-text` moved from Media to Accessibility
- `passkey` moved from System to Security
- `scan-face` moved from System to Security
- `security-camera` moved from Devices to Security
- `security-key` moved from Devices to Security
- `shield` moved from Shape to Security
- `shield-check` moved from Shape to Security
- `shield-close` moved from Shape to Security
- `shield-help` moved from Shape to Security
- `shield-info` moved from Shape to Security
- `shield-lock` moved from Shape to Security
- `shield-minus` moved from Shape to Security
- `shield-off` moved from Shape to Security
- `shield-plus` moved from Shape to Security
- `shield-user` moved from Shape to Security
- `shield-warning` moved from Shape to Security
- `volume-text` moved from Media to Accessibility
- `wheelchair` moved from Health to Accessibility

## 5.4.0

A new Energy category with power, meters, plugs and fuses, generation, the grid, heating and charging, including 18 icons that move over from other categories. Houses get corner badges and signs for smart home, solar and heating, the home gets appliances from oven to robot vacuum, and there are cranes, excavators, bridges, currency coins, dashed play and pause progress, thermometers and droplets. The Duotone tone now ends on the centerline of every line, and the houses, buildings, server badges, zap and a few Bulk fills are redrawn.

Search in the CLI and the MCP server now corrects a typo like `calender` when no icon matches and names the corrected search, the same search as on coolicons.cool.

1,751 icons with 14 aliases in 31 categories.

### New

`air-conditioner`, `air-conditioner-off`, `air-conditioner-off-centered`, `apple-pulse`, `arrow-badge-down`, `arrow-badge-left`, `arrow-badge-right`, `arrow-badge-up`, `arrow-loop-left`, `arrow-loop-right`, `barn`, `barrier`, `battery-off`, `biogas-plant`, `blinds`, `brick-wall`, `bridge`, `bridge-suspension`, `bulb-wifi`, `calendar-dot`, `calendar-phone-corner`, `campfire`, `candle`, `ceiling-light`, `circle-currency-bitcoin`, `circle-currency-dollar`, `circle-currency-ethereum`, `circle-currency-euro`, `circle-currency-litecoin`, `circle-currency-pound`, `circle-currency-rupee`, `circle-currency-solana`, `circle-currency-yen`, `circle-dashed-pause`, `circle-dashed-pause-half`, `circle-dashed-pause-quarter`, `circle-dashed-pause-three-quarter`, `circle-dashed-play`, `circle-dashed-play-half`, `circle-dashed-play-quarter`, `circle-dashed-play-three-quarter`, `circle-droplet`, `co2`, `cooking-pot`, `cooktop`, `copy-minus`, `crane`, `credit-card-contactless`, `devices-code-corner`, `dishwasher`, `doorbell`, `droplet-heat-waves`, `droplet-minus`, `droplet-off`, `droplet-percent`, `droplet-plus`, `droplet-snowflake`, `droplets`, `engine`, `ev-plug`, `excavator`, `external-link-alt`, `face-dizzy`, `fan`, `faucet`, `fence`, `file-off`, `file-phone-corner`, `file-signature`, `file-zap-corner`, `fire-extinguisher`, `fireplace`, `firewood`, `flame-alt`, `flame-alt-map-pin-corner`, `flame-map-pin-corner`, `floor-plan`, `frying-pan`, `function-arrow-left`, `fuse`, `gas-cylinder`, `generator`, `glass-water`, `hand-helping`, `hand-key`, `hand-wave`, `heart-handshake`, `heat-waves`, `heat-waves-surface`, `house-alt-3`, `house-alt-4`, `house-arrow-down-right`, `house-arrow-left`, `house-arrow-right`, `house-arrow-up-right`, `house-check-corner`, `house-close-corner`, `house-connection`, `house-edit-corner`, `house-garage`, `house-garage-open`, `house-geothermal`, `house-help-corner`, `house-leaf`, `house-leaf-corner`, `house-lock-corner`, `house-map-pin-corner`, `house-minus-corner`, `house-percent-corner`, `house-pin-corner`, `house-plus-corner`, `house-search`, `house-search-corner`, `house-settings-corner`, `house-shield`, `house-shield-corner`, `house-solar-panel`, `house-solar-panel-corner`, `house-star-corner`, `house-sync-corner`, `house-thermometer`, `house-thermometer-corner`, `house-warning-corner`, `house-wifi`, `house-wifi-corner`, `house-zap`, `house-zap-corner`, `houses`, `hydrogen`, `inverter`, `iron`, `kettle`, `ladder`, `laptop-user`, `light-switch`, `list-filter-plus`, `list-search`, `lock-check`, `lock-off`, `map-pin-radius`, `map-pin-radius-minus`, `map-pin-radius-plus`, `map-pin-search`, `map-pin-zap`, `monitor-code`, `monitor-user`, `more-diagonal`, `more-diagonal-alt`, `motion-sensor`, `numbers`, `oil-barrel`, `oven`, `plug-connected`, `recharge`, `reload-warning`, `remote-control`, `robot-vacuum`, `rocking-horse`, `save-check`, `scan-meter`, `scooter-electric`, `security-camera`, `smoke-detector`, `snowflake-off`, `socket`, `spirit-level`, `sprinkler`, `square-droplet`, `square-expand`, `stairs`, `stroller`, `tag-star`, `target-arrow`, `temperature-celsius`, `temperature-fahrenheit`, `thermometer-minus`, `thermometer-plus`, `thermometer-snowflake`, `toaster`, `toilet`, `toilet-alt`, `transition`, `transition-left`, `transmission-tower`, `trash-close`, `triangle-zap`, `user-phone-corner`, `vacuum-cleaner`, `valve`, `water-heater`, `wave-sine`, `wind-turbine-solar-panel`, `window-sensor`, `work-life-balance`, `xing`, `zap-alt`, `zap-alt-map-pin-corner`, `zap-alt-off`, `zap-flame`, `zap-flame-alt`, `zap-map-pin-corner`

### Redrawn

- `accessibility` in duotone
- `air-vent` in duotone
- `align-center-horizontal` in duotone
- `align-center-vertical` in duotone
- `ambulance` in duotone
- `android` in duotone
- `aperture` in duotone
- `apple` in duotone
- `apple-logo` in duotone
- `archive` in duotone
- `archive-restore` in duotone
- `armchair` in duotone
- `atm` in duotone
- `award` in duotone
- `baby` in duotone
- `backpack` in duotone
- `bandage` in duotone
- `baseball` in duotone
- `basketball` in duotone
- `bath` in duotone
- `bear` in duotone
- `bed` in duotone
- `bee` in duotone
- `beer` in duotone
- `bell` in duotone
- `bell-check` in duotone
- `bell-dot` in duotone
- `bell-ring` in duotone
- `bike` in duotone
- `billboard` in duotone
- `binoculars` in duotone
- `biohazard` in duotone
- `bird` in duotone
- `blocks` in fill, bulk
- `bluesky` in duotone
- `bone` in duotone
- `book` in duotone
- `book-open` in duotone
- `book-sparkle` in duotone
- `bookmark` in duotone
- `bookmark-check` in duotone
- `bookmark-minus` in duotone
- `bookmark-plus` in duotone
- `boolean-exclude` in duotone
- `boolean-intersect` in duotone
- `boolean-subtract` in duotone
- `boolean-union` in duotone
- `box` in duotone
- `box-export` in duotone
- `box-import` in duotone
- `box-taped` in duotone
- `brain` in duotone
- `briefcase` in duotone
- `broom` in duotone
- `brush` in duotone
- `bug` in duotone
- `building-1` in line, duocolor, duotone, fill, bulk
- `building-2` in line, duocolor, duotone, fill, bulk
- `building-3` in line, duocolor, duotone, fill, bulk
- `building-4` in duotone
- `bus` in duotone
- `bus-side` in duotone
- `butterfly` in duotone
- `cable` in duotone
- `cable-car` in duotone
- `cable-car-alt` in duotone
- `cactus` in duotone
- `cake` in duotone
- `car` in duotone
- `car-electric` in duotone
- `car-electric-side` in duotone
- `car-side` in duotone
- `caravan` in duotone
- `carrot` in duotone
- `cassette` in duotone
- `castle` in duotone
- `cat` in duotone
- `cat-alt` in duotone
- `cctv` in bulk
- `chapters` in duotone
- `chart-bar-horizontal` in duotone
- `chart-bar-stacked` in duotone
- `chart-bar-vertical` in duotone
- `chart-bubble` in duotone
- `chart-candlestick` in duotone
- `chart-donut` in duotone
- `chart-heatmap` in duotone
- `chart-pie` in duotone
- `chart-pie-circle` in duotone
- `chart-pyramid` in duotone
- `chart-sparkline` in duotone
- `chart-treemap` in duotone
- `chat` in duotone
- `chat-check` in duotone
- `chat-circle` in duotone
- `chat-circle-angry` in duotone
- `chat-circle-check` in duotone
- `chat-circle-close` in duotone
- `chat-circle-dots` in duotone
- `chat-circle-heart` in duotone
- `chat-circle-help` in duotone
- `chat-circle-laugh` in duotone
- `chat-circle-minus` in duotone
- `chat-circle-neutral` in duotone
- `chat-circle-plus` in duotone
- `chat-circle-quote` in duotone
- `chat-circle-sad` in duotone
- `chat-circle-share` in duotone
- `chat-circle-smile` in duotone
- `chat-circle-surprised` in duotone
- `chat-circle-text` in duotone
- `chat-circle-warning` in duotone
- `chat-circle-wink` in duotone
- `chat-close` in duotone
- `chat-conversation` in duotone
- `chat-conversation-circle` in duotone
- `chat-dots` in duotone
- `chat-heart` in duotone
- `chat-help` in duotone
- `chat-minus` in duotone
- `chat-plus` in duotone
- `chat-quote` in duotone
- `chat-share` in duotone
- `chat-text` in duotone
- `chat-warning` in duotone
- `chess` in duotone
- `church` in duotone
- `circle-more-horizontal` in duotone
- `circle-more-vertical` in duotone
- `circle-progress-half` in duotone
- `circle-progress-quarter` in duotone
- `circle-progress-three-quarter` in duotone
- `circle-user` in duotone
- `circuit-board` in duotone
- `clapperboard` in duotone
- `cloud` in duotone
- `cloud-check` in duotone
- `cloud-close` in duotone
- `cloud-download` in duotone
- `cloud-fog` in duotone
- `cloud-lightning` in duotone
- `cloud-minus` in duotone
- `cloud-moon` in duotone
- `cloud-plus` in duotone
- `cloud-rain` in duotone
- `cloud-snow` in duotone
- `cloud-sun` in duotone
- `cloud-sync-corner` in duotone
- `cloud-upload` in duotone
- `coach` in duotone
- `coach-front` in duotone
- `coffee-to-go` in duotone
- `cog-railway` in duotone
- `coin-jar` in duotone, bulk
- `coins` in duotone
- `command` in duotone
- `contacts` in duotone
- `container` in duotone
- `contrast` in duotone
- `copy-alt-1` in duotone
- `copy-alt-2` in duotone
- `cow` in duotone
- `credit-card-check-corner` in duotone
- `credit-card-clock-corner` in duotone
- `credit-card-close-corner` in duotone
- `credit-card-plus-corner` in duotone
- `credit-card-return-corner` in duotone
- `credit-card-sync-corner` in duotone
- `croissant` in duotone
- `crystal-ball` in duotone
- `cupcake` in duotone
- `currency-solana` in duotone
- `cursor` in duotone
- `cursor-click` in duotone
- `cursor-not-allowed` in duotone
- `cursor-sparkle` in duotone
- `cursor-square` in duotone
- `cylinder` in duotone
- `dashboard` in bulk
- `data-packet` in duotone
- `database` in duotone
- `database-backup-corner` in duotone
- `database-check-corner` in duotone
- `database-close-corner` in duotone
- `database-lock-corner` in duotone
- `database-minus-corner` in duotone
- `database-plus-corner` in duotone
- `database-restore-corner` in duotone
- `database-search-corner` in duotone
- `database-settings-corner` in duotone
- `database-share-corner` in duotone
- `database-sync-corner` in duotone
- `database-warning-corner` in duotone
- `database-zap-corner` in duotone
- `decimal-decrease` in duotone
- `decimal-increase` in duotone
- `desktop` in duotone
- `discord` in duotone
- `dog` in duotone
- `door` in duotone
- `dribbble` in duotone
- `drill` in duotone
- `drone` in duotone
- `drop-shadow` in duotone
- `duck` in duotone
- `dumbbell` in duotone
- `eagle` in duotone
- `ear` in duotone
- `earbuds` in duotone
- `eraser` in duotone
- `eraser-sparkle` in duotone
- `eyedropper` in duotone
- `face-smile-minus-corner` in duotone
- `face-smile-plus-corner` in duotone
- `facebook` in duotone
- `factory` in duotone
- `feather` in duotone
- `ferry` in duotone
- `file` in duotone
- `file-archive` in duotone
- `file-check` in duotone
- `file-check-corner` in duotone
- `file-clock-corner` in duotone
- `file-close` in duotone
- `file-close-corner` in duotone
- `file-code` in duotone
- `file-download` in duotone
- `file-download-corner` in duotone
- `file-edit` in duotone
- `file-edit-corner` in duotone
- `file-help` in duotone
- `file-help-corner` in duotone
- `file-lock-corner` in duotone
- `file-minus` in duotone
- `file-minus-corner` in duotone
- `file-pause-corner` in duotone
- `file-percent` in duotone
- `file-pin-corner` in duotone
- `file-plus` in duotone
- `file-plus-corner` in duotone
- `file-search` in duotone
- `file-search-corner` in duotone
- `file-settings-corner` in duotone
- `file-share-corner` in duotone
- `file-shield` in duotone
- `file-sparkle-corner` in duotone
- `file-spreadsheet` in duotone
- `file-star-corner` in duotone
- `file-sync-corner` in duotone
- `file-text` in duotone
- `file-type` in duotone
- `file-upload` in duotone
- `file-upload-corner` in duotone
- `file-warning-corner` in duotone
- `files` in duotone
- `film` in duotone
- `firewall` in duotone
- `fish` in duotone
- `flag-checkered` in duotone
- `flag-triangle` in duotone
- `flame` in duotone
- `flashlight-off` in duotone
- `flashlight-on` in duotone
- `flask` in duotone
- `flip-horizontal` in duotone
- `flip-vertical` in duotone
- `folder` in duotone
- `folder-check` in duotone
- `folder-check-corner` in duotone
- `folder-clock-corner` in duotone
- `folder-close` in duotone
- `folder-close-corner` in duotone
- `folder-code` in duotone
- `folder-download` in duotone
- `folder-download-corner` in duotone
- `folder-edit` in duotone
- `folder-edit-corner` in duotone
- `folder-help-corner` in duotone
- `folder-lock-corner` in duotone
- `folder-minus` in duotone
- `folder-minus-corner` in duotone
- `folder-open` in duotone
- `folder-pause-corner` in duotone
- `folder-pin-corner` in duotone
- `folder-plus` in duotone
- `folder-plus-corner` in duotone
- `folder-search` in duotone
- `folder-search-corner` in duotone
- `folder-settings-corner` in duotone
- `folder-share-corner` in duotone
- `folder-sparkle-corner` in duotone
- `folder-star-corner` in duotone
- `folder-sync-corner` in duotone
- `folder-text` in duotone
- `folder-upload` in duotone
- `folder-upload-corner` in duotone
- `folder-warning-corner` in duotone
- `folders` in duotone
- `footprints` in duotone
- `fox` in duotone
- `fridge` in duotone
- `gallery` in duotone
- `gavel` in duotone
- `gem` in duotone
- `gift` in duotone
- `git-branch` in duotone
- `git-cherry-pick` in duotone
- `git-commit` in duotone
- `git-compare` in duotone
- `git-fork` in duotone
- `git-merge` in duotone
- `git-merge-conflict` in duotone
- `git-pull-request` in duotone
- `git-pull-request-closed` in duotone
- `git-pull-request-draft` in duotone
- `git-push` in duotone
- `git-rebase` in duotone
- `git-stash` in duotone
- `github` in duotone
- `gitlab` in duotone
- `globe` in duotone
- `globe-dots` in duotone
- `golf` in duotone
- `google` in duotone
- `graphics-card` in duotone
- `grid` in bulk
- `group` in duotone
- `hammer` in duotone
- `hand` in duotone
- `hand-coins` in duotone, bulk
- `hand-grab` in duotone
- `hand-heart` in duotone, bulk
- `hand-pointer` in duotone
- `handbag` in duotone
- `handshake` in duotone
- `hard-drive` in duotone
- `hard-hat` in duotone
- `hdmi` in duotone
- `headset` in duotone
- `hearing` in duotone
- `hearing-aid` in duotone
- `heart-pulse` in duotone
- `heat-pump` in duotone
- `helicopter` in duotone
- `helicopter-front` in duotone
- `highlighter` in duotone
- `horse` in duotone
- `hospital` in duotone
- `hotel` in duotone
- `hourglass` in duotone
- `house` in line, duocolor, duotone, fill, bulk
- `house-alt-1` in line, duocolor, duotone, fill, bulk
- `house-alt-2` in line, duocolor, duotone, fill, bulk
- `house-check` in line, duocolor, duotone, fill, bulk
- `house-close` in line, duocolor, duotone, fill, bulk
- `house-minus` in line, duocolor, duotone, fill, bulk
- `house-percent` in line, duocolor, duotone, fill, bulk
- `house-plus` in line, duocolor, duotone, fill, bulk
- `house-user` in line, duocolor, duotone, fill, bulk
- `ice-cream` in duotone
- `id-badge` in duotone
- `id-card` in duotone
- `image` in duotone
- `image-check` in duotone
- `image-check-corner` in duotone
- `image-close` in duotone
- `image-close-corner` in duotone
- `image-download` in duotone
- `image-download-corner` in duotone
- `image-edit` in duotone
- `image-edit-corner` in duotone
- `image-plus` in duotone
- `image-plus-corner` in duotone
- `image-search` in duotone
- `image-search-corner` in duotone
- `image-upload` in duotone
- `image-upload-corner` in duotone
- `image-warning` in duotone
- `image-warning-corner` in duotone
- `inbox` in duotone
- `incognito` in duotone
- `instagram` in duotone
- `invoice` in duotone
- `key` in duotone
- `key-sync-corner` in duotone
- `kite` in duotone
- `lamp` in duotone
- `laptop` in duotone
- `lasso` in duotone
- `latency` in duotone
- `layout-bento` in bulk
- `layout-template` in bulk
- `leaf` in duotone, fill, bulk
- `leaf-alt` in duotone
- `library` in duotone
- `life-buoy` in duotone
- `linear` in duotone
- `linkedin` in duotone
- `linux` in duotone
- `lock` in duotone
- `lock-keyhole` in duotone
- `lock-open` in duotone
- `luggage` in duotone
- `luggage-conveyor` in duotone
- `magnet` in duotone
- `mail` in duotone
- `mail-check` in duotone
- `mail-check-corner` in duotone
- `mail-close` in duotone
- `mail-close-corner` in duotone
- `mail-dot` in duotone
- `mail-help` in duotone
- `mail-minus` in duotone
- `mail-minus-corner` in duotone
- `mail-open` in duotone
- `mail-plus` in duotone
- `mail-plus-corner` in duotone
- `mail-search` in duotone
- `mail-search-corner` in duotone
- `mail-sparkle` in duotone
- `mail-warning` in duotone
- `mailbox` in duotone
- `mails` in duotone
- `map` in duotone
- `map-pin` in duotone
- `map-pin-check` in duotone
- `map-pin-close` in duotone
- `map-pin-heart` in duotone
- `map-pin-minus` in duotone
- `map-pin-plus` in duotone
- `mars` in duotone
- `martini` in duotone
- `mastodon` in duotone
- `medal` in duotone
- `medical-cross` in duotone
- `megaphone` in duotone
- `meter` in duotone
- `meter-electricity` in duotone
- `meter-gas` in duotone
- `meter-water` in duotone
- `microphone-sparkle` in duotone
- `microphone-text` in duotone
- `microscope` in duotone
- `microwave` in duotone
- `mobile-download-corner` in duotone
- `mobile-foldable` in duotone
- `mobile-upload-corner` in duotone
- `mobile-vibrate` in duotone
- `modal` in duotone
- `money-bag` in duotone
- `moon-star` in duotone
- `mosque` in duotone
- `motorbike` in duotone
- `mushroom` in duotone
- `network` in duotone
- `network-ping` in duotone
- `network-split` in duotone
- `neural-network` in bulk
- `note` in duotone
- `note-check-corner` in duotone
- `note-clock-corner` in duotone
- `note-close-corner` in duotone
- `note-download-corner` in duotone
- `note-edit-corner` in duotone
- `note-help-corner` in duotone
- `note-lock-corner` in duotone
- `note-minus-corner` in duotone
- `note-pause-corner` in duotone
- `note-pin-corner` in duotone
- `note-plus-corner` in duotone
- `note-search-corner` in duotone
- `note-settings-corner` in duotone
- `note-share-corner` in duotone
- `note-sparkle-corner` in duotone
- `note-star-corner` in duotone
- `note-sync-corner` in duotone
- `note-upload-corner` in duotone
- `note-warning-corner` in duotone
- `notebook` in duotone
- `notion` in duotone
- `npm` in duotone
- `orbit` in duotone, bulk
- `owl` in duotone
- `owl-head` in duotone
- `package` in duotone
- `package-check-corner` in duotone
- `package-download` in duotone
- `package-download-corner` in duotone
- `package-plus-corner` in duotone
- `package-return-corner` in duotone
- `package-tracking-corner` in duotone
- `package-upload` in duotone
- `package-upload-corner` in duotone
- `packages` in duotone
- `page-margins` in duotone
- `paint-roller` in duotone
- `palette` in duotone
- `panel-bottom` in duotone
- `panel-left` in duotone
- `panel-left-close` in duotone
- `panel-left-open` in duotone
- `panel-right` in duotone
- `panel-right-close` in duotone
- `panel-right-open` in duotone
- `panel-top` in duotone
- `paper-plane` in duotone
- `paper-plane-clock-corner` in duotone
- `parachute` in duotone
- `parasol` in duotone
- `parrot` in duotone
- `party-popper` in duotone
- `passkey` in duotone
- `passport` in duotone
- `paw` in duotone
- `pencil` in duotone
- `pencil-alt` in duotone
- `pencil-line` in duotone
- `pencil-line-alt` in duotone
- `pencil-ruler` in duotone
- `pencil-sparkle` in duotone
- `penguin` in duotone
- `pig` in duotone
- `piggy-bank` in duotone, bulk
- `pill` in duotone
- `pin` in duotone
- `pinterest` in duotone
- `pipe-droplet` in duotone
- `plane` in duotone
- `plane-landing` in duotone
- `plane-landing-side` in duotone
- `plane-side` in duotone
- `plane-takeoff` in duotone
- `plane-takeoff-side` in duotone
- `planet` in duotone
- `plug-zap` in duotone
- `podium` in duotone
- `police-car` in duotone
- `police-car-side` in duotone
- `potted-plant` in duotone
- `presentation` in duotone
- `printer` in duotone
- `queue` in duotone
- `rabbit` in duotone
- `raccoon` in duotone
- `radar` in duotone
- `radiation` in duotone
- `reddit` in duotone
- `replace` in duotone
- `rocket` in duotone
- `route` in bulk
- `router` in duotone
- `ruler` in duotone
- `sailboat` in duotone
- `satellite-dish` in duotone
- `save` in duotone
- `scale` in duotone
- `scan-search` in duotone
- `school` in duotone
- `screwdriver` in duotone
- `scroll` in duotone
- `scroll-text` in duotone
- `sd-card` in duotone
- `security-key` in duotone
- `segmented-control` in duotone
- `server-check-corner` in line, duocolor, duotone
- `server-close-corner` in line, duocolor, duotone
- `server-lock-corner` in line, duocolor, duotone
- `server-minus-corner` in line, duocolor, duotone, fill, bulk
- `server-plus-corner` in line, duocolor, duotone
- `server-settings-corner` in line, duocolor, duotone
- `server-sync-corner` in line, duocolor, duotone
- `server-warning-corner` in line, duocolor, duotone
- `settings` in duotone
- `settings-alt` in duotone
- `settings-sparkle` in duotone
- `shapes` in duotone
- `share-alt` in duotone
- `sheep` in duotone
- `shield-user` in duotone
- `ship` in duotone
- `ship-side` in duotone
- `shirt` in duotone
- `shopping-bag` in duotone
- `shopping-basket` in duotone
- `shopping-cart` in duotone
- `shovel` in duotone
- `shower` in duotone
- `sim-card` in duotone
- `siren` in duotone
- `skull` in duotone
- `slider-1-sparkle` in duotone
- `smart-meter` in duotone
- `smartwatch` in duotone
- `snail` in duotone
- `soccer-ball` in duotone
- `sofa` in duotone
- `speedboat` in duotone
- `spotify` in duotone
- `sprout` in duotone
- `square-dashed-cursor` in duotone
- `square-dashed-square` in duotone
- `square-dashed-square-bottom-right` in duotone
- `square-dashed-square-top-left` in duotone
- `square-dashed-square-top-right` in duotone
- `square-more-horizontal` in duotone
- `square-more-vertical` in duotone
- `square-user` in duotone
- `squares-sparkle` in duotone
- `stamp` in duotone
- `star-half` in duotone
- `stepper` in duotone
- `stethoscope` in bulk
- `submarine` in duotone
- `subnet` in duotone
- `subway` in duotone
- `suspension-railway` in duotone
- `suspension-railway-front` in duotone
- `suv` in duotone
- `swatches` in duotone
- `sword` in duotone
- `synagogue` in duotone
- `syringe` in duotone
- `table-cells-merge` in duotone
- `table-minus-corner` in duotone
- `table-plus-corner` in duotone
- `table-transpose` in duotone
- `tags` in duotone
- `taxi` in duotone
- `taxi-side` in duotone
- `telegram` in duotone
- `telescope` in duotone
- `temple` in duotone
- `tennis-ball` in duotone
- `tent` in duotone
- `terminal-sparkle` in duotone
- `test-tube` in duotone
- `text-edit` in duotone
- `text-segments` in duotone
- `thermostat` in duotone
- `thumbs-down` in duotone
- `thumbs-up` in duotone
- `tiktok` in duotone
- `timer-check` in duotone
- `toolbox` in duotone
- `tooth` in duotone
- `touchpad` in duotone
- `traffic-cone` in duotone
- `traffic-light` in duotone
- `train` in duotone
- `train-side` in duotone
- `tram` in duotone
- `tram-side` in duotone
- `trash` in duotone
- `trash-full` in duotone
- `tree-palm` in duotone
- `trophy` in duotone
- `truck` in duotone
- `truck-fast` in duotone
- `tunnel` in duotone
- `turtle` in duotone
- `tv` in duotone
- `twitch` in duotone
- `ungroup` in bulk
- `upscale-sparkle` in duotone
- `usb` in duotone
- `usb-hub` in duotone
- `user` in duotone
- `user-alt` in duotone
- `user-check-corner` in duotone
- `user-clock-corner` in duotone
- `user-close-corner` in duotone
- `user-edit-corner` in duotone
- `user-help-corner` in duotone
- `user-list` in duotone
- `user-lock-corner` in duotone
- `user-minus-corner` in duotone
- `user-pause-corner` in duotone
- `user-pin-corner` in duotone
- `user-plus-corner` in duotone
- `user-search-corner` in duotone
- `user-settings-corner` in duotone
- `user-share-corner` in duotone
- `user-sparkle-corner` in duotone
- `user-star-corner` in duotone
- `user-sync-corner` in duotone
- `user-voice` in duotone
- `user-warning-corner` in duotone
- `users` in duotone
- `users-group` in duotone
- `venus` in duotone
- `vinyl` in duotone
- `virus` in duotone
- `volume-text` in duotone
- `vr-headset` in duotone
- `warehouse` in line, duocolor, duotone, fill, bulk
- `washing-machine` in duotone
- `wavy-user` in duotone
- `webcam` in duotone
- `weight` in duotone
- `whatsapp` in duotone
- `wind-turbine` in duotone
- `window` in duotone
- `window-check` in duotone
- `window-check-corner` in duotone
- `window-close` in duotone
- `window-close-corner` in duotone
- `window-code` in duotone
- `window-lock-corner` in duotone
- `window-minus-corner` in duotone
- `window-plus-corner` in duotone
- `window-settings-corner` in duotone
- `window-sidebar` in duotone
- `window-sidebar-right` in duotone
- `window-sync-corner` in duotone
- `window-terminal` in duotone
- `window-warning-corner` in duotone
- `windows-logo` in duotone
- `wine` in duotone
- `wolf` in duotone
- `workflow` in duotone
- `wrench` in duotone
- `x` in duotone
- `yacht` in duotone
- `youtube` in duotone
- `zap` in line, duocolor, duotone, fill, bulk
- `zap-off` in line, duocolor, duotone, fill, bulk

### Category changed

- `charging-station` moved from Travel to Energy
- `heat-pump` moved from Home to Energy
- `meter` moved from Devices to Energy
- `meter-electricity` moved from Devices to Energy
- `meter-gas` moved from Devices to Energy
- `meter-water` moved from Devices to Energy
- `pipe-droplet` moved from Home to Energy
- `plug` moved from Devices to Energy
- `plug-off` moved from Devices to Energy
- `plug-zap` moved from Devices to Energy
- `radiator` moved from Home to Energy
- `smart-meter` moved from Devices to Energy
- `solar-panel` moved from Nature to Energy
- `thermostat` moved from Home to Energy
- `wallbox` moved from Travel to Energy
- `wind-turbine` moved from Nature to Energy
- `zap` moved from Devices to Energy
- `zap-off` moved from Devices to Energy
## 5.3.0

Small status badges for files, folders, notes, users, calendars, servers and databases, chat bubbles with faces, image actions, form controls like combobox, stepper and textarea, git and network icons, boolean operations, more charts, meters and home heating. The calendars get a toned body in Duotone, locks in Bulk are solid now, and the crossed out image, the tent, the warehouse and a few Bulk fills are redrawn.

Search in the MCP server and the CLI now falls back to the closest matches when no icon matches every word and names the words it could not match. The new `list_icons` tool in the MCP server pages through one category.

React and Vue icons take `secondaryColor` and `secondaryOpacity` for the second path of Duocolor, Duotone and Bulk. Both take any CSS value, also variables, so the second path can follow a theme. Without the props the markup stays exactly the same.

1,550 icons with 14 aliases in 30 categories.

### New

`air-vent`, `api`, `atm`, `autoplay`, `bandwidth`, `bell-check`, `billboard`, `binoculars`, `boolean-exclude`, `boolean-intersect`, `boolean-subtract`, `boolean-union`, `border-inner`, `border-outer`, `brackets-dots`, `calendar-lock-corner`, `calendar-settings-corner`, `calendar-sync-corner`, `calendar-warning-corner`, `cassette`, `chapters`, `chart-bar-grouped`, `chart-burndown`, `chart-combo`, `chart-heatmap`, `chart-line-multi`, `chart-pie-circle`, `chart-sparkline`, `chart-value`, `chat-circle-angry`, `chat-circle-laugh`, `chat-circle-neutral`, `chat-circle-sad`, `chat-circle-smile`, `chat-circle-surprised`, `chat-circle-wink`, `circuit-board`, `clapperboard`, `clock-pause`, `coin-jar`, `combobox`, `corner-radius`, `credit-card-clock-corner`, `credit-card-return-corner`, `credit-card-sync-corner`, `crystal-ball`, `cursor-not-allowed`, `cursor-square`, `data-packet`, `database-lock-corner`, `database-share-corner`, `database-sync-corner`, `database-warning-corner`, `database-zap-corner`, `decimal-decrease`, `decimal-increase`, `drone`, `drop-shadow`, `earbuds`, `ethernet`, `file-clock-corner`, `file-pause-corner`, `file-percent`, `file-pin-corner`, `file-share-corner`, `file-shield`, `file-star-corner`, `file-sync-corner`, `file-warning-corner`, `firewall`, `flashlight-off`, `flashlight-on`, `folder-clock-corner`, `folder-help-corner`, `folder-pause-corner`, `folder-pin-corner`, `folder-share-corner`, `folder-star-corner`, `folder-sync-corner`, `folder-warning-corner`, `footprints`, `function-arrow-right`, `gem`, `gif`, `git-cherry-pick`, `git-merge-conflict`, `git-push`, `git-rebase`, `git-stash`, `globe-dots`, `globe-lock-corner`, `globe-search-corner`, `graphics-card`, `hand-heart`, `hdmi`, `head-heart`, `hearing`, `hearing-aid`, `hearing-off`, `heat-pump`, `house-percent`, `house-user`, `image-check`, `image-check-corner`, `image-close`, `image-close-corner`, `image-download`, `image-download-corner`, `image-edit`, `image-edit-corner`, `image-plus`, `image-plus-corner`, `image-search`, `image-search-corner`, `image-upload`, `image-upload-corner`, `image-warning`, `image-warning-corner`, `ip`, `key-sync-corner`, `kite`, `latency`, `letters-ab`, `list-star`, `logs`, `luggage-conveyor`, `magnet`, `mail-search`, `mail-search-corner`, `markdown`, `meter`, `meter-electricity`, `meter-gas`, `meter-water`, `microphone-text`, `mobile-foldable`, `mobile-vibrate`, `modal`, `network-off`, `network-ping`, `network-split`, `note-clock-corner`, `note-help-corner`, `note-lock-corner`, `note-pause-corner`, `note-pin-corner`, `note-settings-corner`, `note-share-corner`, `note-star-corner`, `note-sync-corner`, `note-warning-corner`, `package-return-corner`, `package-tracking-corner`, `page-margins`, `paper-plane-clock-corner`, `parachute`, `parallelogram`, `passkey`, `pipe-droplet`, `poll`, `popover`, `queue`, `radiator`, `rectangle-horizontal`, `rectangle-vertical`, `regex`, `scan-search`, `sd-card`, `search-chart`, `security-key`, `segmented-control`, `server-lock-corner`, `server-minus-corner`, `server-plus-corner`, `server-sync-corner`, `server-warning-corner`, `serverless`, `signal-none`, `skip-back-15`, `skip-forward-15`, `slider-1-sparkle`, `smart-meter`, `square-box`, `square-dashed-arrow-down`, `square-dashed-arrow-left`, `square-dashed-arrow-right`, `square-dashed-arrow-up`, `square-dashed-sparkle`, `squares-sparkle`, `step-into`, `step-over`, `stepper`, `subnet`, `table-transpose`, `tag-minus`, `tag-percent`, `tag-plus`, `text-direction-ltr`, `text-direction-rtl`, `text-edit`, `text-numbers`, `text-segments`, `text-truncate`, `textarea`, `thermostat`, `timer-check`, `touchpad`, `trapezoid`, `upscale-sparkle`, `usb-hub`, `user-clock-corner`, `user-help-corner`, `user-pause-corner`, `user-pin-corner`, `user-share-corner`, `user-sync-corner`, `user-warning-corner`, `vinyl`, `volume-text`, `vr-headset`, `wavy-user`, `websocket`, `window-lock-corner`, `window-settings-corner`, `window-sync-corner`, `window-warning-corner`

### Redrawn

- `archive-restore` in bulk
- `box-taped` in bulk
- `calendar` in duotone
- `calendar-check` in duotone
- `calendar-check-corner` in duotone
- `calendar-clock-corner` in duotone
- `calendar-close` in duotone
- `calendar-close-corner` in duotone
- `calendar-days` in duotone
- `calendar-edit` in duotone
- `calendar-edit-corner` in duotone
- `calendar-event` in duotone
- `calendar-minus` in duotone
- `calendar-minus-corner` in duotone
- `calendar-off` in duotone, bulk
- `calendar-plus` in duotone
- `calendar-plus-corner` in duotone
- `calendar-search` in duotone
- `calendar-search-corner` in duotone
- `calendar-sparkle-corner` in duotone
- `calendar-text` in duotone
- `calendar-week` in duotone
- `chart-bar-stacked` in duotone, fill, bulk
- `chart-pie` in duotone, bulk
- `external-link` in duotone, bulk
- `file-archive` in bulk
- `file-edit` in bulk
- `file-lock-corner` in bulk
- `folder-edit` in bulk
- `folder-lock-corner` in bulk
- `image-off` in line, duocolor, duotone, fill, bulk
- `shield-lock` in bulk
- `tent` in fill, bulk
- `user-lock-corner` in bulk
- `warehouse` in fill, bulk

## 5.2.0

1,324 icons with 12 aliases in 30 categories.

### New

`archive-restore`, `blocks`, `box`, `box-export`, `box-import`, `box-off`, `box-taped`, `calendar-clock-corner`, `chat-circle-heart`, `chat-circle-help`, `chat-circle-off`, `chat-circle-quote`, `chat-circle-share`, `chat-circle-text`, `chat-circle-warning`, `chat-quote`, `chat-share`, `chat-warning`, `database-backup-corner`, `database-restore-corner`, `export`, `face-smile-minus-corner`, `face-smile-plus-corner`, `file-archive`, `file-help`, `file-help-corner`, `file-spreadsheet`, `file-type`, `import`, `life-buoy`, `list-restart`, `mail-check`, `mail-check-corner`, `mail-close`, `mail-close-corner`, `mail-help`, `mail-minus`, `mail-minus-corner`, `mail-off`, `mail-plus`, `mail-plus-corner`, `mail-warning`, `mails`, `monitor-download`, `monitor-upload`, `music-note-double`, `music-notes-double`, `newspaper`, `packages`, `party-popper`, `plug-off`, `plug-zap`, `scan-barcode`, `scan-eye`, `scan-text`, `scroll`, `scroll-text`, `search-check`, `search-close`, `server-check-corner`, `server-close-corner`, `server-settings-corner`, `spinner`, `spinner-rays`, `timer-off`, `variable`

### Redrawn

- `alarm-off` in line, duocolor, duotone
- `bell-off` in line, duocolor, duotone
- `bookmark-off` in line, duocolor, duotone
- `calendar-off` in line, duocolor, duotone, fill, bulk
- `camera-off` in line, duocolor, duotone, fill, bulk
- `chat-off` in line, duocolor, duotone
- `cloud-moon` in line, duocolor, duotone, fill, bulk
- `cloud-off` in line, duocolor, duotone
- `eye-off` in line, duocolor, duotone, fill, bulk
- `filter-off` in line, duocolor, duotone
- `gift` in line, duocolor, duotone, fill, bulk
- `globe-off` in line, duocolor, duotone, fill, bulk
- `hand` in fill, bulk
- `hand-grab` in line, duocolor, duotone, fill, bulk
- `hand-pointer` in fill, bulk
- `heart-off` in line, duocolor, duotone
- `image-off` in line, duocolor, duotone
- `leaf` in line, duocolor, duotone, fill, bulk
- `link-horizontal-off` in line, duocolor, duotone, fill, bulk
- `mail` in fill, bulk
- `mail-dot` in fill, bulk
- `mail-sparkle` in fill, bulk
- `map-pin-off` in line, duocolor, duotone
- `microphone-off` in line, duocolor, duotone, fill, bulk
- `monitor-off` in line, duocolor, duotone
- `monitor-play` in line, duocolor, duotone, fill, bulk
- `moon` in line, duocolor, duotone, fill, bulk
- `moon-star` in line, duocolor, duotone, fill, bulk
- `music-note-off` in duotone
- `phone-off` in line, duocolor, duotone, fill, bulk
- `pin-off` in line, duocolor, duotone
- `planet` in line, duocolor, duotone, fill, bulk
- `server-off` in line, duocolor, duotone
- `shield-off` in line, duocolor, duotone
- `star-off` in line, duocolor, duotone
- `sun-moon` in line, duocolor, duotone, fill, bulk
- `video-off` in line, duocolor, duotone, fill, bulk
- `volume-off` in duotone
- `zap-off` in duotone

## 5.1.0

Keyboard keys, carets in four directions, the Linux logo and a bigger transit set with trams, subways, cable cars, ferries, police cars and side views of trains, planes and ships. The vehicles already in the set are redrawn to match.

1,258 icons with 12 aliases in 30 categories.

### New

`backspace`, `cable-car`, `cable-car-alt`, `caps-lock`, `car-electric-side`, `caret-down`, `caret-left`, `caret-right`, `caret-up`, `caret-up-down`, `coach`, `coach-front`, `cog-railway`, `control`, `escape`, `ferry`, `helicopter-front`, `linux`, `plane-side`, `police-car`, `police-car-side`, `shift`, `ship-side`, `space`, `speedboat`, `square-menu`, `submarine`, `subway`, `suspension-railway`, `suspension-railway-front`, `suv`, `taxi-side`, `train-side`, `train-track`, `tram`, `tram-side`, `tunnel`, `yacht`

### Redrawn

- `ambulance` in line, duocolor, duotone, fill, bulk
- `bus` in line, duocolor, duotone, fill, bulk
- `bus-side` in line, duocolor, duotone, fill, bulk
- `car` in line, duocolor, duotone, fill, bulk
- `car-electric` in line, duocolor, duotone, fill, bulk
- `car-side` in line, duocolor, duotone, fill, bulk
- `sailboat` in line, duocolor, duotone, fill, bulk
- `ship` in line, duocolor, duotone, fill, bulk
- `taxi` in line, duocolor, duotone, fill, bulk
- `train` in line, duocolor, duotone, fill, bulk
- `truck` in line, duocolor, duotone, fill, bulk
- `truck-fast` in line, duocolor, duotone, fill, bulk

## 5.0.0

coolicons v5 is here. Every icon was redrawn from scratch, and the set grew from 440 to over 1,200 icons.

- Five styles instead of three: Line, Duocolor, Duotone, Fill and Bulk.
- Sharp, regular or round corners for every icon.
- Packages for React, Vue and plain SVG, and single icons for shadcn/ui through the registry on [coolicons.cool](https://coolicons.cool).
- Tools for coding agents: an MCP server, a CLI and a skill, so agents look names up instead of guessing.
- A new website with an icon picker to find, adjust and copy any icon.

Icon names are final from this release on. A major version removes or renames icons, a minor version adds icons and a patch redraws them.

1,220 icons with 11 aliases in 30 categories.

## 5.0.0-beta.2

1,220 icons with 11 aliases in 30 categories. Every icon now has search tags.

Two new packages for terminals and coding agents: `@coolicons/cli` finds icons and copies them into a project, and `@coolicons/mcp` is an MCP server, also listed in the MCP Registry. Agents can learn the set with the skill: `npx skills add krystonschwarze/coolicons`.

### New

`raccoon`

### Redrawn

- `calendar-check-corner` in bulk
- `calendar-close-corner` in bulk
- `calendar-edit-corner` in bulk
- `calendar-minus-corner` in bulk
- `calendar-plus-corner` in bulk
- `calendar-search-corner` in bulk
- `calendar-sparkle-corner` in bulk
- `checkbox-partial` in line, duocolor, duotone, fill, bulk
- `cloud-check` in line, duocolor, duotone, fill, bulk
- `cloud-sync-corner` in duotone, fill, bulk
- `database-minus-corner` in line, duocolor, duotone, fill, bulk
- `exit` in line, duocolor, duotone, fill, bulk
- `file-minus-corner` in line, duocolor, duotone, fill, bulk
- `filter-off` in line, duocolor, duotone, fill, bulk
- `folder-minus-corner` in line, duocolor, duotone, fill, bulk
- `git-merge` in line, duocolor, duotone, fill, bulk
- `hexagon` in line, duocolor, duotone, fill, bulk
- `hexagon-check` in line, duocolor, duotone, fill, bulk
- `hexagon-close` in line, duocolor, duotone, fill, bulk
- `hexagon-help` in line, duocolor, duotone, fill, bulk
- `hexagon-info` in line, duocolor, duotone, fill, bulk
- `hexagon-minus` in line, duocolor, duotone, fill, bulk
- `hexagon-plus` in line, duocolor, duotone, fill, bulk
- `hexagon-warning` in line, duocolor, duotone, fill, bulk
- `note-minus-corner` in line, duocolor, duotone, fill, bulk
- `settings` in fill, bulk
- `settings-alt` in line, duocolor, duotone, fill, bulk
- `shower` in line, duocolor, duotone, fill, bulk
- `sort-ascending` in line, duocolor, duotone, fill, bulk
- `sort-descending` in line, duocolor, duotone, fill, bulk
- `table-cells-merge` in line, duocolor, duotone, fill, bulk
- `table-minus-corner` in line, duocolor, duotone, fill, bulk
- `wifi-high` in line, duocolor, duotone, fill, bulk
- `wifi-low` in line, duocolor, duotone, fill, bulk
- `wifi-medium` in line, duocolor, duotone, fill, bulk
- `wifi-none` in line, duocolor, duotone, fill, bulk
- `wifi-off` in line, duocolor, duotone, fill, bulk
- `wifi-problem` in line, duocolor, duotone, fill, bulk
- `window-check-corner` in bulk
- `window-close-corner` in bulk
- `window-minus-corner` in line, duocolor, duotone, fill, bulk
- `window-plus-corner` in bulk

## 5.0.0-beta.1

First release of coolicons v5: 1,219 icons with 11 aliases in 30 categories, each in five styles (Line, Duocolor, Duotone, Fill, Bulk) and three corner radii (Sharp, Regular, Round).
