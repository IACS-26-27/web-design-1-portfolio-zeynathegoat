# Open, preview, and save your project

## Codespaces or VS Code

Run `npm start` in the terminal. Open port **5500** in Codespaces, or visit http://localhost:5500 locally. Save your file and Live Server reloads the preview. Stop the server with Ctrl+C. Node.js is required and the first run may need internet access. If the port is busy, stop the earlier preview first.

## GitHub in the browser (press period)

Open your own repository on github.com and press `.` to open github.dev. Edit files, save, and use Source Control to commit your changes. github.dev has **no terminal or running web server**, so `npm start` cannot run there.

Preview your committed changes at your GitHub Pages URL in a separate tab, then refresh. Pages may take a minute or two to deploy. If Pages is not enabled yet, ask Mr. Hinkle to enable deployment from **main / (root)**. You can also download the repository ZIP, extract it, and open `index.html` in a browser. Keep the whole folder together so CSS, images, and scripts can load.

## StackBlitz

Open your own repository in Codeflow using `https://pr.new/OWNER/REPO`. Replace OWNER and REPO with the owner and name from your GitHub URL. Run `npm start` if the preview does not start automatically. The classic `https://stackblitz.com/github/OWNER/REPO` importer can preview a copy, but does not itself grant write access to your repository; use Codeflow for the GitHub commit/push workflow. Private repositories or school organization permissions may prevent import; show Mr. Hinkle the access error rather than creating a replacement repository.

## Back up before you leave

Save, commit, and push/sync. Then open github.com and check that a changed file contains your latest work. If StackBlitz puts changes on another branch, give Mr. Hinkle that branch link and merge into main before expecting Pages to update. Saving a file in an editor alone does not publish or back it up to GitHub.

The pages themselves use ordinary relative HTML/CSS/script links: you can view the site directly in a browser without a build step or an API key. npm is only a convenient preview server.
