import { useState, useEffect } from 'react';

export const useFetch = (apiFunction, dependencies = [], initialData = null) => {
  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiFunction();
        setData(response.data);
      } catch (err) {
        setError(err.response?.data || err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  const refetch = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFunction();
      setData(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { data, isLoading, error, refetch };
};