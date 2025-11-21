'use client';

import { useState, useEffect } from 'react';
import {
    Link as LinkIcon,
    Trash2,
    Copy,
    Plus,
    Search,
    ExternalLink,
    BarChart3,
    Loader2,
    CheckCircle,
    AlertCircle
} from 'lucide-react';

interface Link {
    id: string;
    code: string;
    targetUrl: string;
    totalClicks: number;
    lastClicked: string | null;
    createdAt: string;
}

export default function Dashboard() {
    const [links, setLinks] = useState<Link[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [baseUrl, setBaseUrl] = useState('');

    // Form states
    const [targetUrl, setTargetUrl] = useState('');
    const [customCode, setCustomCode] = useState('');
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');

    // Set baseUrl after component mounts (client-side only)
    useEffect(() => {
        setBaseUrl(process.env.NEXT_PUBLIC_BASE_URL || window.location.origin);
    }, []);

    useEffect(() => {
        fetchLinks();
    }, [search]);

    async function fetchLinks() {
        try {
            const url = search
                ? `/api/links?search=${encodeURIComponent(search)}`
                : '/api/links';

            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setLinks(data);
            }
        } catch (error) {
            console.error('Error fetching links:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateLink(e: React.FormEvent) {
        e.preventDefault();
        setFormError('');
        setFormSuccess('');
        setFormLoading(true);

        try {
            const res = await fetch('/api/links', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    targetUrl,
                    code: customCode || undefined
                })
            });

            const data = await res.json();

            if (res.ok) {
                setFormSuccess('Link created successfully!');
                setTargetUrl('');
                setCustomCode('');
                fetchLinks();
                setTimeout(() => {
                    setShowAddForm(false);
                    setFormSuccess('');
                }, 2000);
            } else {
                setFormError(data.error || 'Failed to create link');
            }
        } catch (error) {
            setFormError('Network error occurred');
        } finally {
            setFormLoading(false);
        }
    }

    async function handleDelete(code: string) {
        if (!confirm('Are you sure you want to delete this link?')) return;

        try {
            const res = await fetch(`/api/links/${code}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchLinks();
            }
        } catch (error) {
            console.error('Error deleting link:', error);
        }
    }

    function copyToClipboard(text: string) {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(text);
        }
    }

    function truncateUrl(url: string, maxLength: number = 50) {
        return url.length > maxLength ? url.substring(0, maxLength) + '...' : url;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
            <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <header className="mb-8">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <LinkIcon className="text-blue-600" />
                                URL Shortener
                            </h1>
                            <p className="text-gray-600 dark:text-gray-300 mt-2">
                                Create and manage your short links
                            </p>
                        </div>
                        <button
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                        >
                            <Plus size={20} />
                            Add Link
                        </button>
                    </div>
                </header>

                {/* Add Link Form */}
                {showAddForm && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
                        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                            Create New Short Link
                        </h2>
                        <form onSubmit={handleCreateLink} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Target URL *
                                </label>
                                <input
                                    type="url"
                                    value={targetUrl}
                                    onChange={(e) => setTargetUrl(e.target.value)}
                                    placeholder="https://example.com/very-long-url"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Custom Code (optional)
                                </label>
                                <input
                                    type="text"
                                    value={customCode}
                                    onChange={(e) => setCustomCode(e.target.value)}
                                    placeholder="e.g., docs123 (6-8 characters)"
                                    pattern="[A-Za-z0-9]{6,8}"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Leave empty to auto-generate. Must be 6-8 alphanumeric characters.
                                </p>
                            </div>

                            {formError && (
                                <div className="flex items-center gap-2 text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                                    <AlertCircle size={18} />
                                    <span>{formError}</span>
                                </div>
                            )}

                            {formSuccess && (
                                <div className="flex items-center gap-2 text-green-600 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                                    <CheckCircle size={18} />
                                    <span>{formSuccess}</span>
                                </div>
                            )}

                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={formLoading}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                                >
                                    {formLoading && <Loader2 className="animate-spin" size={18} />}
                                    {formLoading ? 'Creating...' : 'Create Link'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowAddForm(false);
                                        setFormError('');
                                        setFormSuccess('');
                                    }}
                                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Search Bar */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by code or URL..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                    </div>
                </div>

                {/* Links Table */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="animate-spin text-blue-600" size={32} />
                        </div>
                    ) : links.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                            <LinkIcon size={48} className="mx-auto mb-4 opacity-50" />
                            <p className="text-lg">No links yet</p>
                            <p className="text-sm">Create your first short link to get started</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Short Code
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Target URL
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Clicks
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Last Clicked
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {links.map((link) => (
                                        <tr key={link.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <code className="text-sm font-mono bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded">
                                                        {link.code}
                                                    </code>
                                                    <button
                                                        onClick={() => copyToClipboard(`${baseUrl}/${link.code}`)}
                                                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                                        title="Copy short URL"
                                                    >
                                                        <Copy size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <a
                                                    href={link.targetUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 flex items-center gap-1"
                                                    title={link.targetUrl}
                                                >
                                                    {truncateUrl(link.targetUrl)}
                                                    <ExternalLink size={14} />
                                                </a>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {link.totalClicks}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                {link.lastClicked
                                                    ? new Date(link.lastClicked).toLocaleString()
                                                    : 'Never'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="flex items-center gap-2">
                                                    <a
                                                        href={`/code/${link.code}`}
                                                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 flex items-center gap-1"
                                                    >
                                                        <BarChart3 size={16} />
                                                        Stats
                                                    </a>
                                                    <button
                                                        onClick={() => handleDelete(link.code)}
                                                        className="text-red-600 hover:text-red-800 dark:text-red-400"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <footer className="mt-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                    <p>Built with Next.js, Tailwind CSS, and PostgreSQL</p>
                </footer>
            </div>
        </div>
    );
}