import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    Plus,
    Cloud,
    FileText,
    Folder,
    ArrowRight,
    ChessRook,
    Search,
    Pin,
    X,
    Loader2,
} from 'lucide-react';
import { api, type Repository } from '../lib/api';

const formatRepoPath = (url: string) =>
    url.replace(/^https?:\/\/(.*@)?(www\.)?github\.com\//, '').replace(/\.git$/, '');

function RepoCard({ repo, isPinned = false }: { repo: Repository; isPinned?: boolean }) {
    return (
        <Link
            to={`/doc/${encodeURIComponent(repo.name)}/README.md`}
            className="flex items-center gap-3.5 p-3.5 bg-sidebar-dark border border-white/5 hover:border-white/15 rounded-xl group transition-all hover:bg-white/[0.04] hover:-translate-y-0.5 hover:shadow-lg shadow-black/20 min-w-0"
        >
            <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                <Folder size={18} className="text-primary" />
            </div>
            <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-sm font-medium text-gray-200 truncate group-hover:text-white transition-colors">
                        {repo.name}
                    </h3>
                    {isPinned && (
                        <Pin size={12} className="text-primary shrink-0" fill="currentColor" />
                    )}
                </div>
                <p className="text-xs text-gray-500 font-mono truncate mt-0.5">
                    {formatRepoPath(repo.url)}
                </p>
            </div>
            <ArrowRight
                size={15}
                className="text-gray-500 shrink-0 opacity-0 group-hover:opacity-100 transition-all -translate-x-1 group-hover:translate-x-0"
            />
        </Link>
    );
}

export default function Welcome() {
    const [searchTerm, setSearchTerm] = useState('');
    const [pinnedRepoIds, setPinnedRepoIds] = useState<string[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('pinnedRepos') || '[]');
        } catch {
            return [];
        }
    });

    const { data: repos, isLoading } = useQuery({
        queryKey: ['repos'],
        queryFn: api.fetchRepos,
    });

    useEffect(() => {
        const handleStorageChange = () => {
            try {
                setPinnedRepoIds(JSON.parse(localStorage.getItem('pinnedRepos') || '[]'));
            } catch {
                setPinnedRepoIds([]);
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    const hasRepos = Boolean(repos && repos.length > 0);

    if (!hasRepos) {
        return (
            <div className="h-full overflow-y-auto custom-scrollbar p-8 flex flex-col items-center">
                <div className="my-auto flex flex-col items-center text-center animate-in fade-in duration-700">
                    {/* Empty-State Illustration */}
                    <div className="mb-8 relative w-32 h-32 md:w-48 md:h-48">
                        <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full"></div>
                        <div className="relative flex items-center justify-center h-full">
                            <div className="absolute top-10 right-10 bg-background-dark/80 p-4 rounded-2xl border border-white/10 rotate-12 shadow-2xl backdrop-blur-sm">
                                <Plus size={24} className="text-primary" />
                            </div>
                            <div className="bg-gradient-to-br from-background-dark to-sidebar-dark p-6 rounded-3xl border border-white/10 shadow-2xl relative z-10">
                                <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                                    <ChessRook size={24} className="text-primary" />
                                </div>
                            </div>
                            <div className="absolute bottom-10 left-8 bg-background-dark/90 p-5 rounded-2xl border border-white/10 -rotate-6 shadow-xl backdrop-blur-sm z-0">
                                <FileText size={24} className="text-gray-500" />
                            </div>
                        </div>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
                        Your workspace is empty
                    </h1>

                    <p className="text-gray-400 text-lg max-w-lg mb-10 leading-relaxed">
                        Connect a local Markdown folder or link a remote Git repository to start organizing your knowledge with RookDocs.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                        <Link
                            to="/repositories"
                            className="flex items-center justify-center px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Plus size={18} className="mr-2" />
                            Add New Repository
                        </Link>

                        <Link
                            to="/repositories"
                            className="flex items-center justify-center px-6 py-3 bg-white/5 hover:bg-white/10 text-gray-200 rounded-lg font-medium border border-white/10 transition-all hover:border-white/20"
                        >
                            <Cloud size={18} className="mr-2 text-gray-400" />
                            Import from GitHub
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Newest first, filtered by name or repository slug
    const normalizedQuery = searchTerm.trim().toLowerCase();
    const filteredRepos = [...(repos || [])]
        .reverse()
        .filter((repo) => {
            if (!normalizedQuery) return true;
            return (
                repo.name.toLowerCase().includes(normalizedQuery) ||
                formatRepoPath(repo.url).toLowerCase().includes(normalizedQuery)
            );
        });

    const pinnedRepos = filteredRepos.filter((repo) => pinnedRepoIds.includes(repo.id));
    const unpinnedRepos = filteredRepos.filter((repo) => !pinnedRepoIds.includes(repo.id));

    return (
        <div className="h-full overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-6xl mx-auto px-6 py-6 md:px-10 md:py-8 animate-in fade-in duration-300">
                {/* Compact Workspace Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/5">
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                            <ChessRook size={20} className="text-primary" />
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                                Welcome back
                            </h1>
                            <p className="text-sm text-gray-400">
                                Select a repository to start reading.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-64">
                            <Search
                                size={14}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />
                            <input
                                type="text"
                                placeholder="Filter repositories..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-sidebar-dark border border-white/10 rounded-lg pl-9 pr-8 py-2 text-sm text-white focus:ring-1 focus:ring-primary/50 focus:border-primary/50 outline-none transition-all placeholder-gray-600"
                            />
                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                                    aria-label="Clear filter"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                        <Link
                            to="/repositories"
                            className="px-3.5 py-2 rounded-lg text-sm font-medium bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/10 transition-colors flex items-center gap-1.5 shrink-0"
                        >
                            <Plus size={16} />
                            Add Repository
                        </Link>
                    </div>
                </div>

                {filteredRepos.length === 0 ? (
                    <div className="text-center py-12 px-6 border border-white/5 border-dashed rounded-xl bg-sidebar-dark/50">
                        <p className="text-gray-400 text-sm mb-3">
                            No repositories match "{searchTerm}".
                        </p>
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                        >
                            Clear filter
                        </button>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {pinnedRepos.length > 0 && (
                            <section>
                                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                    <Pin size={12} className="text-primary" />
                                    Pinned ({pinnedRepos.length})
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3">
                                    {pinnedRepos.map((repo) => (
                                        <RepoCard key={repo.id} repo={repo} isPinned />
                                    ))}
                                </div>
                            </section>
                        )}

                        {unpinnedRepos.length > 0 && (
                            <section>
                                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                                    {pinnedRepos.length > 0 ? 'All Repositories' : 'Repositories'} ({unpinnedRepos.length})
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3">
                                    {unpinnedRepos.map((repo) => (
                                        <RepoCard key={repo.id} repo={repo} />
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
