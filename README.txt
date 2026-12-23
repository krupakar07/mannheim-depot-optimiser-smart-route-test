MANNHEIM SMART ROUTE TEST - SMALL & MEDIUM ONLY

Upload small-medium.html and smart-route-import.js to the ROOT of the duplicate
repository krupakar07/mannheim-depot-optimiser-smart-route-test. The first file
replaces the duplicate's current Small & Medium page; the second is required
and new. Do not upload into the live repo or replace bulky.html/index.html.

The included smart-route-demo.json is synthetic, for testing before a complete
capture is available. You may store it locally, not in GitHub. All real captures
must stay local and must never be committed to the public repository.

Deploy this repo separately in Render as a Static Site (publish directory .).
Open /small-medium.html, find the Smart Route stop counts panel above the driver
cards, and click Import Smart Route JSON. Try the dummy file or a complete JSON
export from Smart Route Capture TEST v0.1. Compare displayed totals and assign
postcodes as usual. The test overlay never adds the captured parcels to your
existing ITMS parcel dataset. In the absence of an ITMS delivery dataset, the
Smart Route snapshot supplies delivery counts for the main map only. Pickups,
redeliveries and the original optimizer continue using normal ITMS data.

The smart route selector and data import parser have not yet been tested with a
complete real JD capture. Matching logic and full planner JavaScript syntax have
been tested with synthetic data. Original PDF layout is unchanged.
