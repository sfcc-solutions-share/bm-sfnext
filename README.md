# SF Next Local Dev

A Business Manager cartridge that allows you to override Page Designer headless URLs to point to your local development server. This enables local development with Page Designer by intercepting the `experience_editor_configuration` API calls and prepending your local hostname to the headless URLs.


## Installation

### 1. Build the cartridge

```bash
npm install
npm run build
```

### 2. Upload the cartridge

Upload the `cartridges/bm_sfnext_local_dev` folder to your sandbox using your preferred method (VS Code extension, b2c-tools, Prophet, etc.).

### 3. Add to cartridge path

Add `bm_sfnext_local_dev` to your Business Manager cartridge path:

1. Go to **Administration > Sites > Manage Sites**
2. Select **Business Manager**
3. Add `bm_sfnext_local_dev` to the cartridge path

### 4. Configure and enable

1. Navigate to **Administration > SF Next Local Dev > Home**
2. Click **Install Service Worker**
3. Enter your local dev hostname (e.g., `http://localhost:3000`)
4. Check **Enable Headless URL Override**

## Usage

Once configured:

1. Start your local development server
2. Open Page Designer in Business Manager
3. The headless URLs will automatically be redirected to your local server

To disable, simply uncheck the "Enable Headless URL Override" toggle in the SF Next Local Dev page.

## Development

```bash
# Watch mode for development
npm run watch

# Type checking
npm run typecheck
```

## Uninstalling

1. Navigate to **SF Next Local Dev > Home** and click **Uninstall Service Worker**
2. Remove `bm_sfnext_local_dev` from the Business Manager cartridge path
