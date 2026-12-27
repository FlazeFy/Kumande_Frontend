# Deploy the Kumande frontend to DomaiNesia (cPanel)

This guide takes you from an empty hosting account to a live, checked website. For every later release, start at section 6. If the website is already online, do section 1, and then section 6.

**What you deploy:** a Gatsby 5 website. You build it on your computer. The result is plain HTML, CSS, and JavaScript files, and you upload only those to cPanel. Nothing is built on the server, and no Node.js process runs there, so there is no port and no start command. You don't need **Setup Node.js App**.

**What this guide does not cover:** the API (Laravel, in its own repository) with its database, migrations, and seeds. It has its own `DEPLOYMENT.md`. Deploy the API first. That is also why this guide has no section about databases or migrations.

Replace these placeholders everywhere:

| Placeholder | Meaning |
|---|---|
| `yourdomain.com` | The address of this website |
| `api.yourdomain.com` | The address of the main API |
| `maps.yourdomain.com` | The address of the map pin service |
| `analyze.yourdomain.com` | The address of the body analysis service |
| `WEB_FOLDER` | The folder of this website on the server. See section 4.1 |

Lines marked `TODO: confirm` could not be confirmed from this repository or from the documentation of DomaiNesia and cPanel. Many guides of DomaiNesia are some years old, so a menu can have another name now. Use the search field of cPanel to find it.

## 0. Requirements

### Hosting and tools

| What | Needed |
|---|---|
| Hosting plan | Any DomaiNesia plan with cPanel. The website only needs space for files (about 40 MB). The API needs more, see its own guide |
| Node.js on the server | Not needed |
| Node.js on your computer | 22.7 or newer. Gatsby needs 18, and the unit tests need 22.7 |
| Package manager | npm, because the repository has a `package-lock.json` |
| Zip tool | macOS and Linux: `zip` and `unzip`. Windows 10 or 11: the built-in `tar.exe` |

### Accounts and access

- MyDomaiNesia, with access to the hosting and the domain. Open cPanel from there: **My Services**, choose the hosting, then **Login to cPanel**
- The Git repository
- The Firebase project of the app (image uploads, and a copy of some data)
- The Google Cloud project that owns the Google Maps key
- Someone who has the files that are not in Git (section 1.1)

### Services that must be online first

- [ ] The main API is reachable at `https://api.yourdomain.com`. It must use HTTPS, because a browser blocks HTTP requests from an HTTPS page.
- [ ] The API allows requests from your website (CORS). `config/cors.php` of the API currently allows every origin.
- [ ] The version of the API has every route that this version of the website uses.

### Who runs what

| Step | Where it runs |
|---|---|
| Unit tests, `npm ci`, `npm run build`, making the zip | Your computer |
| Uploading and extracting the zip | You, in cPanel, for every release |
| Renewing the SSL certificate | DomaiNesia, when AutoSSL is on |
| Database migrations and seeds | Not part of this project. See the API repository |

## 1. Prepare the project

Do 1.1 to 1.3 once, before the first deployment. Do 1.5 before every release.

### 1.1 Get the files that are not in Git

A fresh clone cannot be built. Copy these files from a teammate or a backup:

| File or folder | Used for | When it is missing |
|---|---|---|
| `src/modules/firebase/init.js` | Firebase settings. Exports `db` and `storage` | The build fails |
| `public/logo.png` | Logo and favicon | The build fails |
| `public/digital-alarm-2-151919.mp3` | Alarm sound of the schedule | The build fails |
| `public/icons/` | Icons of the pages | The build **passes**, but the pictures are missing |
| `public/logo_text.png`, `public/avatars/` | Original images | Nothing in the code uses them now. Keep them |

> **Never run `npm run clean`.** It deletes `public/`, which holds the only copy of these images on your computer. Git cannot restore them. Keep a backup somewhere else.

`src/design_token/secret/` holds a Firebase admin key. The website does not use it. It must never be in the zip.

### 1.2 Turn off the sample answers of the chat

The chat page shows made-up answers while this flag is `true`. In `src/modules/chat/send_chat.js`, set:

```js
export const is_mock = false
```

Only do this when the API has `POST /api/v1/chat`. Commit the change.

### 1.3 Set up the Google and Firebase projects

**Google Maps.** The key is written in these files, so every visitor can see it:

- `src/molecules/container_maps.js`
- `src/pages/maps/usecases/get_maps_board.js`
- `src/pages/medstory/reminder/usecases/post_reminder.js`

In Google Cloud, limit the key so nobody else can use it at your cost:

1. Open **APIs & Services → Credentials**, and open the key.
2. Under the application restrictions, choose websites, and add `https://yourdomain.com/*` and `https://www.yourdomain.com/*`.
3. Under the API restrictions, allow only the Maps JavaScript API.

**Firebase.** The website writes to Firestore and Firebase Storage without a Firebase sign-in. The rules of the project decide if that works, and who else can do it. When Firestore refuses a write, saving a budget, a schedule, or a weight fails, even when the API works.

`TODO: confirm` the Firestore and Storage rules in the Firebase console. Rules in test mode stop working after a set date, and open rules let anyone write.

### 1.4 Things to know about the build

- **Variables are fixed at build time.** The addresses of the API are written into the JavaScript files. After you change a variable, the website must be built again.
- **A missing variable does not stop the build.** The website then sends its requests to `undefined/api/v1/...`.
- **Port:** none. Port 3001 in `package.json` is only for your computer.
- **Health check:** the website has no health route. Use `/assistant_guide.json`, a small file that is always part of the build.
- **Error logging:** the website has none. Its errors only appear in the console of the browser. Errors of the API are in the logs of the API.
- **Files written while running:** none. Uploaded images go to Firebase Storage, so a new release cannot delete them.
- **Cron jobs and workers:** none in this project.
- **Text of the mascot:** after a change in `src/modules/assistant/default_guide.js`, run `npm run guide` and commit `static/assistant_guide.json`. The build does not do this.

### 1.5 Test the production build on your computer

1. Stop the dev server (`npm start`). It uses the same folders as the build.

2. Install the exact packages, and run the unit tests:

   ```shell
   npm ci
   npm run test:assistant
   npm run test:ingredient
   npm run test:body
   npm run test:smartdoc
   npm run test:register
   npm run test:workout
   npm run test:dashboard
   npm run test:chat
   ```

   Every test must pass. `npm test` does not work in this project.

3. Build with the live addresses. Variables of the terminal win over the ones in `.env.production`.

   macOS and Linux:

   ```bash
   GATSBY_API_URL=https://api.yourdomain.com \
   GATSBY_MAPS_API_URL=https://maps.yourdomain.com \
   GATSBY_ANALYZE_API_URL=https://analyze.yourdomain.com \
   npm run build
   ```

   Windows (PowerShell):

   ```powershell
   $env:GATSBY_API_URL = "https://api.yourdomain.com"
   $env:GATSBY_MAPS_API_URL = "https://maps.yourdomain.com"
   $env:GATSBY_ANALYZE_API_URL = "https://analyze.yourdomain.com"
   npm run build
   ```

   The build must end without an error, and `public/index.html` must be new.

4. Look at the result:

   ```shell
   npm run serve
   ```

   Open `http://localhost:3001`. This page uses the **live** API, so don't change real data. Stop it with `Ctrl+C`.

   `npm run serve` does not read `.htaccess`. It finds the pages of section 4.3 without the rules, so it cannot show that they work.

## 2. Create the deployment package

The zip holds the finished website, not the source code. Build it in a **new, empty folder**. The reason: `public/` in the repository also has the output of old builds, and `gatsby build` does not remove it.

| In the zip | Not in the zip |
|---|---|
| Everything that the build puts in `public/` | The source code, `node_modules/`, `.cache/`, `.git/` |
| | `.env` and every `.env.*` file |
| | `src/design_token/secret/` and every other key |
| | `*.map` and `webpack.stats.json`. The website doesn't need them, and the maps contain the source code |

Run 2.1 to 2.3 in one terminal, and start in the root of the repository. `git status` must be clean, so the name of the zip matches a commit.

### 2.1 Copy the source to an empty folder

The command lists what is copied, so a secret file can never slip in by accident.

macOS and Linux:

```bash
NAME="kumande-frontend-$(date +%Y%m%d)-$(git rev-parse --short HEAD)"
rm -rf ../kumande-build ../kumande-source.tar
mkdir ../kumande-build
tar -cf ../kumande-source.tar \
  --exclude "src/design_token/secret" --exclude ".DS_Store" --exclude "*.test.js" --exclude "public/icons/icon-*" \
  package.json package-lock.json .babelrc \
  gatsby-browser.js gatsby-config.js gatsby-node.js gatsby-ssr.js \
  postcss.config.js tailwind.config.js \
  src static \
  public/logo.png public/logo_text.png public/digital-alarm-2-151919.mp3 \
  public/icons public/avatars
tar -xf ../kumande-source.tar -C ../kumande-build
rm ../kumande-source.tar
cd ../kumande-build
```

Windows (PowerShell):

```powershell
$name = "kumande-frontend-$(Get-Date -Format yyyyMMdd)-$(git rev-parse --short HEAD)"
if (Test-Path ..\kumande-build) { Remove-Item -Recurse -Force ..\kumande-build }
mkdir ..\kumande-build
tar.exe -cf ..\kumande-source.tar `
  --exclude "src/design_token/secret" --exclude ".DS_Store" --exclude "*.test.js" --exclude "public/icons/icon-*" `
  package.json package-lock.json .babelrc `
  gatsby-browser.js gatsby-config.js gatsby-node.js gatsby-ssr.js `
  postcss.config.js tailwind.config.js `
  src static `
  public/logo.png public/logo_text.png public/digital-alarm-2-151919.mp3 `
  public/icons public/avatars
tar.exe -xf ..\kumande-source.tar -C ..\kumande-build
Remove-Item ..\kumande-source.tar
cd ..\kumande-build
```

### 2.2 Build and create the zip

Use the live addresses of section 3. They are written into the files now, and cannot be changed on the server.

macOS and Linux:

```bash
npm ci
GATSBY_API_URL=https://api.yourdomain.com \
GATSBY_MAPS_API_URL=https://maps.yourdomain.com \
GATSBY_ANALYZE_API_URL=https://analyze.yourdomain.com \
npm run build
cd public
zip -rqX "../../$NAME.zip" . -x "*.map" "webpack.stats.json" "*.DS_Store"
cd ..
ls -lh "../$NAME.zip"
```

Windows (PowerShell). Don't use `Compress-Archive`: PowerShell 5.1 stores paths with a backslash, and a Linux server cannot read them as folders.

```powershell
npm ci
$env:GATSBY_API_URL = "https://api.yourdomain.com"
$env:GATSBY_MAPS_API_URL = "https://maps.yourdomain.com"
$env:GATSBY_ANALYZE_API_URL = "https://analyze.yourdomain.com"
npm run build
tar.exe -a -c -f "..\$name.zip" --exclude "*.map" --exclude "webpack.stats.json" -C public .
Get-Item "..\$name.zip"
```

**Stop if the build shows an error.** The zip would then be incomplete.

### 2.3 Check the zip

macOS and Linux:

```bash
echo "Must show 4 lines:"
unzip -Z1 "../$NAME.zip" | grep -xE "index.html|404.html|logo.png|consume/\[slug\]/index.html"
echo "Must show nothing:"
unzip -Z1 "../$NAME.zip" | grep -iE "\.env|secret|adminsdk|node_modules/|\.git/|\.cache/|\.map$|^src/|\.htaccess"
echo "Must show nothing (addresses of a local API):"
grep -rlE "127\.0\.0\.1:(8000|2000|9000)" public --include="*.js"
echo "Must show at least one file:"
grep -rl "https://api.yourdomain.com" public --include="*.js" | head -3
```

Windows (PowerShell):

```powershell
"Must show 4 lines:"
tar.exe -tf "..\$name.zip" | Select-String '^(\./)?(index\.html|404\.html|logo\.png|consume/\[slug\]/index\.html)$'
"Must show nothing:"
tar.exe -tf "..\$name.zip" | Select-String '\.env|secret|adminsdk|node_modules/|\.git/|\.cache/|\.map$|^(\./)?src/|\.htaccess'
"Must show nothing (addresses of a local API):"
Get-ChildItem public -Recurse -Filter *.js | Select-String -List '127\.0\.0\.1:(8000|2000|9000)' | Select-Object Path
"Must show at least one file:"
Get-ChildItem public -Recurse -Filter *.js | Select-String -List -SimpleMatch 'https://api.yourdomain.com' | Select-Object -First 3 Path
```

`index.html` must be at the top of the zip, not in a folder. After the release you can delete the `kumande-build` folder. Keep the zip, because section 7 needs it.

## 3. Environment variables

These are all the variables that the website reads. All three are needed **at build time**, on your computer (section 2.2). None is read on the server, so there is nothing to set in cPanel.

| Variable | Example | Required | Purpose |
|---|---|---|---|
| `GATSBY_API_URL` | `https://api.yourdomain.com` | Required | The main API. Used by sign-in and nearly every page |
| `GATSBY_MAPS_API_URL` | `https://maps.yourdomain.com` | Optional | The pins on the Maps page. Without it, that page shows an error |
| `GATSBY_ANALYZE_API_URL` | `https://analyze.yourdomain.com` | Optional | The analysis on My Body Info. Without it, that page shows an error message |

- Write the address without `/api/v1` and **without a slash at the end**. The code adds `/api/v1/...`.
- Never use `localhost` or `127.0.0.1`. That is the computer of the visitor, not your server.
- **These values are public.** Every variable that starts with `GATSBY_` is written into files that visitors download. Never put a password or a secret key in one. The Gemini key belongs to the API.
- `TODO: confirm` the live addresses of the map and analysis services. They are separate services, and their code is not in this repository or in the API repository.

Not a variable, but also a setting: the Firebase settings are in `src/modules/firebase/init.js`, and the Google Maps key is in the three files of section 1.3.

## 4. Deploy in cPanel

### 4.1 Connect the domain and find the folder

1. If the domain does not point to the hosting yet, open the domain in MyDomaiNesia, and set the nameservers in the **Nameserver** tab. Use the ones that MyDomaiNesia shows for your hosting, because they can differ per customer.
2. In cPanel, open **Domains**.
3. For a new subdomain or an extra domain, click **Create A New Domain**, enter the name, and turn off **Share document root**, so it gets its own folder.
4. Note the **Document Root** of the website. For the main domain it is `public_html`. This folder is the `WEB_FOLDER` in this guide.

> **`public_html` can also hold the folders of other domains, like the API.** Never delete, rename, or empty the whole folder.

### 4.2 Upload the files

1. In cPanel, open **File Manager**. Click **Settings**, turn on **Show Hidden Files (dotfiles)**, and save. Without it you can't see `.htaccess`.
2. Open `WEB_FOLDER`.
3. Is there already a website? Make a backup first (section 7.1). In an empty hosting account, delete the example page (`default.html` or an example `index.html`).
4. Click **Upload**, and choose the zip of section 2. Wait until the bar is full, and go back to the File Manager.
5. Select the zip, click **Extract**, check that the path is `WEB_FOLDER`, and confirm.
6. Click **Reload**. `index.html` must be directly in `WEB_FOLDER`, not in a folder below it.
7. Delete the zip from the server, so visitors can't download it.

### 4.3 Add the address rules (once)

Some pages have a changing part in their address, like `/consume/fried-rice`. Gatsby builds one file for all of them (`consume/[slug]/index.html`). Without these rules, opening or reloading such an address gives a 404.

1. In `WEB_FOLDER`, select `.htaccess`, and click **Edit**. If there is none, create it with **+ File**.
2. **Keep the lines that are already there.** cPanel adds its own, for example for HTTPS or the PHP version.
3. Add this at the end, and save:

```apache
# BEGIN Kumande
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
    RewriteEngine On

    # Pages with a changing part in the address
    RewriteRule ^consume/[^/]+/?$ /consume/[slug]/index.html [L]
    RewriteRule ^list/[^/]+/?$ /list/[id]/index.html [L]
    RewriteRule ^document/consume/[^/]+/?$ /document/consume/[slug]/index.html [L]
    RewriteRule ^document/payment/[^/]+/?$ /document/payment/[month_year]/index.html [L]
</IfModule>
# END Kumande
```

The zip has no `.htaccess` on purpose, so a release never overwrites these lines. When a new page with a `[bracket]` folder is added in `src/pages/`, add a rule for it here and on the server.

### 4.4 Turn on SSL

1. Open **SSL/TLS Status** in cPanel. If the domain has no valid certificate, select it, and click **Run AutoSSL**. The domain must already point to the hosting.
2. When the certificate is valid, open **Domains**, and turn on **Force HTTPS Redirect** for the domain. A guide of DomaiNesia uses its own menu **Force to HTTPS** instead. `TODO: confirm` which one your cPanel has. Use only one of them.
3. Open `.htaccess` again, and check that the lines between `BEGIN Kumande` and `END Kumande` are still there.

## 5. Verify

### 5.1 Checks in the terminal

macOS and Linux:

```bash
SITE=https://yourdomain.com
for P in / /login/ /assistant_guide.json /logo.png /icons/Eat.png /consume/test /list/test /document/payment/Dec_2026 /this-page-does-not-exist; do
  printf "%-28s %s\n" "$P" "$(curl -sL -o /dev/null -w '%{http_code}' "$SITE$P")"
done
```

Windows (PowerShell):

```powershell
$site = "https://yourdomain.com"
foreach ($p in "/", "/login/", "/assistant_guide.json", "/logo.png", "/icons/Eat.png", "/consume/test", "/list/test", "/document/payment/Dec_2026", "/this-page-does-not-exist") {
  "{0,-28} {1}" -f $p, (curl.exe -sL -o NUL -w "%{http_code}" "$site$p")
}
```

| Address | Expected | What it proves |
|---|---|---|
| `/`, `/login/` | 200 | The website is live |
| `/assistant_guide.json` | 200 | The files of `static/` were uploaded |
| `/logo.png`, `/icons/Eat.png` | 200 | The images were in the build |
| `/consume/test`, `/list/test`, `/document/payment/Dec_2026` | 200 | The rules of section 4.3 work |
| `/this-page-does-not-exist` | 404 | Unknown pages are not hidden behind a rule |

Check HTTPS and the API. On Windows, write `curl.exe` instead of `curl`:

```shell
curl -sI http://yourdomain.com
curl -si -H "Accept: application/json" -H "Origin: https://yourdomain.com" https://api.yourdomain.com/api/v1/tag/my
```

- The first one must show a redirect (301 or 302) to `https://`.
- The second one must show status 401, because you are not signed in, and a line `Access-Control-Allow-Origin`. This proves that the API is online and accepts the website.

### 5.2 Checks in the browser

Use a test account, not the account of a real user. Open the developer tools of the browser (F12) on the **Network** tab.

- [ ] Sign in. The request goes to `https://api.yourdomain.com/api/v1/login`, not to `undefined` or `127.0.0.1`.
- [ ] The dashboard shows its cards, and the **Console** tab shows no red errors about CORS or mixed content.
- [ ] Open a meal from the history, and reload the page. It shows the same meal.
- [ ] Add a meal, check that it is in the history, and delete it.
- [ ] Add a budget for a month without one. This tests Firestore. Delete it after the check.
- [ ] Add a reminder with an image. This tests Firebase Storage. Delete it after the check.
- [ ] Open **Maps**. The map loads without "For development purposes only".
- [ ] Open **Chat**. It does not say that the answers are samples.
- [ ] Turn on dark mode in **Settings**, and open the website on a phone.

### 5.3 Where to read the logs

| Log | Where |
|---|---|
| Build log | Your terminal. The server builds nothing |
| Errors of the web server (403, 500, a wrong line in `.htaccess`) | cPanel → **Errors**. It shows the last 300 lines |
| Errors of the website | The browser: F12 → **Console** and **Network** |
| Errors of the API | See the guide of the API |

## 6. Redeploy a new version

1. [ ] Merge the changes, and check that `git status` is clean.
2. [ ] Does the release need a new version of the API? Deploy the API and run its migrations first.
3. [ ] Is there a new variable in the code? Add it to the build commands of 1.5 and 2.2, and to section 3.
4. [ ] Run the unit tests (section 1.5).
5. [ ] Create and check the zip (section 2).
6. [ ] Back up the live version (section 7.1).
7. [ ] Upload and extract the zip in `WEB_FOLDER`, and delete it from the server (section 4.2).
8. [ ] In the File Manager, check that the date of `index.html` is new. `TODO: confirm` in your cPanel that **Extract** replaces existing files. If the date is old, delete `index.html`, `404.html`, and the folders that are also in the zip, and extract again.
9. [ ] Is there a new page with a `[bracket]` folder? Add its rule (section 4.3).
10. [ ] Do the checks of section 5.
11. [ ] Tag the release:

    ```shell
    git tag release-YYYYMMDD
    git push origin release-YYYYMMDD
    ```

**What is overwritten:** every file with the same name. `.htaccess`, the certificate, and the folders of other domains stay.

**What is left behind:** the JavaScript and CSS files of older versions, because their names change with each build. They do no harm, and help a visitor who still has the old version open. A page that you removed from the code also stays online until you delete its folder.

**Only a variable changed?** You still have to build and upload again.

**Do you have SSH?** Then you can replace the upload with these commands. DomaiNesia uses port 64000. Run them in the `kumande-build` folder, in the terminal of section 2:

```bash
scp -P 64000 "../$NAME.zip" CPANEL_USER@SERVER_HOST:
ssh -p 64000 CPANEL_USER@SERVER_HOST "unzip -oq ~/$NAME.zip -d ~/WEB_FOLDER && rm ~/$NAME.zip"
```

`CPANEL_USER` and `SERVER_HOST` are in the email with your account information.

## 7. Roll back

### 7.1 Back up before each release

| What | How |
|---|---|
| The live version | Keep the zips of the last 3 releases on your computer. They have the commit in their name |
| The live version, when you have no zip of it | In the File Manager, select the files and folders of this website, **also `.htaccess`**, but not the folders of other domains. Click **Compress**, choose zip, download the file, and delete it from the server |
| `.htaccess` | Download it before you change it |
| `src/modules/firebase/init.js` and the images in `public/` | Keep a copy outside your computer. They are not in Git |
| The values of the variables | Keep them in a password manager. They are only on your computer |
| The database | It belongs to the API. Make a backup there before a release that runs migrations. Follow the guide of the API |

### 7.2 Go back to the previous version

1. Upload the zip of the previous version to `WEB_FOLDER`, and extract it (section 4.2). It replaces the files of the new version.
2. Delete the zip from the server.
3. Do the checks of section 5.

No zip? Check out the tag of the old release (`git checkout release-YYYYMMDD`), build it again with section 2, and upload it.

**The last way:** DomaiNesia offers **JetBackup** in cPanel, which can restore single files and folders from an earlier day. Restore only the files of this website. It overwrites what is there now. `TODO: confirm` how often your plan makes a backup, and how long it is kept.

**Before you roll back, check the API.** An old website may not work with a new API. When a release changed both, roll back the website first, then the API. A database that was already migrated must be handled with the guide of the API.

## 8. Troubleshooting

| Error | Cause | Fix |
|---|---|---|
| `Can't resolve './init'` or `'../firebase/init'` during the build | `src/modules/firebase/init.js` is missing. Git ignores it | Get the file (1.1), and start again with 2.1 |
| `ENOENT: no such file or directory, open './public/logo.png'` | The images of `public/` are missing | Same as above |
| The build passes, but icons are missing | `public/icons/` is missing | Same as above |
| The home page shows 403 or a list of files | `index.html` is not directly in `WEB_FOLDER`, or was not extracted | Check the folder (4.2). Folders normally have the permission 755, and files 644 |
| The example page of the hosting still shows | An old `default.html` or `index.html` | Delete it, and extract the zip again |
| Every page shows 500 after a change in `.htaccess` | A wrong line in `.htaccess` | Read cPanel → **Errors**, and restore your copy of the file |
| `/consume/...` or `/list/...` gives 404 after a reload | The rules are missing, or are in the `.htaccess` of another folder | Do 4.3 again |
| The browser says "too many redirects" | HTTPS is forced twice, for example by cPanel and by Cloudflare | Keep only one. With Cloudflare, set SSL to **Full** |
| AutoSSL fails | The domain does not point to the hosting yet | Check the nameservers (4.1), wait, and run AutoSSL again |

| Requests go to `undefined/api/v1/...` | A variable was missing, or had another name, during the build | Fix it in 2.2, build, and upload again |
| Requests go to `127.0.0.1` | The value of `.env.example` was used | Set the live address, build, and upload again |
| `blocked by CORS policy` in the console | The API does not allow the website, or the API gave an error page | Open the API address itself first. Then check `config/cors.php` of the API |
| `Mixed Content` in the console | The website uses HTTPS and the API address starts with `http://` | Use `https://` in the variable, build, and upload again |
| The old version still shows | Cache, or the files were not replaced | Reload with Ctrl+Shift+R, or Cmd+Shift+R on a Mac. Then check the date of `index.html` (section 6). If you use Cloudflare, clear its cache too |
| The map shows `RefererNotAllowedMapError` | The domain is not allowed for the Google Maps key | Add it in Google Cloud (1.3) |
| Saving a budget, a schedule, or a weight says "Something went wrong!" or "Something wrong happen", and the API got no request | The rules of Firestore do not allow it | Check the rules in the Firebase console (1.3) |
| An image upload says "Upload Failed" | The rules of Firebase Storage do not allow it | Check the rules in the Firebase console (1.3) |
| The chat says that its answers are samples | `is_mock` is `true` | See 1.2 |

## Sources

DomaiNesia (in Indonesian):

- [Log in to cPanel](https://www.domainesia.com/panduan/cara-login-cpanel/)
- [Upload a website](https://www.domainesia.com/panduan/panduan-upload-file-website-ke-hosting/)
- [Find the folder of a website](https://www.domainesia.com/panduan/cara-melihat-letak-folder-website/) and [create a subdomain](https://www.domainesia.com/panduan/cara-membuat-subdomain-di-cpanel/)
- [Set up a domain](https://www.domainesia.com/panduan/panduan-setting-domain/)
- [AutoSSL](https://www.domainesia.com/panduan/cara-install-ssl-otomatis-autossl/) and [force HTTPS](https://www.domainesia.com/panduan/cara-mengarahkan-https-otomatis/)
- [SSH](https://www.domainesia.com/panduan/cara-akses-ssh-di-cpanel-hosting/)
- [Restore files with JetBackup](https://www.domainesia.com/panduan/restore-spesifik-file-atau-folder-jetbackup/)

cPanel:

- [File Manager](https://docs.cpanel.net/cpanel/files/file-manager/), [Domains](https://docs.cpanel.net/cpanel/domains/domains/), [SSL/TLS Status](https://docs.cpanel.net/cpanel/security/ssl-tls-status/), and [Errors](https://docs.cpanel.net/cpanel/metrics/errors/)
