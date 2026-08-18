import { FormEvent, useState } from 'react';
import type { Repository, SearchResponse } from './types';

const PER_PAGE = 10;

function App() {
  const [query, setQuery] = useState('');
  const [searchedQuery, setSearchedQuery] = useState('');
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchRepositories = async (searchQuery: string, targetPage: number) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        q: searchQuery,
        page: String(targetPage),
        per_page: String(PER_PAGE),
      });

      const response = await fetch(
        `https://api.github.com/search/repositories?${params.toString()}`,
      );

      if (!response.ok) {
        throw new Error('リポジトリの取得に失敗しました。');
      }

      const data: SearchResponse = await response.json();

      setRepositories(data.items);
      setTotalCount(data.total_count);
      setPage(targetPage);
      setSearchedQuery(searchQuery);
    } catch (err) {
      setRepositories([]);
      setTotalCount(0);
      setError(
        err instanceof Error ? err.message : 'リポジトリの取得に失敗しました。',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setError('リポジトリのキーワードを入力してください。');
      return;
    }

    searchRepositories(trimmedQuery, 1);
  };

  const handlePrevious = () => {
    if (page > 1) {
      searchRepositories(searchedQuery, page - 1);
    }
  };

  const handleNext = () => {
    const maxPage = Math.ceil(Math.min(totalCount, 1000) / PER_PAGE);

    if (page < maxPage) {
      searchRepositories(searchedQuery, page + 1);
    }
  };

  const maxPage = Math.ceil(Math.min(totalCount, 1000) / PER_PAGE);
  const hasResults = repositories.length > 0;

  return (
    <main className="container">
      <section className="search-panel">
        <h1>GitHub リポジトリ検索</h1>

        <form className="search-form" onSubmit={handleSubmit}>
          <input type="text" value={query} onChange={(event) => setQuery(event.target.value)}/>
          <button type="submit" disabled={loading}>
            検索
          </button>
        </form>
      </section>

      {loading && <p className="status">Loading...</p>}
      {error && <p className="status error">{error}</p>}

      {!loading && !error && searchedQuery && (
        <section className="results">
          <p className="result-count">{totalCount.toLocaleString()} 件</p>

          {hasResults ? (
            <>
              <div className="repository-list">
                {repositories.map((repository) => (
                  <article className="repository-card" key={repository.id}>
                    <a href={repository.html_url} target="_blank" rel="noreferrer">
                      {repository.full_name}
                    </a>
                    <p>{repository.description || 'No description.'}</p>
                  </article>
                ))}
              </div>

              <nav className="pagination">
                <button type="button" onClick={handlePrevious} disabled={page === 1 || loading}>
                  前へ
                </button>
                <span>
                  ページ {page} / {maxPage || 1}
                </span>
                <button type="button" onClick={handleNext} disabled={page >= maxPage || loading}>
                  次へ
                </button>
              </nav>
            </>
          ) : (
            <p className="status">該当するリポジトリが見つかりません。</p>
          )}
        </section>
      )}
    </main>
  );
}

export default App;
