# Selective Right Click - Brave Browser Extension

This extension allows you to restore normal right-click options and enable Ctrl+Click to open links in new tabs on web pages that have disabled these functionalities, and remembers the pages where it's activated.

## Features

- ✅ Enables right-click on pages that have disabled it
- ✅ **NEW**: Enables Ctrl+Click to open links in new tab
- ✅ Restores text selection
- ✅ Allows dragging elements
- ✅ Remembers pages where it's activated
- ✅ Modern and easy-to-use interface
- ✅ Saved sites management
- ✅ Intelligent detection of links and clickable elements

## Installation

### Option 1: Create the icons

1. Open the `create_icons.html` file in your browser
2. Click "Download All Icons"
3. Save the downloaded files in the `icons/` folder with the names:
   - `icon16.png`
   - `icon32.png` 
   - `icon48.png`
   - `icon128.png`

### Option 2: Use alternative icons

If you can't generate the icons, you can use any PNG images of 16x16, 32x32, 48x48 and 128x128 pixels as placeholders.

### Install in Brave

1. Open Brave and go to `brave://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked extension"
4. Select the folder containing all extension files
5. The extension will appear in your toolbar

## Usage

1. Visit a web page that has right-click disabled or blocks Ctrl+Click
2. Click the extension icon in the toolbar
3. Click "Enable" to activate the functionalities:
   - **Normal right-click** with context menu
   - **Ctrl+Click** to open links in new tab
   - **Text selection** restored
4. The page will be remembered automatically
5. To disable, click "Disable" or remove the site from the list

### Additional Ctrl+Click features:
- Automatically detects links (`<a>` tags)
- Searches for elements with `data-href`, `data-url`, `data-link` attributes
- Works with elements that have `onclick` events
- Compatible with modern web applications (SPAs)

## Extension Files

- `manifest.json` - Extension configuration
- `popup.html` - Popup interface
- `popup.css` - Popup styles
- `popup.js` - Popup logic
- `content.js` - Script that runs on web pages
- `background.js` - Background script for state management
- `icons/` - Extension icons
- `create_icons.html` - Icon generator (temporary)

## Technical Features

### Content Script (`content.js`)
- Detects and overrides right-click restrictions
- Restores text selection
- Prevents context menu disabling
- Communicates with popup for state changes

### Background Script (`background.js`)
- Manages persistent storage
- Updates icons based on state
- Automatically cleans old data

### Popup (`popup.html/js/css`)
- Modern and responsive interface
- Saved sites list
- Enable/disable control
- Individual site management

## Important Notes

- The extension works by reloading the page when disabled to completely restore the original state
- Data syncs between devices if you have sync enabled in Brave
- Maintains a maximum of 100 saved sites for performance optimization
- **Smart compatibility**: Uses safe mode on complex web apps (TikTok, Instagram, Facebook, etc.) to prevent interference
- Automatically detects problematic sites and applies less aggressive modifications

## Customization

You can customize the styles by editing `popup.css` or modify the behavior in the corresponding JavaScript files.

## Developer

**Developer:** Unnamed10110

**Contact:**
- 📧 trojan.v6@gmail.com
- 📧 sergiobritos10110@gmail.com

## License

This extension is developed by Unnamed10110. For support, feature requests, or bug reports, please contact the developer using the email addresses above.