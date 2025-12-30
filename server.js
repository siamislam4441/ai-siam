import express from 'express';
import bodyParser from 'body-parser';
import fetch from 'node-fetch';

const app = express();
const PORT = 3000;

// ⚙️ Config - Replace with your GitHub details
const GITHUB_USER = 'siamislam4441';   // Example: siamislam
const REPO = '-ai-movie-service';           // Example: movie-drive
const BRANCH = 'main';                        // branch name
const FILE_PATH = 'index.html';               // file to update
const TOKEN = process.env.TOKEN;              // Get token from environment variable

if (!TOKEN) {
  console.error("ERROR: Please set your GitHub Personal Access Token in environment variable 'TOKEN'");
  process.exit(1);
}

app.use(bodyParser.urlencoded({ extended: true }));

// Form page
app.get('/', (req, res) => {
  res.send(`
    <h2>Private AI Movie Uploader</h2>
    <form method="POST" action="/add-movie">
      <input name="name" placeholder="মুভির নাম" required><br><br>
      <input name="video" placeholder="ভিডিও URL" required><br><br>
      <input name="download" placeholder="ডাউনলোড URL" required><br><br>
      <input name="toggle" placeholder="Toggle ID" required><br><br>
      <button type="submit">Add Movie</button>
    </form>
  `);
});

// Add movie
app.post('/add-movie', async (req, res) => {
  const { name, video, download, toggle } = req.body;

  const fileUrl = `https://api.github.com/repos/${GITHUB_USER}/${REPO}/contents/${FILE_PATH}?ref=${BRANCH}`;

  try {
    // Fetch current index.html
    const response = await fetch(fileUrl, {
      headers: { Authorization: `token ${TOKEN}` }
    });
    const data = await response.json();
    const sha = data.sha;
    const content = Buffer.from(data.content, 'base64').toString('utf-8');

    // Inject new movie block
    const newMovieHTML = `
<div class="folder" onclick="toggle('${toggle}')">🎬 ${name}</div>
<div class="subfolder" id="${toggle}">
  <div class="link unlock">
    <a href="${video}" target="_blank">▶ ভিডিও দেখো</a> |
    <a href="${download}" target="_blank">⬇ ডাউনলোড</a>
  </div>
</div>`;

    const updatedHTML = content.replace('</body>', `${newMovieHTML}\n</body>`);
    const updatedContent = Buffer.from(updatedHTML).toString('base64');

    // Update GitHub file
    const updateResponse = await fetch(fileUrl, {
      method: 'PUT',
      headers: { 
        Authorization: `token ${TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: `Added movie: ${name}`,
        content: updatedContent,
        sha: sha,
        branch: BRANCH
      })
    });

    if (updateResponse.ok) {
      res.send(`<p>${name} added & pushed to GitHub!</p><a href="/">Back</a>`);
    } else {
      const result = await updateResponse.json();
      res.send(`<p>Error: ${JSON.stringify(result)}</p>`);
    }
  } catch (err) {
    res.send(`<p>Exception: ${err.message}</p>`);
  }
});

app.listen(PORT, () => {
  console.log(`Private AI uploader running on http://localhost:${PORT}`);
});
