import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes FIRST
  app.get("/api/auth/spotify/url", (req, res) => {
    const redirectUri = `${process.env.APP_URL}/api/auth/spotify/callback`;
    const scope = 'user-read-private user-read-email user-read-recently-played user-top-read user-library-read';
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: process.env.SPOTIFY_CLIENT_ID || '',
      scope,
      redirect_uri: redirectUri,
      show_dialog: 'true'
    });
    res.json({ url: `https://accounts.spotify.com/authorize?${params.toString()}` });
  });

  app.get("/api/auth/spotify/callback", async (req, res) => {
    const code = req.query.code as string;
    const redirectUri = `${process.env.APP_URL}/api/auth/spotify/callback`;
    
    try {
      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': 'Basic ' + Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64')
        },
        body: new URLSearchParams({
          code,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code'
        })
      });
      const data = await response.json();
      
      res.send(`
        <html><body><script>
          if (window.opener) {
            window.opener.postMessage({ type: 'SPOTIFY_AUTH_SUCCESS', token: '${data.access_token}' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>Autenticação concluída. Você pode fechar esta janela.</p>
        </body></html>
      `);
    } catch (err) {
      res.send('Erro durante a autenticação com o Spotify.');
    }
  });

  app.get("/api/auth/deezer/url", (req, res) => {
    const redirectUri = `${process.env.APP_URL}/api/auth/deezer/callback`;
    const params = new URLSearchParams({
      app_id: process.env.DEEZER_APP_ID || '',
      redirect_uri: redirectUri,
      perms: 'basic_access,email,listening_history'
    });
    res.json({ url: `https://connect.deezer.com/oauth/auth.php?${params.toString()}` });
  });

  app.get("/api/auth/deezer/callback", async (req, res) => {
    const code = req.query.code as string;
    if (!code) return res.status(400).send('No code provided');

    try {
      const response = await fetch(`https://connect.deezer.com/oauth/access_token.php?app_id=${process.env.DEEZER_APP_ID}&secret=${process.env.DEEZER_APP_SECRET}&code=${code}&output=json`);
      const text = await response.text();
      let token = '';
      try {
        const data = JSON.parse(text);
        token = data.access_token;
      } catch (e) {
        const params = new URLSearchParams(text);
        token = params.get('access_token') || '';
      }

      res.send(`
        <html><body><script>
          if (window.opener) {
            window.opener.postMessage({ type: 'DEEZER_AUTH_SUCCESS', token: '${token}' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>Autenticação concluída. Você pode fechar esta janela.</p>
        </body></html>
      `);
    } catch (error) {
      console.error('Deezer auth error:', error);
      res.status(500).send('Authentication failed');
    }
  });

  app.get('/api/deezer/*', async (req, res) => {
    const endpoint = req.params[0];
    const query = new URLSearchParams(req.query as any).toString();
    const url = `https://api.deezer.com/${endpoint}?${query}`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: 'Deezer API proxy error' });
    }
  });

  app.get('/api/lastfm', async (req, res) => {
    const query = new URLSearchParams(req.query as any);
    query.append('api_key', process.env.LASTFM_API_KEY || '');
    query.append('format', 'json');
    const url = `https://ws.audioscrobbler.com/2.0/?${query.toString()}`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: 'Last.fm API proxy error' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
