import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import fs from 'fs';
import { db } from './db.js';
import { stories } from './schema.js';
import { desc, eq } from 'drizzle-orm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));
app.use(cors());

// Uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// API Routes
app.post('/api/stories', upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, content, excerpt, category, author } = req.body;
    const files = req.files;
    
    const imageUrl = (files && files['image'] && files['image'][0]) ? `/uploads/${files['image'][0].filename}` : null;
    const videoUrl = (files && files['video'] && files['video'][0]) ? `/uploads/${files['video'][0].filename}` : null;

    const [newStory] = await db.insert(stories).values({
      title,
      content,
      excerpt,
      category,
      author,
      image_url: imageUrl,
      video_url: videoUrl,
    }).returning();

    res.status(201).json(newStory);
  } catch (error) {
    console.error("Post Error:", error);
    res.status(500).json({ error: 'Failed to create story', details: error.message });
  }
});

app.get('/api/stories', async (req, res) => {
  try {
    const allStories = await db.select().from(stories).orderBy(desc(stories.created_at));
    res.json(allStories);
  } catch (error) {
    console.error("Get Error:", error);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
});

app.get('/api/stories/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const [story] = await db.select().from(stories).where(eq(stories.id, parseInt(id)));
      if (story) {
        res.json(story);
      } else {
        res.status(404).json({ error: 'Story not found' });
      }
    } catch (error) {
      console.error("Get Single Error:", error);
      res.status(500).json({ error: 'Failed to fetch story' });
    }
  });

app.delete('/api/stories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.delete(stories).where(eq(stories.id, parseInt(id)));
    res.json({ message: 'Story deleted successfully' });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ error: 'Failed to delete story' });
  }
});

// Serve frontend static files from build folder
const buildPath = path.join(__dirname, 'frontend', 'build');
app.use(express.static(buildPath));

app.get('/story/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [story] = await db.select().from(stories).where(eq(stories.id, parseInt(id)));
    
    if (story) {
      let html = fs.readFileSync(path.join(buildPath, 'index.html'), 'utf8');
      const imageUrl = story.image_url ? (story.image_url.startsWith('http') ? story.image_url : `${req.protocol}://${req.get('host')}${story.image_url}`) : 'https://placehold.co/1200x630';
      
      const metaTags = `
        <title>${story.title}</title>
        <meta name="description" content="${story.excerpt || ''}" />
        <meta property="og:title" content="${story.title}" />
        <meta property="og:description" content="${story.excerpt || ''}" />
        <meta property="og:image" content="${imageUrl}" />
        <meta property="og:url" content="${req.protocol}://${req.get('host')}/story/${story.id}" />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
      `;
      
      html = html.replace('<title>Story Bless | Interesting Stories</title>', metaTags);
      res.send(html);
    } else {
      res.sendFile(path.join(buildPath, 'index.html'));
    }
  } catch (error) {
    res.sendFile(path.join(buildPath, 'index.html'));
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening at http://0.0.0.0:${port}`);
});
