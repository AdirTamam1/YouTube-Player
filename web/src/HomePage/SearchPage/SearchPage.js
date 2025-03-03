import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import VideoList from "../../Components/VideoList/VideoList";
import { searchVideos } from "../../axios/dataAccess";
import "./SearchPage.css";

function SearchPage() {
  const [searchParams, ] = useSearchParams();
  const query = searchParams.get("query");
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState('');
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    async function fetchVideos() {
      try {
        const result = await searchVideos(query);
        if (!result || result.length === 0) {
          setSearchResults(`No results found for "${query}"`);
        } else {
          setSearchResults(`Search Results for "${query}"`);
          setVideos(result);
        }
      } catch (error) {
        console.error("Error fetching videos:", error);
        if (error.response && error.response.status === 404) {
          setSearchResults(`No results found for "${query}"`);
        } else {
          setSearchResults(`Could not find videos with "${query}"`);
        } 
        setVideos([]);
      }
    }
    
    // Redirect to login page if empty query
    if (!query) {
      navigate("/");
    } else {
      fetchVideos();
    }
  }, [query, navigate]);

  return (
    <div className="w-100 h-100 w-100 d-flex flex-column align-items-center text-body">
      <h3 className="fw-bold">{searchResults}</h3>
      <div className="SearchPageVideoList row mt-4 g-0 w-100">
        <div className="col-xl-2" />
        <div className="MainColumn col-xl-8">
          <VideoList videos={videos} />
        </div>
        <div className="col-xl-2" />
      </div>
    </div>
  );
}

export default SearchPage;
