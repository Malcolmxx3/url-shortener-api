require('dotenv').config();
const dns = require('dns');
const { URL } = require('url');
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));
app.use(express.urlencoded({ extended: false }))

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function (req, res) {
  res.json({ greeting: 'hello API' });
});

const urls = {}
let count = 1;

app.get('/api/shorturl/:id', function (req, res) {
  const { id } = req.params;

  const redirectId = Object.entries(urls).find(item => item[1] == id)
  res.status(301).redirect(redirectId[0])
})

app.post('/api/shorturl', async function (req, res) {
  const url = req.body.url;

  async function validateHostname(originalUrl) {
    const hostname = new URL(originalUrl).hostname;
    console.log(hostname);
    await dns.promises.lookup(hostname)
    return true
  }

  if (urls[url]) {
    return res.status(200).json({ original_url: url, short_url: urls[url] })
  }

  if (!/^https?:\/\//i.test(url)) {
    return res.json({ error: "Invalid URL" });
  }
  try {
    await validateHostname(url)
    const id = count++;
    urls[url] = id;
    res.status(200).json({ original_url: url, short_url: id })
  } catch (err) {
    return res.status(400).json({ error: "Invalid Hostname" })
  }

})

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
