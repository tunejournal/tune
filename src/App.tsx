import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Book, Cpu, User, Plus, X, Send, Sparkles, Music, Music2, Share2, MoreHorizontal, LogOut, Download, Edit2, Trash2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from '@google/genai';
import { toBlob } from 'html-to-image';

const TrackImage = ({ src, alt, trackName, artistName, className }: { src?: string, alt: string, trackName: string, artistName: string, className?: string }) => {
  const [imgSrc, setImgSrc] = useState<string | undefined>(src);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const isGeneric = !src || src.includes('2a96cbd8b46e442fc41c2b86b821562f');
    if (isGeneric && trackName && artistName) {
      setIsLoading(true);
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(trackName + ' ' + artistName)}&entity=song&limit=1`)
        .then(res => res.json())
        .then(data => {
          if (data.results && data.results.length > 0 && data.results[0].artworkUrl100) {
            setImgSrc(data.results[0].artworkUrl100.replace('100x100bb.jpg', '300x300bb.jpg'));
          } else {
            setImgSrc(undefined);
          }
        })
        .catch(() => setImgSrc(undefined))
        .finally(() => setIsLoading(false));
    } else {
      setImgSrc(src);
    }
  }, [src, trackName, artistName]);

  if (isLoading) {
    return <div className={`animate-pulse bg-slate-800 ${className}`}></div>;
  }

  if (!imgSrc || imgSrc.includes('2a96cbd8b46e442fc41c2b86b821562f')) {
    return (
      <div className={`flex items-center justify-center bg-slate-800 ${className}`}>
        <Music className="w-1/2 h-1/2 text-slate-500" />
      </div>
    );
  }

  return <img src={imgSrc} alt={alt} className={`object-cover ${className}`} referrerPolicy="no-referrer" />;
};

const MOOD_COLORS: Record<string, string> = {
  '😁': 'border-yellow-400', '😢': 'border-blue-500', '🔥': 'border-orange-500',
  '🧘': 'border-teal-400', '❤️': 'border-red-500', '⚡': 'border-yellow-300',
  '🤫': 'border-indigo-400', '🎉': 'border-pink-500', '☀️': 'border-amber-400',
  '🌧️': 'border-slate-500', '😡': 'border-red-600', '😴': 'border-indigo-300',
  '🤢': 'border-green-500', '🤯': 'border-orange-600', '🥳': 'border-fuchsia-500',
  '😎': 'border-blue-400', '🥺': 'border-cyan-400', '😭': 'border-blue-600',
  '🥶': 'border-cyan-200', '🥵': 'border-red-400', '🤡': 'border-rose-400',
  '👻': 'border-slate-300', '👽': 'border-lime-400', '🤖': 'border-gray-400',
  '💩': 'border-amber-700'
};
const MOODS = Object.keys(MOOD_COLORS);

type Mood = string;

interface Entry {
  id: string;
  date: string;
  songTitle: string;
  artist: string;
  mood: Mood;
  thought: string;
  albumArt?: string;
}

const LoginScreen = ({ onSpotifyLogin, onDeezerLogin, onLastfmLogin }: { onSpotifyLogin: () => void, onDeezerLogin: () => void, onLastfmLogin: (username: string) => void }) => {
  const [lastfmUser, setLastfmUser] = useState('');
  const [showLastfmInput, setShowLastfmInput] = useState(false);

  return (
  <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-6">
    <div className="flex flex-col items-center mb-12">
      <Music2 className="w-20 h-20 text-violet-500 mb-6" />
      <h1 className="text-4xl font-bold mb-2">TuneJournal</h1>
      <p className="text-slate-400 text-center">Seu diário musical, suas regras.</p>
    </div>
    
    <div className="w-full max-w-sm space-y-4">
      <button onClick={onSpotifyLogin} className="w-full flex items-center justify-center gap-3 bg-[#1DB954] text-white py-4 rounded-2xl font-semibold hover:bg-[#1ed760] transition-colors">
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.84.24 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
        </svg>
        Conectar com Spotify
      </button>
      <button onClick={onDeezerLogin} className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-[#A238FF] to-[#FF0092] text-white py-4 rounded-2xl font-semibold hover:opacity-90 transition-opacity">
        <Music className="w-6 h-6" />
        Conectar com Deezer
      </button>
      
      {!showLastfmInput ? (
        <button onClick={() => setShowLastfmInput(true)} className="w-full flex items-center justify-center gap-3 bg-[#D51007] text-white py-4 rounded-2xl font-semibold hover:bg-[#e81208] transition-colors">
          <Music className="w-6 h-6" />
          Conectar com Last.fm
        </button>
      ) : (
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Seu usuário do Last.fm" 
            value={lastfmUser}
            onChange={(e) => setLastfmUser(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
          />
          <button 
            onClick={() => lastfmUser && onLastfmLogin(lastfmUser)}
            disabled={!lastfmUser}
            className="bg-[#D51007] text-white px-6 rounded-2xl font-semibold hover:bg-[#e81208] transition-colors disabled:opacity-50"
          >
            Ir
          </button>
        </div>
      )}

      <button className="w-full flex items-center justify-center gap-3 bg-[#FA243C] text-white py-4 rounded-2xl font-semibold hover:bg-[#ff3b50] transition-colors opacity-50 cursor-not-allowed">
        <Music className="w-6 h-6" />
        Conectar com Apple Music (Em breve)
      </button>
    </div>
  </div>
  );
};

const DiaryScreen = ({ entries, onOpenNewEntry, onLogout, onEdit, onDelete }: { entries: Entry[], onOpenNewEntry: () => void, onLogout: () => void, onEdit: (entry: Entry) => void, onDelete: (id: string) => void }) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  return (
  <div className="flex flex-col min-h-full bg-black text-white pb-24">
    <div className="flex items-center justify-between p-6 sticky top-0 bg-black/80 backdrop-blur-md z-10">
      <button onClick={onLogout} className="text-violet-500 hover:text-violet-400 transition-colors">
        <LogOut className="w-7 h-7" />
      </button>
      <h1 className="text-3xl font-bold flex-1 ml-4">O meu diário</h1>
      <button onClick={onOpenNewEntry} className="w-10 h-10 bg-violet-600 rounded-full flex items-center justify-center shadow-lg shadow-violet-600/20 hover:bg-violet-500 transition-colors">
        <Plus className="w-6 h-6" />
      </button>
    </div>
    
    <div className="flex-1 overflow-y-auto px-6 space-y-4">
      {entries.length === 0 ? (
        <div className="text-center text-zinc-500 mt-10">
          <p>Nenhum registro ainda.</p>
          <p className="text-sm">Comece adicionando uma música!</p>
        </div>
      ) : (
        entries.map(entry => (
          <div key={entry.id} className={`bg-[#1c1c1e] rounded-2xl p-4 border-l-4 ${MOOD_COLORS[entry.mood] || 'border-slate-800'} relative`}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-zinc-500">{entry.date}</span>
              <div className="relative">
                <button onClick={() => setOpenMenuId(openMenuId === entry.id ? null : entry.id)} className="p-1">
                  <MoreHorizontal className="w-5 h-5 text-zinc-500 hover:text-white transition-colors" />
                </button>
                {openMenuId === entry.id && (
                  <div className="absolute right-0 mt-1 w-36 bg-zinc-800 rounded-xl shadow-xl overflow-hidden z-20 border border-zinc-700">
                    <button onClick={() => { onEdit(entry); setOpenMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-white hover:bg-zinc-700 transition-colors">
                      <Edit2 className="w-4 h-4" /> Editar
                    </button>
                    <button onClick={() => { onDelete(entry.id); setOpenMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-zinc-700 transition-colors">
                      <Trash2 className="w-4 h-4" /> Excluir
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
                <TrackImage src={entry.albumArt} alt={entry.songTitle} trackName={entry.songTitle} artistName={entry.artist} className="w-12 h-12 rounded-md shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-white leading-tight truncate">{entry.songTitle}</h3>
                  <p className="text-sm text-zinc-400 truncate">{entry.artist}</p>
                </div>
              </div>
              <div className="text-2xl shrink-0">{entry.mood}</div>
            </div>
            
            <div>
              <p className="text-xs text-zinc-500 mb-1">Pensamento do Dia:</p>
              <p className="text-sm text-zinc-300 italic">"{entry.thought}"</p>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
  );
};

const fetchSpotify = async (url: string, token: string) => {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const text = await res.text();
  
  let data;
  let isPremiumError = false;

  try {
    data = JSON.parse(text);
  } catch (e) {
    console.error('Spotify API non-JSON response:', text);
    isPremiumError = text.includes('premium subscription required');
    data = { error: { status: res.status, message: text } };
  }

  if (data?.error?.message?.includes('premium subscription required') || isPremiumError) {
    console.warn('Using mock data due to Spotify Premium Developer restriction.');
    if (url.includes('/search')) {
      const urlObj = new URL(url);
      const query = urlObj.searchParams.get('q') || 'Mock';
      return {
        tracks: {
          items: [
            { id: 'mock1', name: `${query} (Mock 1)`, artists: [{ name: 'Artista Mock' }], album: { images: [{ url: 'https://picsum.photos/seed/mock1/100/100' }] } },
            { id: 'mock2', name: `${query} (Mock 2)`, artists: [{ name: 'Artista Mock' }], album: { images: [{ url: 'https://picsum.photos/seed/mock2/100/100' }] } }
          ]
        }
      };
    } else if (url.includes('/me/top/tracks')) {
      return {
        items: [
          { id: 'mock1', name: 'Top Track (Mock 1)', artists: [{ name: 'Artista Mock' }], album: { images: [{ url: 'https://picsum.photos/seed/mock1/100/100' }] } },
          { id: 'mock2', name: 'Top Track (Mock 2)', artists: [{ name: 'Artista Mock' }], album: { images: [{ url: 'https://picsum.photos/seed/mock2/100/100' }] } }
        ]
      };
    } else if (url.includes('/me/player/recently-played') || url.includes('/me/tracks')) {
      return {
        items: [
          { track: { id: 'mock1', name: 'Música Recente (Mock 1)', artists: [{ name: 'Artista Mock' }], album: { images: [{ url: 'https://picsum.photos/seed/mock1/100/100' }] } } },
          { track: { id: 'mock2', name: 'Música Recente (Mock 2)', artists: [{ name: 'Artista Mock' }], album: { images: [{ url: 'https://picsum.photos/seed/mock2/100/100' }] } } }
        ]
      };
    } else if (url.includes('/me')) {
      return { display_name: 'Usuário (Mock Premium)', images: [] };
    }
  }

  return data;
};

const NewEntryModal = ({ isOpen, onClose, onSave, history, initialData, spotifyToken, deezerToken, activeService, onRefreshHistory }: { isOpen: boolean, onClose: () => void, onSave: (entry: Omit<Entry, 'id' | 'date'>) => void, history: any[], initialData?: Entry | null, spotifyToken: string | null, deezerToken: string | null, activeService: 'spotify' | 'deezer' | 'lastfm' | null, onRefreshHistory: () => void }) => {
  const [song, setSong] = useState('');
  const [thought, setThought] = useState('');
  const [mood, setMood] = useState<Mood>('😁');
  const [isFocused, setIsFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setSong(initialData.songTitle);
        setThought(initialData.thought);
        setMood(initialData.mood);
      } else {
        setSong('');
        setThought('');
        setMood('😁');
      }
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (song.length > 1) {
      const localResults = history.filter(s => s.title.toLowerCase().includes(song.toLowerCase()) || s.artist.toLowerCase().includes(song.toLowerCase()));
      
      if (activeService === 'spotify' && spotifyToken) {
        fetchSpotify(`https://api.spotify.com/v1/search?q=${encodeURIComponent(song)}&type=track&limit=10`, spotifyToken)
        .then(data => {
          if (data.tracks?.items) {
            const apiResults = data.tracks.items.map((track: any) => ({
              id: track.id,
              title: track.name,
              artist: track.artists.map((a: any) => a.name).join(', '),
              albumArt: track.album.images[0]?.url
            }));
            
            const merged = [...localResults];
            apiResults.forEach((apiRes: any) => {
              if (!merged.find((r: any) => r.id === apiRes.id)) {
                merged.push(apiRes);
              }
            });
            setSearchResults(merged.slice(0, 10));
          } else {
            setSearchResults(localResults.slice(0, 10));
          }
        })
        .catch(err => {
          console.error("Spotify search error:", err);
          setSearchResults(localResults.slice(0, 10));
        });
      } else if (activeService === 'deezer' && deezerToken) {
        fetch(`/api/deezer/search?q=${encodeURIComponent(song)}`)
        .then(res => res.json())
        .then(data => {
          if (data.data) {
            const apiResults = data.data.map((track: any) => ({
              id: track.id.toString(),
              title: track.title,
              artist: track.artist.name,
              albumArt: track.album.cover_medium
            }));
            
            const merged = [...localResults];
            apiResults.forEach((apiRes: any) => {
              if (!merged.find((r: any) => r.id === apiRes.id)) {
                merged.push(apiRes);
              }
            });
            setSearchResults(merged.slice(0, 10));
          } else {
            setSearchResults(localResults.slice(0, 10));
          }
        })
        .catch(err => {
          console.error("Deezer search error:", err);
          setSearchResults(localResults.slice(0, 10));
        });
      } else if (activeService === 'lastfm') {
        fetch(`/api/lastfm?method=track.search&track=${encodeURIComponent(song)}&limit=10`)
        .then(res => res.json())
        .then(data => {
          if (data.results?.trackmatches?.track) {
            const tracks = Array.isArray(data.results.trackmatches.track) ? data.results.trackmatches.track : [data.results.trackmatches.track];
            const apiResults = tracks.map((track: any) => ({
              id: track.mbid || `${track.name}-${track.artist}`,
              title: track.name || 'Unknown Track',
              artist: track.artist || 'Unknown Artist',
              albumArt: Array.isArray(track.image) ? (track.image.find((img: any) => img.size === 'extralarge')?.['#text'] || track.image[0]?.['#text']) : undefined
            }));
            
            const merged = [...localResults];
            apiResults.forEach((apiRes: any) => {
              if (!merged.find((r: any) => r.id === apiRes.id)) {
                merged.push(apiRes);
              }
            });
            setSearchResults(merged.slice(0, 10));
          } else {
            setSearchResults(localResults.slice(0, 10));
          }
        })
        .catch(err => {
          console.error("Last.fm search error:", err);
          setSearchResults(localResults.slice(0, 10));
        });
      } else {
        setSearchResults(localResults.slice(0, 10));
      }
    } else {
      setSearchResults(history.slice(0, 10));
    }
  }, [song, history, spotifyToken, deezerToken, activeService]);

  const handleSave = () => {
    if (!song || !thought) return;
    
    let selectedSong;
    if (initialData && initialData.songTitle.toLowerCase() === song.toLowerCase()) {
      selectedSong = { title: initialData.songTitle, artist: initialData.artist, albumArt: initialData.albumArt };
    } else {
      selectedSong = searchResults.find(s => s.title.toLowerCase() === song.toLowerCase()) || { title: song, artist: 'Unknown Artist', albumArt: undefined };
    }
    
    onSave({
      songTitle: selectedSong.title,
      artist: selectedSong.artist,
      thought,
      mood,
      albumArt: selectedSong.albumArt
    });
    setSong('');
    setThought('');
    setMood('😁');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.9 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed inset-x-4 top-24 bottom-24 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-slate-900 rounded-[2rem] border border-slate-800 z-50 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white">{initialData ? 'Editar Registro' : 'Novo Registro'}</h2>
              <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-2 relative">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Música</label>
                  <button onClick={onRefreshHistory} className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
                    <RefreshCw className="w-3 h-3" /> Atualizar
                  </button>
                </div>
                <input 
                  type="text" 
                  placeholder="Busque uma música do seu histórico.."
                  value={song}
                  onChange={e => setSong(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                />
                {isFocused && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden z-10 shadow-xl max-h-60 overflow-y-auto">
                    {searchResults.map((res, i) => (
                      <button 
                        key={i}
                        onMouseDown={(e) => {
                          e.preventDefault(); // Prevent blur
                          setSong(res.title);
                          setIsFocused(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-slate-700 flex items-center gap-3 transition-colors"
                      >
                        <TrackImage src={res.albumArt} alt={res.title} trackName={res.title} artistName={res.artist} className="w-10 h-10 rounded-md shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{res.title}</p>
                          <p className="text-slate-400 text-sm truncate">{res.artist}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pensamento</label>
                <textarea 
                  placeholder="Qual pensamento ou emoção essa música te trouxe hoje?"
                  value={thought}
                  onChange={e => setThought(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500 transition-colors min-h-[120px] resize-none"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sentimento</label>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-wrap gap-3 justify-center">
                  {MOODS.map(m => (
                    <button 
                      key={m}
                      onClick={() => setMood(m)}
                      className={`text-2xl p-2 rounded-xl transition-all ${mood === m ? 'bg-slate-800 scale-110 shadow-lg' : 'hover:bg-slate-900 opacity-50 hover:opacity-100'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-800">
              <button 
                onClick={handleSave}
                disabled={!song || !thought}
                className="w-full flex items-center justify-center gap-2 bg-violet-600 text-white py-4 rounded-2xl font-semibold hover:bg-violet-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
                Salvar no Diário
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const AIScreen = ({ history, onRefreshHistory }: { history: any[], onRefreshHistory: () => void }) => {
  const [style, setStyle] = useState<'Séria 🤫' | 'Irônica 🔥'>('Séria 🤫');
  const [range, setRange] = useState<5 | 10 | 50>(10);
  const [analysis, setAnalysis] = useState<{ feedback: string, keyword: string, progression: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const generateImageBlob = async (): Promise<Blob | null> => {
    if (!exportRef.current) return null;
    try {
      const blob = await toBlob(exportRef.current, { 
        backgroundColor: '#0a0a0a',
        pixelRatio: 2,
        filter: (node) => {
          if (node.nodeType === 1) {
            const el = node as HTMLElement;
            if (el.hasAttribute && el.hasAttribute('data-export-ignore')) {
              return false;
            }
          }
          return true;
        }
      });
      return blob;
    } catch (err) {
      console.error('Erro ao gerar imagem', err);
      return null;
    }
  };

  const handleDownload = async () => {
    const blob = await generateImageBlob();
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tunejournal-analise.png';
      a.click();
      URL.revokeObjectURL(url);
    }
    setShowShareMenu(false);
  };

  const handleNativeShare = async () => {
    const blob = await generateImageBlob();
    if (blob) {
      const file = new File([blob], 'tunejournal-analise.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: 'Minha Análise Musical - TuneJournal',
            files: [file]
          });
        } catch (err) {
          console.error('Erro no share nativo', err);
        }
      } else {
        // Fallback to download if native share not supported
        handleDownload();
      }
    }
    setShowShareMenu(false);
  };

  const handleSocialShareText = (platform: 'whatsapp' | 'twitter') => {
    const text = `Minha Análise Musical no TuneJournal:\n\n"${analysis?.feedback}"\n\nHumor: ${analysis?.progression}\nPalavra-chave: ${analysis?.keyword}\n\nDescubra o seu também! 🎵`;
    if (platform === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    } else if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
    }
    setShowShareMenu(false);
  };

  const generateAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const recentHistory = history.slice(0, range);
      const prompt = `
        Analise o seguinte histórico recente de músicas ouvidas no Spotify.
        Estilo da análise: ${style}.
        
        Músicas ouvidas recentemente:
        ${recentHistory.map(h => `- Música: ${h.title} por ${h.artist}`).join('\n')}
        
        Retorne um JSON com a seguinte estrutura:
        {
          "feedback": "O texto da análise (curto, 2-3 frases, direto ao ponto).",
          "keyword": "Uma palavra-chave ou frase curta que resume a vibe.",
          "progression": "Uma string com 3 emojis que representam a progressão do humor."
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              feedback: { type: Type.STRING },
              keyword: { type: Type.STRING },
              progression: { type: Type.STRING },
            },
            required: ['feedback', 'keyword', 'progression']
          }
        }
      });

      if (response.text) {
        const jsonStr = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        try {
          setAnalysis(JSON.parse(jsonStr));
        } catch (e) {
          console.error("Failed to parse AI response:", jsonStr);
          throw new Error("A resposta da IA não é um JSON válido.");
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao gerar análise.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-slate-950 text-white pb-24">
      <div className="p-6 sticky top-0 bg-slate-950/80 backdrop-blur-md z-10">
        <h1 className="text-3xl font-bold mb-1">Análise da IA</h1>
        <p className="text-slate-400 text-sm">Um feedback do seu histórico recente do Spotify.</p>
      </div>
      
      <div className="px-6 space-y-6">
        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 flex flex-col items-center">
          <div className="flex bg-slate-950 rounded-full p-1 mb-6 border border-slate-800 w-full max-w-xs" data-export-ignore>
            <button 
              onClick={() => setStyle('Séria 🤫')}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-colors ${style === 'Séria 🤫' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Séria 🤫
            </button>
            <button 
              onClick={() => setStyle('Irônica 🔥')}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-colors ${style === 'Irônica 🔥' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Irônica 🔥
            </button>
          </div>

          <div className="flex bg-slate-950 rounded-full p-1 mb-6 border border-slate-800 w-full max-w-xs" data-export-ignore>
            <button 
              onClick={() => setRange(5)}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-colors ${range === 5 ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              5 Últimas
            </button>
            <button 
              onClick={() => setRange(10)}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-colors ${range === 10 ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              10 Últimas
            </button>
            <button 
              onClick={() => setRange(50)}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-colors ${range === 50 ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Todas
            </button>
          </div>

          {error ? (
            <div className="text-red-400 text-center mb-6 text-sm bg-red-400/10 p-4 rounded-2xl border border-red-400/20">
              {error}
            </div>
          ) : analysis ? (
            <div className="text-center mb-6">
              <p className="text-lg text-slate-200 italic leading-relaxed">"{analysis.feedback}"</p>
            </div>
          ) : (
            <div className="text-center mb-6 text-slate-400 text-sm">
              Escolha um estilo e pressione 'Gerar Análise' para receber um feedback sobre suas 5 últimas músicas.
            </div>
          )}

          <button 
            onClick={generateAnalysis}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-violet-600 text-white py-4 rounded-2xl font-semibold hover:bg-violet-500 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                <Sparkles className="w-5 h-5" />
              </motion.div>
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            Gerar Análise
          </button>
        </div>

        {analysis && (
          <div className="relative">
            <button 
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="w-full flex items-center justify-center gap-2 bg-zinc-800 text-white py-4 rounded-2xl font-semibold hover:bg-zinc-700 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              Compartilhar Análise
            </button>

            {showShareMenu && (
              <div className="absolute bottom-full left-0 w-full mb-2 bg-zinc-900 rounded-2xl shadow-xl border border-zinc-700 overflow-hidden z-10">
                <button onClick={handleNativeShare} className="w-full flex items-center gap-3 px-6 py-4 hover:bg-zinc-800 transition-colors text-left text-white border-b border-zinc-800">
                  <Share2 className="w-5 h-5 text-violet-400" /> Compartilhar Imagem
                </button>
                <button onClick={handleDownload} className="w-full flex items-center gap-3 px-6 py-4 hover:bg-zinc-800 transition-colors text-left text-white border-b border-zinc-800">
                  <Download className="w-5 h-5 text-blue-400" /> Baixar Imagem
                </button>
                <button onClick={() => handleSocialShareText('whatsapp')} className="w-full flex items-center gap-3 px-6 py-4 hover:bg-zinc-800 transition-colors text-left text-white border-b border-zinc-800">
                  <svg className="w-5 h-5 fill-current text-green-500" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp
                </button>
                <button onClick={() => handleSocialShareText('twitter')} className="w-full flex items-center gap-3 px-6 py-4 hover:bg-zinc-800 transition-colors text-left text-white">
                  <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  X (Twitter)
                </button>
              </div>
            )}
          </div>
        )}

        {analysis && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 flex flex-col items-center justify-center text-center">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Palavra-Chave</p>
              <p className="text-lg font-bold text-cyan-400">{analysis.keyword}</p>
            </div>
            <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 flex flex-col items-center justify-center text-center">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Progressão de Humor</p>
              <p className="text-2xl tracking-widest">{analysis.progression}</p>
            </div>
          </div>
        )}

        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Últimas {Math.min(range, history.length)} músicas analisadas</h3>
            <button onClick={onRefreshHistory} className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
              <RefreshCw className="w-4 h-4" /> Atualizar
            </button>
          </div>
          <div className="space-y-3">
            {history.slice(0, range).map((song, i) => (
              <div key={i} className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                  <TrackImage src={song.albumArt} alt={song.title} trackName={song.title} artistName={song.artist} className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-white truncate">{song.title}</h4>
                  <p className="text-sm text-slate-400 truncate">{song.artist}</p>
                </div>
              </div>
            ))}
            {history.length === 0 && (
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 text-center">
                <Music className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">Nenhum histórico recente encontrado no Spotify.</p>
                <p className="text-slate-500 text-xs mt-1">Escute algumas músicas e volte aqui!</p>
              </div>
            )}
          </div>
        </div>

        {/* Hidden Export Container */}
        {analysis && (
          <div className="absolute left-[-9999px] top-[-9999px]">
            <div ref={exportRef} className="bg-[#0a0a0a] text-white p-10 w-[500px] flex flex-col items-center text-center rounded-3xl border border-zinc-800">
              <div className="flex items-center gap-3 mb-8">
                <Music2 className="w-10 h-10 text-violet-500" />
                <h1 className="text-3xl font-bold">TuneJournal</h1>
              </div>
              <p className="text-2xl italic mb-10 leading-relaxed text-zinc-200">"{analysis.feedback}"</p>
              <div className="flex gap-6 w-full">
                <div className="bg-zinc-900 p-6 rounded-2xl flex-1 border border-zinc-800">
                  <p className="text-sm text-zinc-500 uppercase tracking-wider mb-2">Palavra-Chave</p>
                  <p className="text-xl font-bold text-cyan-400">{analysis.keyword}</p>
                </div>
                <div className="bg-zinc-900 p-6 rounded-2xl flex-1 border border-zinc-800">
                  <p className="text-sm text-zinc-500 uppercase tracking-wider mb-2">Humor</p>
                  <p className="text-4xl">{analysis.progression}</p>
                </div>
              </div>
              <p className="mt-8 text-zinc-600 text-sm font-medium">Gerado por IA • TuneJournal App</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ProfileScreen = ({ onLogout, userProfile }: { onLogout: () => void, userProfile: any }) => {
  // Try to get the highest resolution image (usually the first one in the array)
  const imageUrl = userProfile?.images?.[0]?.url || userProfile?.images?.[1]?.url;
  
  return (
  <div className="flex flex-col min-h-full bg-slate-950 text-white pb-24">
    <div className="flex flex-col items-center pt-12 pb-8">
      <div className="relative mb-4">
        {imageUrl ? (
          <img src={imageUrl} alt="Profile" className="w-24 h-24 rounded-full shadow-lg shadow-violet-600/20 object-cover border-2 border-zinc-800" referrerPolicy="no-referrer" />
        ) : (
          <div className="w-24 h-24 rounded-full shadow-lg shadow-violet-600/20 border-2 border-zinc-800 bg-slate-800 flex items-center justify-center">
            <User className="w-12 h-12 text-slate-500" />
          </div>
        )}
        <div className="absolute bottom-0 right-0 bg-[#1DB954] p-1.5 rounded-full border-2 border-black">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-black fill-current">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.84.24 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
          </svg>
        </div>
      </div>
      <h2 className="text-2xl font-bold">{userProfile?.display_name || 'HackaTruck'}</h2>
      {userProfile?.email && <p className="text-slate-400 text-sm mt-1">{userProfile.email}</p>}
    </div>
    
    <div className="grid grid-cols-2 gap-4 px-6 mb-8">
      <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 flex flex-col items-center justify-center text-center">
        <p className="text-lg font-bold text-white mb-1">Pop</p>
        <p className="text-xs text-slate-400 uppercase tracking-wider">Gênero preferido</p>
      </div>
      <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 flex flex-col items-center justify-center text-center">
        <p className="text-2xl mb-1">😁</p>
        <p className="text-xs text-slate-400 uppercase tracking-wider">Humor do dia</p>
      </div>
    </div>
    
    <div className="px-6 space-y-6">
      <h3 className="text-lg font-bold">Configurações</h3>
      <div className="space-y-3">
        <button className="w-full bg-slate-900 rounded-2xl p-4 border border-slate-800 flex items-center gap-4 hover:bg-slate-800 transition-colors">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <Music className="w-5 h-5" />
          </div>
          <span className="font-medium">Gerenciar conexão</span>
        </button>
        <button className="w-full bg-slate-900 rounded-2xl p-4 border border-slate-800 flex items-center gap-4 hover:bg-slate-800 transition-colors">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-medium">Notificações</span>
        </button>
        <button onClick={onLogout} className="w-full bg-slate-900 rounded-2xl p-4 border border-slate-800 flex items-center gap-4 hover:bg-slate-800 transition-colors text-red-400">
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
            <X className="w-5 h-5" />
          </div>
          <span className="font-medium">Terminar sessão</span>
        </button>
      </div>
    </div>
  </div>
  );
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [spotifyToken, setSpotifyToken] = useState<string | null>(null);
  const [deezerToken, setDeezerToken] = useState<string | null>(null);
  const [lastfmUsername, setLastfmUsername] = useState<string | null>(null);
  const [activeService, setActiveService] = useState<'spotify' | 'deezer' | 'lastfm' | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [currentTab, setCurrentTab] = useState<'diary' | 'ai' | 'profile'>('diary');
  const [isNewEntryModalOpen, setIsNewEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'SPOTIFY_AUTH_SUCCESS') {
        setSpotifyToken(event.data.token);
        setActiveService('spotify');
        setIsLoggedIn(true);
      } else if (event.data?.type === 'DEEZER_AUTH_SUCCESS') {
        setDeezerToken(event.data.token);
        setActiveService('deezer');
        setIsLoggedIn(true);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const loadHistoryAndProfile = useCallback(() => {
    if (activeService === 'spotify' && spotifyToken) {
      fetchSpotify('https://api.spotify.com/v1/me', spotifyToken)
        .then(data => setUserProfile(data))
        .catch(err => console.error('Error fetching profile:', err));

      fetchSpotify('https://api.spotify.com/v1/me/player/recently-played?limit=50', spotifyToken)
        .then(data => {
        if (data.error) {
          console.error('Spotify API error:', data.error);
          if (data.error.status === 401 || data.error.status === 403) {
            setSpotifyToken(null);
            setIsLoggedIn(false);
          }
          return;
        }
        
        if (data.items && data.items.length > 0) {
          const uniqueSongs: any[] = [];
          const seen = new Set();
          data.items.forEach((item: any) => {
            const track = item.track;
            if (!seen.has(track.id)) {
              seen.add(track.id);
              uniqueSongs.push({
                id: track.id,
                title: track.name,
                artist: track.artists.map((a: any) => a.name).join(', '),
                albumArt: track.album.images[0]?.url
              });
            }
          });
          setHistory(uniqueSongs);
        } else {
          // Fallback to top tracks if recently played is empty
          fetchSpotify('https://api.spotify.com/v1/me/top/tracks?time_range=short_term&limit=50', spotifyToken)
          .then(topData => {
            if (topData.error) {
              console.error('Spotify API error (top tracks):', topData.error);
              if (topData.error.status === 401 || topData.error.status === 403) {
                setSpotifyToken(null);
                setIsLoggedIn(false);
              }
              return;
            }
            if (topData.items && topData.items.length > 0) {
              const uniqueSongs: any[] = [];
              const seen = new Set();
              topData.items.forEach((track: any) => {
                if (!seen.has(track.id)) {
                  seen.add(track.id);
                  uniqueSongs.push({
                    id: track.id,
                    title: track.name,
                    artist: track.artists.map((a: any) => a.name).join(', '),
                    albumArt: track.album.images[0]?.url
                  });
                }
              });
              setHistory(uniqueSongs);
            } else {
              // Final fallback to saved tracks (Liked Songs)
              fetchSpotify('https://api.spotify.com/v1/me/tracks?limit=50', spotifyToken)
              .then(savedData => {
                if (savedData.items) {
                  const uniqueSongs: any[] = [];
                  const seen = new Set();
                  savedData.items.forEach((item: any) => {
                    const track = item.track;
                    if (!seen.has(track.id)) {
                      seen.add(track.id);
                      uniqueSongs.push({
                        id: track.id,
                        title: track.name,
                        artist: track.artists.map((a: any) => a.name).join(', '),
                        albumArt: track.album.images[0]?.url
                      });
                    }
                  });
                  setHistory(uniqueSongs);
                }
              });
            }
          });
        }
      });
    } else if (activeService === 'deezer' && deezerToken) {
      fetch(`/api/deezer/user/me?access_token=${deezerToken}`)
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            console.error('Deezer API error:', data.error);
            if (data.error.code === 300) { // Invalid token
              setDeezerToken(null);
              setIsLoggedIn(false);
            }
            return;
          }
          setUserProfile({ display_name: data.name, images: [{ url: data.picture_medium }] });
        })
        .catch(err => console.error('Error fetching Deezer profile:', err));

      fetch(`/api/deezer/user/me/history?access_token=${deezerToken}`)
        .then(res => res.json())
        .then(data => {
          if (data.data) {
            const uniqueSongs: any[] = [];
            const seen = new Set();
            data.data.forEach((track: any) => {
              if (!seen.has(track.id)) {
                seen.add(track.id);
                uniqueSongs.push({
                  id: track.id.toString(),
                  title: track.title,
                  artist: track.artist.name,
                  albumArt: track.album.cover_medium
                });
              }
            });
            setHistory(uniqueSongs);
          }
        })
        .catch(err => console.error('Error fetching Deezer history:', err));
    } else if (activeService === 'lastfm' && lastfmUsername) {
      fetch(`/api/lastfm?method=user.getinfo&user=${encodeURIComponent(lastfmUsername)}`)
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            console.error('Last.fm API error:', data.message);
            if (data.error === 6) { // User not found
              setLastfmUsername(null);
              setIsLoggedIn(false);
              alert('Usuário do Last.fm não encontrado.');
            }
            return;
          }
          setUserProfile({ 
            display_name: data.user?.name || lastfmUsername, 
            images: [{ url: Array.isArray(data.user?.image) ? (data.user.image.find((img: any) => img.size === 'extralarge')?.['#text'] || data.user.image[0]?.['#text']) : undefined }] 
          });
        })
        .catch(err => console.error('Error fetching Last.fm profile:', err));

      fetch(`/api/lastfm?method=user.getrecenttracks&user=${encodeURIComponent(lastfmUsername)}&limit=50`)
        .then(res => res.json())
        .then(data => {
          if (data.recenttracks?.track) {
            const uniqueSongs: any[] = [];
            const seen = new Set();
            const tracks = Array.isArray(data.recenttracks.track) ? data.recenttracks.track : [data.recenttracks.track];
            
            tracks.forEach((track: any) => {
              const artistName = track.artist?.['#text'] || track.artist?.name || (typeof track.artist === 'string' ? track.artist : 'Unknown Artist');
              const trackId = track.mbid || `${track.name}-${artistName}`;
              if (!seen.has(trackId)) {
                seen.add(trackId);
                uniqueSongs.push({
                  id: trackId,
                  title: track.name || 'Unknown Track',
                  artist: artistName,
                  albumArt: Array.isArray(track.image) ? (track.image.find((img: any) => img.size === 'extralarge')?.['#text'] || track.image[0]?.['#text']) : undefined
                });
              }
            });
            setHistory(uniqueSongs);
          }
        })
        .catch(err => console.error('Error fetching Last.fm history:', err));
    }
  }, [spotifyToken, deezerToken, lastfmUsername, activeService]);

  useEffect(() => {
    loadHistoryAndProfile();
  }, [loadHistoryAndProfile]);

  const handleSpotifyLogin = async () => {
    try {
      const res = await fetch('/api/auth/spotify/url');
      if (!res.ok) throw new Error('Failed to fetch auth url');
      const text = await res.text();
      try {
        const { url } = JSON.parse(text);
        window.open(url, 'spotify_auth', 'width=600,height=700');
      } catch (e) {
        console.error('Failed to parse JSON. Response text:', text);
        throw e;
      }
    } catch (err) {
      console.error('Failed to get auth URL', err);
      alert('Erro ao conectar com Spotify. Verifique se o servidor está rodando e as credenciais estão configuradas.');
    }
  };

  const handleDeezerLogin = async () => {
    try {
      const res = await fetch('/api/auth/deezer/url');
      if (!res.ok) throw new Error('Failed to fetch auth url');
      const text = await res.text();
      try {
        const { url } = JSON.parse(text);
        window.open(url, 'deezer_auth', 'width=600,height=700');
      } catch (e) {
        console.error('Failed to parse JSON. Response text:', text);
        throw e;
      }
    } catch (err) {
      console.error('Failed to get auth URL', err);
      alert('Erro ao conectar com Deezer. Verifique se o servidor está rodando e as credenciais estão configuradas.');
    }
  };

  const handleLastfmLogin = (username: string) => {
    setLastfmUsername(username);
    setActiveService('lastfm');
    setIsLoggedIn(true);
  };

  const handleSaveEntry = (newEntry: Omit<Entry, 'id' | 'date'>) => {
    if (editingEntry) {
      setEntries(entries.map(e => e.id === editingEntry.id ? { ...e, ...newEntry } : e));
      setEditingEntry(null);
    } else {
      const entry: Entry = {
        ...newEntry,
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }),
      };
      setEntries([entry, ...entries]);
    }
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  const openEditModal = (entry: Entry) => {
    setEditingEntry(entry);
    setIsNewEntryModalOpen(true);
  };

  const closeNewEntryModal = () => {
    setIsNewEntryModalOpen(false);
    setEditingEntry(null);
  };

  if (!isLoggedIn) {
    return <LoginScreen onSpotifyLogin={handleSpotifyLogin} onDeezerLogin={handleDeezerLogin} onLastfmLogin={handleLastfmLogin} />;
  }

  return (
    <div className="h-screen w-full bg-black overflow-hidden relative font-sans">
      <div className="h-full overflow-y-auto">
        {currentTab === 'diary' && <DiaryScreen entries={entries} onOpenNewEntry={() => setIsNewEntryModalOpen(true)} onLogout={() => setIsLoggedIn(false)} onEdit={openEditModal} onDelete={handleDeleteEntry} />}
        {currentTab === 'ai' && <AIScreen history={history} onRefreshHistory={loadHistoryAndProfile} />}
        {currentTab === 'profile' && <ProfileScreen onLogout={() => setIsLoggedIn(false)} userProfile={userProfile} />}
      </div>

      {/* Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-xl border-t border-slate-800 px-6 py-4 pb-safe">
        <div className="flex justify-around items-center max-w-md mx-auto">
          <button 
            onClick={() => setCurrentTab('diary')}
            className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'diary' ? 'text-violet-500' : 'text-slate-500 hover:text-slate-400'}`}
          >
            <Book className="w-6 h-6" />
            <span className="text-[10px] font-medium uppercase tracking-wider">Diário</span>
          </button>
          <button 
            onClick={() => setCurrentTab('ai')}
            className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'ai' ? 'text-violet-500' : 'text-slate-500 hover:text-slate-400'}`}
          >
            <Cpu className="w-6 h-6" />
            <span className="text-[10px] font-medium uppercase tracking-wider">Análise IA</span>
          </button>
          <button 
            onClick={() => setCurrentTab('profile')}
            className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'profile' ? 'text-violet-500' : 'text-slate-500 hover:text-slate-400'}`}
          >
            <User className="w-6 h-6" />
            <span className="text-[10px] font-medium uppercase tracking-wider">Perfil</span>
          </button>
        </div>
      </div>

      <NewEntryModal 
        isOpen={isNewEntryModalOpen} 
        onClose={closeNewEntryModal} 
        onSave={handleSaveEntry} 
        history={history}
        initialData={editingEntry}
        spotifyToken={spotifyToken}
        deezerToken={deezerToken}
        activeService={activeService}
        onRefreshHistory={loadHistoryAndProfile}
      />
    </div>
  );
}
