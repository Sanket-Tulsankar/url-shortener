'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    ExternalLink,
    Copy,
    Calendar,
    MousePointer,
    Loader2,
    AlertCircle,
    Clock
} from 'lucide-react';

interface Link {
    id: string;
    code: string;
    targetUrl: string;
    totalClicks: number;
    lastClicked: string | null;
    createdAt: string;
    updatedAt: string;
}

export default function StatsPage() {
    const params = useParams();
    const router = useRouter();
    const [link, setLink] = useState<Link | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    const code = params.code as string;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : '');

    useEffect(() => {
        fetchLinkStats();
    }, [code]);

    async function fetchLinkStats() {
        try {
            const res = await fetch(`/api/links/${code}`);

            if (res.ok) {
                const data = await res.json();
                setLink(data);
            } else if (res.status === 404) {
                setError('Link not found');
            } else {
                setError('Failed to load link statistics');
            }
        } catch (error) {
            setError('Network error occurred');
        } finally {
            setLoading(false);
        }
    }

    function copyToClipboard(text: string) {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md w-full">
                    <AlertCircle className="text-red-600 mx-auto mb-4" size={48} />
                    <h2 className="text-2xl font-bold text-center mb-4 text-gray-900 dark:text-white">
                        {error}
                    </h2>
                    <button
                        onClick={() => router.push('/')}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!link) return null;

    const shortUrl = `${baseUrl}/${link.code}`;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
            <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-6">
                    <button
                        onClick={() => router.push('/')}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 mb-4 transition-colors"
                    >
                        <ArrowLeft size={20} />
                        Back to Dashboard
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Link Statistics
                    </h1>
                </div>

                {/* Short URL Card */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Short URL
                    </label>
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={shortUrl}
                            readOnly
                            className="flex-1 px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-mono"
                        />
                        <button
                            onClick={() => copyToClipboard(shortUrl)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                        >
                            <Copy size={18} />
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                    </div>
                </div>

                {/* Target URL Card */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Target URL
                    </label>
                    <a
                        href={link.targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 flex items-center gap-2 break-all"
                    >
                        {link.targetUrl}
                        <ExternalLink size={16} className="flex-shrink-0" />
                    </a>
                </div>

                {/* Statistics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Total Clicks */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg">
                                <MousePointer className="text-blue-600 dark:text-blue-400" size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total Clicks</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {link.totalClicks}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Last Clicked */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-lg">
                                <Clock className="text-purple-600 dark:text-purple-400" size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Last Clicked</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {link.lastClicked
                                        ? new Date(link.lastClicked).toLocaleString()
                                        : 'Never'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Created At */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
                                <Calendar className="text-green-600 dark:text-green-400" size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Created</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {new Date(link.createdAt).toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Short Code */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg">
                                <code className="text-orange-600 dark:text-orange-400 text-2xl font-bold">
                                    {'</>'}
                                </code>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Short Code</p>
                                <p className="text-lg font-mono font-semibold text-gray-900 dark:text-white">
                                    {link.code}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* QR Code Placeholder (Optional Enhancement) */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                        Link Details
                    </h2>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                            <span className="text-gray-600 dark:text-gray-400">Link ID:</span>
                            <span className="font-mono text-gray-900 dark:text-white">{link.id}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                            <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                            <span className="text-gray-900 dark:text-white">
                                {new Date(link.updatedAt).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-between py-2">
                            <span className="text-gray-600 dark:text-gray-400">Status:</span>
                            <span className="text-green-600 dark:text-green-400 font-semibold">Active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}