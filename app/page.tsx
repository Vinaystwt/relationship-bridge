'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ConnectionResult, GraphNode, GraphLink } from '@/lib/types';

const GraphViz = dynamic(() => import('@/components/GraphViz'), { ssr: false });

export default function Home() {
  const [handleA, setHandleA] = useState('');
  const [handleB, setHandleB] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConnectionResult | null>(null);
  const [error, setError] = useState('');

  async function handleSearch() {
    if (!handleA.trim() || !handleB.trim()) {
      setError('Please enter both GitHub usernames.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handleA, handleB }),
      });
      const data: ConnectionResult = await res.json();
      if (!data.found) {
        setError(data.error || 'Something went wrong.');
      } else {
        setResult(data);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function buildGraph(data: ConnectionResult): { nodes: GraphNode[]; links: GraphLink[] } {
    const nodes: GraphNode[] = [
      {
        id: 'person_a',
        label: data.userA!.name || data.userA!.login,
        type: 'person',
        avatar: data.userA!.avatar_url,
        url: data.userA!.html_url,
      },
      {
        id: 'person_b',
        label: data.userB!.name || data.userB!.login,
        type: 'person',
        avatar: data.userB!.avatar_url,
        url: data.userB!.html_url,
      },
    ];
    const links: GraphLink[] = [];

    if (data.signals.length === 0) {
      nodes.push({ id: 'lauki', label: '🔮 Lauki sees it', type: 'signal' });
      links.push({ source: 'person_a', target: 'lauki', label: '' });
      links.push({ source: 'person_b', target: 'lauki', label: '' });
    } else {
      data.signals.forEach((sig, i) => {
        const id = `signal_${i}`;
        nodes.push({ id, label: sig.label, type: 'signal', url: sig.url });
        links.push({ source: 'person_a', target: id, label: '' });
        links.push({ source: 'person_b', target: id, label: '' });
      });
    }

    return { nodes, links };
  }

  const graph = result ? buildGraph(result) : null;

  return (
    <main style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #030712 0%, #0f172a 50%, #030712 100%)',
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: '#f9fafb',
      padding: '0 16px',
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', paddingTop: '64px', paddingBottom: '48px' }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(74,222,128,0.1)',
          border: '1px solid rgba(74,222,128,0.3)',
          borderRadius: '99px',
          padding: '4px 16px',
          fontSize: '12px',
          color: '#4ade80',
          letterSpacing: '0.05em',
          marginBottom: '24px',
          textTransform: 'uppercase',
        }}>
          Powered by Lauki's Intelligence Layer
        </div>
        <h1 style={{
          fontSize: 'clamp(2rem, 5vw, 3.5rem)',
          fontWeight: '800',
          margin: '0 0 16px',
          background: 'linear-gradient(135deg, #f9fafb 0%, #4ade80 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1.1,
        }}>
          Relationship Bridge
        </h1>
        <p style={{ fontSize: '18px', color: '#9ca3af', maxWidth: '480px', margin: '0 auto', lineHeight: 1.6 }}>
          Discover how any two builders are connected. Enter two GitHub usernames and watch the network reveal itself.
        </p>
      </div>

      {/* Search Box */}
      <div style={{
        maxWidth: '600px',
        margin: '0 auto 48px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '16px',
        padding: '28px',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="GitHub username (e.g. torvalds)"
              value={handleA}
              onChange={e => setHandleA(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              style={{
                flex: 1,
                minWidth: '200px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#f9fafb',
                fontSize: '15px',
                outline: 'none',
              }}
            />
            <input
              type="text"
              placeholder="GitHub username (e.g. gaearon)"
              value={handleB}
              onChange={e => setHandleB(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              style={{
                flex: 1,
                minWidth: '200px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#f9fafb',
                fontSize: '15px',
                outline: 'none',
              }}
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            style={{
              background: loading ? '#374151' : 'linear-gradient(135deg, #4ade80, #22d3ee)',
              border: 'none',
              borderRadius: '8px',
              padding: '14px',
              color: loading ? '#9ca3af' : '#030712',
              fontSize: '15px',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              letterSpacing: '0.02em',
            }}
          >
            {loading ? '⟳ Searching the network...' : 'Find Connection →'}
          </button>
        </div>

        {error && (
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '8px',
            color: '#fca5a5',
            fontSize: '14px',
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Result */}
      {result && graph && (
        <div style={{ maxWidth: '720px', margin: '0 auto 80px', animation: 'fadeIn 0.5s ease' }}>
          {/* Summary */}
          <div style={{
            textAlign: 'center',
            marginBottom: '32px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '20px', flexWrap: 'wrap' }}>
              {[result.userA!, result.userB!].map(u => (
                <a key={u.login} href={u.html_url} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#f9fafb' }}>
                  <img src={u.avatar_url} alt={u.login} style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #4ade80' }} />
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '15px' }}>{u.name || u.login}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>@{u.login}</div>
                  </div>
                </a>
              ))}
            </div>
            <p style={{ fontSize: '16px', color: '#d1d5db', lineHeight: 1.6, maxWidth: '500px', margin: '0 auto' }}>
              {result.summary}
            </p>
          </div>

          {/* Graph */}
          <div style={{ marginBottom: '24px', borderRadius: '12px', overflow: 'hidden' }}>
            <GraphViz nodes={graph.nodes} links={graph.links} />
          </div>

          {/* Signals list */}
          {result.signals.length > 0 && (
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              padding: '20px 24px',
              marginBottom: '24px',
            }}>
              <h3 style={{ fontSize: '13px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 16px' }}>
                Shared signals
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {result.signals.map((sig, i) => (
                  <span key={i} style={{
                    background: 'rgba(74,222,128,0.08)',
                    border: '1px solid rgba(74,222,128,0.2)',
                    borderRadius: '99px',
                    padding: '5px 14px',
                    fontSize: '13px',
                    color: '#4ade80',
                  }}>
                    {sig.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Share */}
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={() => {
                const url = `${window.location.origin}?a=${result.userA!.login}&b=${result.userB!.login}`;
                navigator.clipboard.writeText(url);
                alert('Link copied! Share it anywhere.');
              }}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '8px',
                padding: '10px 24px',
                color: '#9ca3af',
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              🔗 Copy shareable link
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ textAlign: 'center', paddingBottom: '40px', color: '#374151', fontSize: '13px' }}>
        Built for{' '}
        <a href="https://lauki.ai" target="_blank" rel="noopener noreferrer" style={{ color: '#4ade80', textDecoration: 'none' }}>
          Lauki's intelligence layer
        </a>
        {' '}· Every node is a relationship
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        input::placeholder { color: #4b5563; }
        input:focus { border-color: rgba(74,222,128,0.4) !important; }
      `}</style>
    </main>
  );
}