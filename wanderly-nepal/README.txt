VAISHALI HOLIDAYS - FRONTEND DEMO
==============================

OPEN WITHOUT INSTALLING ANYTHING
1. Open the folder named "open-me".
2. Double-click "index.html" for the public site, or "admin.html" for the
   admin panel.
3. The page opens in your web browser.

All images, fonts, styles and scripts are inside that folder. No internet
connection is needed to view the demo. The WhatsApp, map and social links
need internet to open. The admin panel loads its DM Sans font from Google
Fonts, so it needs internet for that font; without internet it uses a
system font.


WHAT IS IN THIS DEMO
- 8 tour packages inside Nepal, with prices in NPR
- Destination collections, search, filters and saved trips
- Tour details, demo booking form and a trip planner
- Newsletter form and footer
- WhatsApp contact button in the footer
- Works on desktop, tablet and mobile
- Admin panel (admin.html): Overview, Bookings, Tour details and Edit tour
  screens with sample tours and sample bookings

All forms are demo only. No booking, payment or email is sent anywhere.
The admin panel shows sample data by default. When the .NET API is running,
it loads bookings from SQL Server instead. Tour edits stay in the open tab.


BACKEND (SQL SERVER)
The home page and admin panel load tours and bookings from the .NET API and
SQL Server. An admin tour edit (title, price, departures, published) shows on
the home page after reload. The API uses LocalDB by default (database
"VaishaliHolidays"). To use your own SQL Server instance, change the
connection string in
  backend/VaishaliHolidays.Api/appsettings.json

Run the API (needs the .NET 11 SDK):
  dotnet run --project backend/VaishaliHolidays.Api --urls http://127.0.0.1:5080

Then run the dev server (npm run dev) and open:
  http://127.0.0.1:5173/admin.html

ADMIN LOGIN
The admin panel asks for a username and password. Default login:
  username: admin
  password: vaishali123
Change both in backend/VaishaliHolidays.Api/appsettings.json under "Admin".

Without login, the API blocks reading bookings, changing booking status and
saving tours (401 error). Customers can still create a booking and read
published tours without a login.

The API creates the database and tables on first run and adds 12 sample
bookings when the table is empty.


LIVE API (ONLINE DATABASE)
The API is hosted on MonsterASP.NET with an online SQL Server database:
  https://aquanepal-demo.runasp.net  (use this)
  http://aquanepal-demo.runasp.net

Check that the API is up:
  https://aquanepal-demo.runasp.net/api/health

How the site picks the API:
- On an HTTPS page (the hosted site), the site uses the live API above.
- On a local page (dev server or open-me), the site uses
  http://127.0.0.1:5080 on your computer.
- If the API does not answer, the home page uses its built-in tours and the
  admin panel shows sample data.

The database is the main source of truth for tours and prices. The built-in
tour list in src/main.js is only a fallback when the API cannot be reached,
so its prices must match the database.

The live database holds the tours and bookings. An admin edit on the live
site changes the data for all users. The live admin login is NOT the default
admin/vaishali123. The live login is set in the server appsettings.json and
is kept out of this folder.


HOSTING STEPS (MONSTERASP.NET)
1. Make a website and a free MS SQL database in the MonsterASP panel.
2. Set the online database connection string in the server appsettings.json,
   plus "Admin" (username and password) and "TokenKey".
   Keep these secrets out of the source folder.
3. Publish the API to a local folder:
     dotnet publish backend/VaishaliHolidays.Api -c Release -o /tmp/vaishali-publish
4. Copy your server appsettings.json into the publish folder (it replaces
   the local one).
5. Open the MonsterASP Deploy page and note the FTP server, port, user and
   password.
6. Upload the publish folder to "wwwroot" with scripts/deploy-api.sh:
     FTP_HOST=<ftp server> FTP_PORT=21 FTP_USER=<user> FTP_PASS='<password>' \
       FTP_REMOTE=wwwroot bash scripts/deploy-api.sh /tmp/vaishali-publish
   The script uses FTPS (TLS 1.2) and retries each file.
7. If a file named app_offline.htm is in wwwroot, delete it. The site is off
   while that file exists.
8. HTTPS must be on. The free plan has no HTTPS at first. Open a ticket in
   Support -> Tickets and ask to turn on HTTPS for your website.
   Then check https://<your-site>/api/health in a browser.
9. Build the site (npm run build) and upload "dist" to your web host.
   The site needs the live CORS origin in backend/VaishaliHolidays.Api/
   Program.cs, or the browser blocks API calls.
   The live site is https://wanderly-nepal-h5c8uw.freebuff.site and its
   admin panel is https://wanderly-nepal-h5c8uw.freebuff.site/admin.


ADMIN PANEL
Open "open-me/admin.html" by double-clicking it. The panel also works with
the dev server or the hosted link.

With the dev server running (see below), open:
  http://localhost:5173/admin.html


OPTIONAL: RUN OR EDIT THE SOURCE CODE
You need Node.js (version 18 or newer). Open a terminal in this folder and run:

  npm install
  npm run dev

Then open the address shown in the terminal (usually http://localhost:5173).

  npm run build            builds the normal site into "dist"
  npm run build:portable   rebuilds the double-click version in "open-me"
                           (public site + admin panel)


FILES
  index.html              public site markup
  admin.html              admin panel page
  src/style.css           public site styles
  src/main.js             tours data and public site interactions
  src/admin/              admin panel code (React), pages and components
  public/images/          optimised WebP photos, logo and social cover
  public/fonts/           DM Serif Display and Manrope fonts
  public/robots.txt       crawler rules (keeps /admin out of search, lists sitemap)
  public/sitemap.xml      sitemap for search engines (home page)
  public/404.html         friendly "page not found" page
  vite.config.js          build config for both pages (public site + admin)
  scripts/make-portable.mjs  creates the "open-me" folder
  scripts/build-images.py    rebuilds the WebP photos, favicons and OG cover
  scripts/images-src/        original JPG photos (not shipped in public/)
  open-me/index.html      double-click public site (no install needed)
  open-me/admin.html      double-click admin panel (no install needed)
  backend/                .NET API (Bookings) with EF Core and SQL Server


CREDITS
Photos: Pexels (free to use under the Pexels licence).
Fonts: DM Serif Display and Manrope (SIL Open Font License).
Admin panel uses DM Sans and JetBrains Mono (SIL Open Font License).
This is a frontend demo. Prices, dates and reviews are sample content.
