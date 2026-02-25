import { useState, useCallback } from 'react';

export const useWeather = (fetchFn) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetch = useCallback(async (params) => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetchFn(params);
            setData(result);
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.');
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [fetchFn]);

    const reset = useCallback(() => {
        setData(null);
        setError(null);
        setLoading(false);
    }, []);

    return { data, loading, error, fetch, reset };
};
