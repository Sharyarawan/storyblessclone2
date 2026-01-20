import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Trash2, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('');
  const [author, setAuthor] = useState('');
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stories, setStories] = useState([]);
  const [fetching, setFetching] = useState(false);

    const categories = [
    { label: 'Crime', value: 'crime' },
    { label: 'Politics', value: 'politics' },
    { label: 'Health', value: 'health' },
    { label: 'Economy', value: 'economy' },
    { label: 'Culture', value: 'culture' },
    { label: 'Social', value: 'social' },
    { label: 'Technology', value: 'technology' },
    { label: 'Environment', value: 'environment' },
    { label: 'Entertainment', value: 'entertainment' },
    { label: 'Pets', value: 'pets' },
    { label: 'Business', value: 'business' },
    { label: 'Sports', value: 'sports' },
    { label: 'Interesting', value: 'interesting' },
    { label: 'Blog', value: 'blog' },
    { label: 'Novels', value: 'novels' },
    { label: 'Story', value: 'story' },
  ];

  const fetchStories = async () => {
    setFetching(true);
    try {
      const response = await fetch('/api/stories');
      if (response.ok) {
        const data = await response.json();
        setStories(data);
      }
    } catch (error) {
      console.error('Error fetching stories:', error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchStories();
    }
  }, [isLoggedIn]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('excerpt', excerpt);
    formData.append('category', category);
    formData.append('author', author);
    if (image) formData.append('image', image);
    if (video) formData.append('video', video);

    try {
      const response = await fetch('/api/stories', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        toast.success('Story uploaded successfully!');
        setTitle(''); setContent(''); setExcerpt(''); setCategory(''); setAuthor(''); setImage(null); setVideo(null);
        fetchStories();
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(`Failed to upload story: ${errorData.message || response.statusText}`);
      }
    } catch (error) {
      toast.error('Error uploading story');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this story?')) return;
    
    try {
      const response = await fetch(`/api/stories/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        toast.success('Story deleted');
        fetchStories();
      } else {
        toast.error('Failed to delete story');
      }
    } catch (error) {
      toast.error('Error deleting story');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'shariawan' && password === '@sharyarawan333') {
      setIsLoggedIn(true);
      toast.success('Login Successful');
    } else {
      toast.error('Invalid Credentials');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="container mx-auto p-6 max-w-md mt-20">
        <Card>
          <CardHeader>
            <CardTitle>Admin Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <Button type="submit" className="w-full">Login</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Admin Dashboard - Post Story</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Story title" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Author</label>
                <Input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author name" required />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select onValueChange={setCategory} required value={category}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Excerpt</label>
              <Input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short summary" required />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Storyline (Content)</label>
              <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your full story here..." className="min-h-[200px]" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Image Upload</label>
                <Input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Video Upload</label>
                <Input type="file" accept="video/*" onChange={(e) => setVideo(e.target.files[0])} />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="animate-spin mr-2" /> : null}
              {loading ? 'Uploading...' : 'Upload Story'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Manage Stories</CardTitle>
        </CardHeader>
        <CardContent>
          {fetching ? (
            <div className="flex justify-center p-8">
              <Loader2 className="animate-spin h-8 w-8 text-gray-500" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {stories.map((story) => (
                    <tr key={story.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{story.title}</td>
                      <td className="px-4 py-3 capitalize">{story.category}</td>
                      <td className="px-4 py-3">{new Date(story.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <Button 
                          variant="destructive" 
                          size="icon"
                          onClick={() => handleDelete(story.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {stories.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                        No stories uploaded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}