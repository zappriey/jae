/* =====================================================================
   MPP Inc website – settings
   This is the only file you need to edit to connect the website to
   your Google Sheet.
   ===================================================================== */
window.MPP_CONFIG = {
  // 1. Upload MPP_Inc_Website_Content.xlsx to Google Drive and open it
  //    with Google Sheets (File > Save as Google Sheets).
  // 2. Share it: "Anyone with the link" = Viewer. Add admins as Editors.
  // 3. Copy the ID from the Sheet's address and paste it below:
  //    https://docs.google.com/spreadsheets/d/  THIS-PART  /edit
  //    Leave it empty to use the built-in content in content.js.
  SHEET_ID: '1kQ4UPoDLlphB1ijQyjJadaw9PQLSsZrg',

  // Order system (Request a Quote, Track my order, admin page): paste the
  // web app URL from the Apps Script deployment (see apps-script/SETUP.md).
  // Leave empty until it's set up – visitors are then asked to contact MPP Inc.
  API_URL: 'https://script.google.com/macros/s/AKfycbzO84qxIJo-az7WKf9U6VhngGRXoCm1UmkbDqfV3w4iYTHagFn5dB5q_OFwVutRVq_dIg/exec',

  // Largest file a student or admin may upload, in MB.
  // Keep the same as MAX_FILE_MB in the Apps Script.
  MAX_FILE_MB: 5,

  // Language shown to first-time visitors: 'en' or 'ms'.
  DEFAULT_LANG: 'en',

  // Seconds to wait for Google before showing the saved/built-in content.
  TIMEOUT_SECONDS: 8
};
