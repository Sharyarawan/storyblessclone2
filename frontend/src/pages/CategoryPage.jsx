import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import StoryCard from '../components/StoryCard';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import Footer from '../components/Footer';
import { mockStories } from '../mockData';

  const categories = [
    { label: 'Crime', value: 'crime' },
    { label: 'Politics', value: 'politics' },
    { label: 'Health', value: 'health' },
    { label: 'Economy', value: 'economy' },
    { label: 'Culture', value: 'culture' },
    { label: 'Social', value: 'social' },
    { label: 'Technology', value: 'technology' },
    { label: 'Environment', value: 'environment' },
  ];

  const CategoryPage = () => {
  const { category } = useParams();
  const [filteredStories, setFilteredStories] = useState([]);
  const [displayedStories, setDisplayedStories] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const storiesPerPage = 6;

  useEffect(() => {
    fetch('/api/stories')
      .then(res => res.json())
      .then(data => {
        let stories = data;
        // If it's the home page or category is 'home', show all stories
        if (category && category !== 'home') {
          stories = data.filter(
            (story) => story.category.toLowerCase() === category.toLowerCase()
          );
        }

        if (searchTerm) {
          stories = stories.filter(
            (story) =>
              story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
              story.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
        setFilteredStories(stories);
        setCurrentPage(1);
      })
      .catch(err => console.error("Error fetching stories:", err));
  }, [category, searchTerm]);

  useEffect(() => {
    const indexOfLastStory = currentPage * storiesPerPage;
    const indexOfFirstStory = indexOfLastStory - storiesPerPage;
    setDisplayedStories(Array.isArray(filteredStories) ? filteredStories.slice(indexOfFirstStory, indexOfLastStory) : []);
  }, [currentPage, filteredStories]);

  const totalPages = Math.ceil(filteredStories.length / storiesPerPage);

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categoryTitle = category ? category.toUpperCase() : 'LATEST POST';

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 pb-3 border-b-2 border-gray-900 inline-block">
                {categoryTitle}
              </h1>
            </div>

            {displayedStories.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-8 mb-8">
                  {displayedStories.map((story) => (
                    <StoryCard key={story.id} story={story} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No stories found.</p>
              </div>
            )}
          </div>

          <aside className="lg:w-80">
            <SearchBar onSearch={handleSearch} />
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CategoryPage;