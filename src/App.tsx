import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play, Pause, Music, Video, Star, Search, X,
  Mail, Phone, Headphones, ShoppingCart, ChevronDown,
  Trash2, Plus, Edit2, Save, Gift,
  BarChart3, Package, Settings, LogOut, ShieldCheck,
  Smartphone, Layers, FileImage, CreditCard,
  Box, Film, Disc3, Image as ImageIcon, Monitor,
  User, Lock, LogIn, UserPlus, Info
} from 'lucide-react';

type ProductKind = 'track-audio' | 'track-video' | 'software' | 'template' | 'freebie';
type Os = 'windows' | 'macos' | 'both';

type Product = {
  id: number;
  title: string;
  artist?: string;
  category: 'Audio Editing' | 'Video Editing' | 'DJ Softwares' | 'Graphic Design' | 'Poster Templates' | 'Lower Thirds' | 'DJ Audios' | 'DJ Videos' | 'Freebies' | 'macOS Softwares' | 'Windows Softwares';
  kind: ProductKind;
  os?: Os;
  price: number; // USD
  cover: string;
  duration?: string;
  bpm?: string;
  format?: string;
  version?: string;
  audioPreview?: string;
  videoPreview?: string;
  downloadUrl?: string; // For freebies
};

type CartItem = Product & { qty: number };

type Order = {
  id: string;
  date: string;
  items: { id: number; title: string; price: number; qty: number }[];
  totalUSD: number;
  totalLocal: number;
  currency: string;
  method: 'M-PESA' | 'PayPal';
  status: 'Paid' | 'Failed' | 'Pending';
  customer: string;
  mpesaReceipt?: string;
  paypalOrderId?: string;
};

type Visitor = {
  email: string;
  whatsapp?: string;
  username: string;
};

const AUDIO_PREVIEWS = [
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
];
const VIDEO_PREVIEW = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

const DEFAULT_CATALOG: Product[] = [
  // Freebies Section
  { id: 10, title: "Tuff Vybz Sound Effects Starter Pack", artist: "DJ TUFF REAL", category: 'Freebies', kind: 'freebie', price: 0.00, cover: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=600&auto=format&fit=crop", format: "WAV / MP3", downloadUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 11, title: "Afrobeats Intro Transition Edit (Freebie)", artist: "DJ TUFF REAL", category: 'Freebies', kind: 'freebie', price: 0.00, cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop", duration: "03:15", bpm: "105 BPM", downloadUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 12, title: "Photoshop Poster Template 2026", artist: "Tuff Vybz Graphics", category: 'Freebies', kind: 'freebie', price: 0.00, cover: "https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?q=80&w=600&auto=format&fit=crop", format: "PSD", downloadUrl: "https://images.unsplash.com/photo-1626785774625-ddcddc3445e9" },

  // DJ Audios
  { id: 101, title: "Mad Ting", artist: "Wakuu Music & Boutross", category: 'DJ Audios', kind: 'track-audio', price: 1.49, cover: "https://images.unsplash.com/photo-1493225457124-a1a2a5f5276c?q=80&w=600&auto=format&fit=crop", duration: "04:19", bpm: "110 BPM", audioPreview: AUDIO_PREVIEWS[0] },
  { id: 102, title: "4L", artist: "NSG & Bien", category: 'DJ Audios', kind: 'track-audio', price: 1.75, cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop", duration: "03:37", bpm: "108 BPM", audioPreview: AUDIO_PREVIEWS[1] },
  { id: 103, title: "No One", artist: "Xowié & Stonebwoy", category: 'DJ Audios', kind: 'track-audio', price: 1.99, cover: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=600&auto=format&fit=crop", duration: "03:15", bpm: "100 BPM", audioPreview: AUDIO_PREVIEWS[2] },
  { id: 104, title: "Bad Dreams", artist: "Konshens & Crawba Genius", category: 'DJ Audios', kind: 'track-audio', price: 1.29, cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=600&auto=format&fit=crop", duration: "02:58", bpm: "88 BPM", audioPreview: AUDIO_PREVIEWS[0] },
  
  // DJ Videos
  { id: 111, title: "Like Magic (Video Edit)", artist: "Conkarah & Loud Music", category: 'DJ Videos', kind: 'track-video', price: 2.99, cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop", duration: "01:58", bpm: "96 BPM", videoPreview: VIDEO_PREVIEW },
  { id: 112, title: "WAW (VJ Edit)", artist: "Samba Peuzzi, Khaligraph", category: 'DJ Videos', kind: 'track-video', price: 3.49, cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop", duration: "03:23", bpm: "92 BPM", videoPreview: VIDEO_PREVIEW },
  { id: 113, title: "Living Free", artist: "Odi Wa Muranga", category: 'DJ Videos', kind: 'track-video', price: 2.49, cover: "https://images.unsplash.com/photo-1598387993441-a364f854c3e1?q=80&w=600&auto=format&fit=crop", duration: "02:38", bpm: "120 BPM", videoPreview: VIDEO_PREVIEW },
  { id: 114, title: "Itisha (Club Video)", artist: "Wakuu Music & Scar", category: 'DJ Videos', kind: 'track-video', price: 3.99, cover: "https://images.unsplash.com/photo-1483032469466-b937c425697b?q=80&w=600&auto=format&fit=crop", duration: "04:31", bpm: "112 BPM", videoPreview: VIDEO_PREVIEW },

  // macOS Softwares
  { id: 211, title: "Logic Pro X Suite", artist: "Apple Inc.", category: 'macOS Softwares', kind: 'software', os: 'macos', price: 45.00, cover: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600&auto=format&fit=crop", version: "10.8", format: "macOS Only" },
  { id: 212, title: "Final Cut Pro for Mac", artist: "Apple Inc.", category: 'macOS Softwares', kind: 'software', os: 'macos', price: 59.00, cover: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=600&auto=format&fit=crop", version: "10.7", format: "macOS Only" },
  { id: 213, title: "Ableton Live Suite (Mac)", artist: "Ableton", category: 'macOS Softwares', kind: 'software', os: 'macos', price: 59.00, cover: "https://images.unsplash.com/photo-1505744386214-51dba16a26fc?q=80&w=600&auto=format&fit=crop", version: "12.0", format: "macOS Only" },

  // Windows Softwares
  { id: 311, title: "FL Studio Producer Edition", artist: "Image-Line", category: 'Windows Softwares', kind: 'software', os: 'windows', price: 49.00, cover: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=600&auto=format&fit=crop", version: "v21.2", format: "Windows Only" },
  { id: 312, title: "VirtualDJ 2024 (Windows)", artist: "Atomix", category: 'Windows Softwares', kind: 'software', os: 'windows', price: 28.00, cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop", version: "2024", format: "Windows Only" },
  { id: 313, title: "CorelDRAW Suite (Win)", artist: "Corel", category: 'Windows Softwares', kind: 'software', os: 'windows', price: 32.00, cover: "https://images.unsplash.com/photo-1600132806608-231446b2e7af?q=80&w=600&auto=format&fit=crop", version: "2024", format: "Windows Only" },

  // Audio Editing
  { id: 202, title: "Ableton Live 12 Suite", artist: "Ableton", category: 'Audio Editing', kind: 'software', os: 'both', price: 59.00, cover: "https://images.unsplash.com/photo-1505744386214-51dba16a26fc?q=80&w=600&auto=format&fit=crop", version: "12.0", format: "Win / Mac" },
  { id: 204, title: "Adobe Audition 2025", artist: "Adobe", category: 'Audio Editing', kind: 'software', os: 'both', price: 29.00, cover: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=600&auto=format&fit=crop", version: "2025", format: "Win / Mac" },

  // Video Editing
  { id: 301, title: "Adobe Premiere Pro 2025", artist: "Adobe", category: 'Video Editing', kind: 'software', os: 'both', price: 34.00, cover: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=600&auto=format&fit=crop", version: "2025", format: "Win / Mac" },
  { id: 303, title: "DaVinci Resolve Studio 19", artist: "Blackmagic", category: 'Video Editing', kind: 'software', os: 'both', price: 42.00, cover: "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?q=80&w=600&auto=format&fit=crop", version: "19", format: "Win / Mac" },
  { id: 304, title: "After Effects 2025", artist: "Adobe", category: 'Video Editing', kind: 'software', os: 'both', price: 32.00, cover: "https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=600&auto=format&fit=crop", version: "2025", format: "Win / Mac" },

  // DJ Softwares
  { id: 401, title: "Serato DJ Pro 3.2", artist: "Serato", category: 'DJ Softwares', kind: 'software', os: 'both', price: 39.00, cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop", version: "3.2", format: "Win / Mac" },
  { id: 402, title: "rekordbox 7", artist: "Pioneer DJ", category: 'DJ Softwares', kind: 'software', os: 'both', price: 36.00, cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=600&auto=format&fit=crop", version: "7.0", format: "Win / Mac" },
  { id: 404, title: "Traktor Pro 4", artist: "Native Instruments", category: 'DJ Softwares', kind: 'software', os: 'both', price: 34.00, cover: "https://images.unsplash.com/photo-1508700115893-45ecd05ae2ad?q=80&w=600&auto=format&fit=crop", version: "4.0", format: "Win / Mac" },

  // Graphic Design
  { id: 501, title: "Adobe Photoshop 2025", artist: "Adobe", category: 'Graphic Design', kind: 'software', os: 'both', price: 29.00, cover: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=600&auto=format&fit=crop", version: "26.0", format: "Win / Mac" },
  { id: 502, title: "Adobe Illustrator 2025", artist: "Adobe", category: 'Graphic Design', kind: 'software', os: 'both', price: 29.00, cover: "https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?q=80&w=600&auto=format&fit=crop", version: "29.0", format: "Win / Mac" },

  // Poster Templates
  { id: 601, title: "Club Flyer Pack Vol.4", artist: "Tuff Vybz Graphics", category: 'Poster Templates', kind: 'template', price: 8.99, cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?q=80&w=600&auto=format&fit=crop", format: "PSD / AI" },
  { id: 602, title: "Afrobeats Event Poster Bundle", artist: "Tuff Vybz Graphics", category: 'Poster Templates', kind: 'template', price: 14.99, cover: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=600&auto=format&fit=crop", format: "50 PSD Templates" },
  { id: 603, title: "Concert Night Poster Kit", artist: "Tuff Vybz Graphics", category: 'Poster Templates', kind: 'template', price: 9.99, cover: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=600&auto=format&fit=crop", format: "Photoshop" },

  // Lower Thirds
  { id: 701, title: "Broadcast Lower Thirds Pack", artist: "Tuff Vybz Motion", category: 'Lower Thirds', kind: 'template', price: 12.99, cover: "https://images.unsplash.com/photo-1574717024453-354a53210a3b?q=80&w=600&auto=format&fit=crop", format: "AE / PR" },
  { id: 702, title: "YouTube Lower Thirds – 30 Pack", artist: "Tuff Vybz Motion", category: 'Lower Thirds', kind: 'template', price: 7.99, cover: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?q=80&w=600&auto=format&fit=crop", format: "Premiere Pro MOGRT" },
  { id: 703, title: "Clean Minimal Lower Thirds", artist: "Tuff Vybz Motion", category: 'Lower Thirds', kind: 'template', price: 6.99, cover: "https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?q=80&w=600&auto=format&fit=crop", format: "After Effects" },
];

const currencies = [
  { code: 'KES', name: 'Kenya', symbol: 'KSh ', rate: 129.5 },
  { code: 'USD', name: 'United States', symbol: '$', rate: 1 },
  { code: 'UGX', name: 'Uganda', symbol: 'USh ', rate: 3710 },
  { code: 'GBP', name: 'United Kingdom', symbol: '£', rate: 0.79 },
];

const CATEGORIES = [
  { key: 'All', label: 'All Products', icon: Box },
  { key: 'Freebies', label: 'Freebies 🎁', icon: Gift },
  { key: 'macOS Softwares', label: 'macOS Softwares 🍏', icon: Monitor },
  { key: 'Windows Softwares', label: 'Windows Softwares 🪟', icon: Monitor },
  { key: 'DJ Audios', label: 'DJ Audios', icon: Disc3 },
  { key: 'DJ Videos', label: 'DJ Videos', icon: Video },
  { key: 'Audio Editing', label: 'Audio Editing', icon: Headphones },
  { key: 'Video Editing', label: 'Video Editing', icon: Film },
  { key: 'DJ Softwares', label: 'DJ Softwares', icon: Disc3 },
  { key: 'Graphic Design', label: 'Graphic Design', icon: ImageIcon },
  { key: 'Poster Templates', label: 'Poster Templates', icon: FileImage },
  { key: 'Lower Thirds', label: 'Lower Thirds', icon: Layers },
] as const;

export default function App() {
  const [view, setView] = useState<'store' | 'admin'>('store');
  const [activeCurrency, setActiveCurrency] = useState(currencies[0]);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<Visitor | null>(() => {
    const s = localStorage.getItem('tvdp_user');
    return s ? JSON.parse(s) : null;
  });
  const [registeredUsers, setRegisteredUsers] = useState<Visitor[]>(() => {
    const s = localStorage.getItem('tvdp_registered_users');
    return s ? JSON.parse(s) : [
      { username: 'deejay_tuff', email: 'deejay@vybz.com', whatsapp: '254732784153' }
    ];
  });

  const [authModal, setAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authWhatsapp, setAuthWhatsapp] = useState('254732784153');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Admin Authentication State
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminTab, setAdminTab] = useState<'dashboard'|'catalog'|'orders'|'payments'|'settings'>('dashboard');

  const [catalog, setCatalog] = useState<Product[]>(() => {
    const s = localStorage.getItem('tvdp_catalog_v6');
    return s ? JSON.parse(s) : DEFAULT_CATALOG;
  });
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  const [orders, setOrders] = useState<Order[]>(() => {
    const s = localStorage.getItem('tvdp_orders_v6');
    return s ? JSON.parse(s) : [];
  });
  const [siteSettings, setSiteSettings] = useState(() => {
    const s = localStorage.getItem('tvdp_settings_v6');
    return s ? JSON.parse(s) : {
      email: 'victech70@gmail.com',
      whatsapp: '+254732784153',
      mpesaShortcode: '174379',
      mpesaTill: '732784',
      mpesaConsumerKey: '',
      mpesaConsumerSecret: '',
      mpesaPasskey: '',
      mpesaEnv: 'sandbox' as 'sandbox'|'live',
      paypalClientId: 'sb',
      paypalEmail: 'victech70@gmail.com',
      mpesaEnabled: true,
      paypalEnabled: true,
      adminUser: 'admin',
      adminPass: 'admin123'
    };
  });

  useEffect(() => { localStorage.setItem('tvdp_catalog_v6', JSON.stringify(catalog)); }, [catalog]);
  useEffect(() => { localStorage.setItem('tvdp_orders_v6', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('tvdp_settings_v6', JSON.stringify(siteSettings)); }, [siteSettings]);
  useEffect(() => { localStorage.setItem('tvdp_registered_users', JSON.stringify(registeredUsers)); }, [registeredUsers]);
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('tvdp_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('tvdp_user');
    }
  }, [currentUser]);

  // Store browsing
  const [category, setCategory] = useState<string>('All');
  const [osFilter, setOsFilter] = useState<Os | 'all'>('all');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Audio preview engine
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [nowPlaying, setNowPlaying] = useState<Product | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState({ current: 0, total: 0 });

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const t = () => setAudioTime({ current: a.currentTime, total: a.duration || 0 });
    const e = () => setIsPlaying(false);
    a.addEventListener('timeupdate', t);
    a.addEventListener('ended', e);
    a.addEventListener('loadedmetadata', t);
    return () => { a.removeEventListener('timeupdate', t); a.removeEventListener('ended', e); a.removeEventListener('loadedmetadata', t); };
  }, [nowPlaying]);

  const togglePreview = (p: Product) => {
    if (!p.audioPreview) return;
    if (nowPlaying?.id === p.id && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }
    setNowPlaying(p);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.src = p.audioPreview!;
        audioRef.current.play().then(() => setIsPlaying(true)).catch(()=>{});
      }
    }, 10);
  };

  // Video preview modal
  const [videoPreview, setVideoPreview] = useState<Product | null>(null);

  const formatPrice = (usdPrice: number) => {
    if (usdPrice === 0) return 'FREE';
    const converted = usdPrice * activeCurrency.rate;
    if (['KES', 'UGX'].includes(activeCurrency.code)) {
      return `${activeCurrency.symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${activeCurrency.symbol}${converted.toFixed(2)}`;
  };
  const convertToCurrency = (usd: number) => usd * activeCurrency.rate;

  const filtered = useMemo(() => catalog.filter(p => {
    if (category !== 'All' && p.category !== category) return false;
    if (osFilter !== 'all' && p.kind === 'software' && p.os !== osFilter && p.os !== 'both') return false;
    if (search && !(p.title + ' ' + (p.artist||'')).toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [catalog, category, osFilter, search]);

  const cartTotalUSD = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  const addToCart = (p: Product) => {
    if (p.price === 0) {
      // Freebie instant download
      alert(`Initiating download for ${p.title}...`);
      window.open(p.downloadUrl || p.cover, '_blank');
      return;
    }
    setCart(c => {
      const found = c.find(x => x.id === p.id);
      if (found) return c.map(x => x.id === p.id ? { ...x, qty: x.qty + 1 } : x);
      return [...c, { ...p, qty: 1 }];
    });
    setCartOpen(true);
  };

  // Checkout
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [payMethod, setPayMethod] = useState<'M-PESA' | 'PayPal'>('M-PESA');
  const [mpesaPhone, setMpesaPhone] = useState('254732784153');
  const [stkState, setStkState] = useState<'idle'|'sending'|'awaiting'|'success'|'failed'>('idle');
  const [stkMsg, setStkMsg] = useState('');
  const [paypalProcessing, setPaypalProcessing] = useState(false);
  const paypalContainerRef = useRef<HTMLDivElement>(null);

  const sendStkPush = async () => {
    if (!mpesaPhone.match(/^254\d{9}$/)) { setStkMsg('Enter a valid Safaricom number: 2547...'); return; }
    setStkState('sending'); setStkMsg('Requesting M-PESA access token…');
    await new Promise(r=>setTimeout(r, 850));
    setStkMsg('STK Push sent to ' + mpesaPhone + ' — check your phone');
    setStkState('awaiting');
    await new Promise(r=>setTimeout(r, 2100));
    const ok = Math.random() > 0.08;
    if (ok) { setStkState('success'); setStkMsg('Payment received ✓ M-PESA Confirmed'); }
    else { setStkState('failed'); setStkMsg('Payment cancelled / timeout. Try again.'); }
  };

  useEffect(() => {
    if (!checkoutOpen || payMethod !== 'PayPal') return;
    setPaypalProcessing(false);
    const existing = document.getElementById('paypal-sdk');
    const load = () => {
      // @ts-ignore
      if (window.paypal && paypalContainerRef.current) {
        paypalContainerRef.current.innerHTML = '';
        // @ts-ignore
        window.paypal.Buttons({
          style: { layout: 'vertical', color: 'gold', shape: 'rect', label: 'paypal' },
          createOrder: (_d:any, actions:any) => actions.order.create({
            purchase_units: [{ amount: { value: cartTotalUSD.toFixed(2), currency_code: 'USD' }, description: 'TUFF VYBZ DJ POOL' }]
          }),
          onApprove: async () => {
            setPaypalProcessing(true);
            await new Promise(r=>setTimeout(r,1000));
            completeCheckout('PayPal', 'PAYPAL-'+Math.random().toString(36).slice(2,9).toUpperCase());
          }
        }).render(paypalContainerRef.current);
      }
    };
    if (!existing) {
      const script = document.createElement('script');
      script.id = 'paypal-sdk';
      script.src = `https://www.paypal.com/sdk/js?client-id=${siteSettings.paypalClientId || 'sb'}&currency=USD`;
      script.onload = load;
      document.body.appendChild(script);
    } else load();
  }, [checkoutOpen, payMethod, cartTotalUSD, siteSettings.paypalClientId]);

  const completeCheckout = (method: 'M-PESA' | 'PayPal', ref?: string) => {
    const newOrder: Order = {
      id: 'TVDP-' + Math.floor(4000 + Math.random()*9999),
      date: new Date().toISOString().slice(0,10),
      items: cart.map(i => ({ id: i.id, title: `${i.artist ? i.artist + ' - ' : ''}${i.title}`, price: i.price, qty: i.qty })),
      totalUSD: cartTotalUSD,
      totalLocal: convertToCurrency(cartTotalUSD),
      currency: activeCurrency.code,
      method,
      status: 'Paid',
      customer: currentUser ? currentUser.email : (method==='M-PESA' ? mpesaPhone : siteSettings.paypalEmail),
      mpesaReceipt: method==='M-PESA' ? (ref || ('QGH' + Math.random().toString(36).slice(2,9).toUpperCase())) : undefined,
      paypalOrderId: method==='PayPal' ? ref : undefined,
    };
    setOrders(o => [newOrder, ...o]);
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);
    setStkState('idle'); setStkMsg('');
    alert('Order '+newOrder.id+' complete! Downloads unlocked.');
  };

  // Auth Handler
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail) return;

    if (authMode === 'signup') {
      if (!authUsername) return;
      const newUser = { email: authEmail, username: authUsername, whatsapp: authWhatsapp };
      setRegisteredUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      setAuthModal(false);
      alert('Signup Successful!');
    } else {
      const found = registeredUsers.find(u => u.email.toLowerCase() === authEmail.toLowerCase());
      if (found) {
        setCurrentUser(found);
        setAuthModal(false);
        alert('Login Successful!');
      } else {
        alert('User not found. Please sign up first.');
      }
    }
  };

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername === siteSettings.adminUser && adminPassword === siteSettings.adminPass) {
      setAdminAuthed(true);
      setAdminError('');
    } else {
      setAdminError('Invalid credentials. Hint: use admin / admin123');
    }
  };

  const handleCheckoutClick = () => {
    if (!currentUser) {
      setAuthMode('login');
      setAuthModal(true);
      return;
    }
    setCheckoutOpen(true);
    setStkState('idle');
    setStkMsg('');
  };

  // Admin Stats
  const adminStats = {
    revenue: orders.filter(o=>o.status==='Paid').reduce((s, o) => s + o.totalUSD, 0),
    sales: orders.length,
    items: catalog.length,
  };

  // ----- Admin View -----
  if (view === 'admin') {
    if (!adminAuthed) {
      return (
        <div className="min-h-screen bg-[#0f1119] text-white flex items-center justify-center px-4" style={{fontFamily:'Outfit, Inter, ui-sans-serif, system-ui, sans-serif'}}>
          <form onSubmit={handleAdminAuth} className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-[20px] p-8 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 mb-3 justify-center">
              <ShieldCheck className="text-rose-500 w-7 h-7" />
              <span className="font-extrabold text-lg tracking-tight">TUFF VYBZ ADMIN</span>
            </div>
            <h2 className="text-xl font-extrabold text-center">DJ TUFF REAL LOGIN</h2>
            
            {adminError && <div className="text-xs text-rose-500 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20 text-center">{adminError}</div>}

            <div>
              <label className="text-xs text-neutral-400">Username</label>
              <input type="text" value={adminUsername} onChange={e=>setAdminUsername(e.target.value)} placeholder="admin" className="w-full mt-1 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 outline-none focus:border-rose-500 text-sm" required/>
            </div>

            <div>
              <label className="text-xs text-neutral-400">Password</label>
              <input type="password" value={adminPassword} onChange={e=>setAdminPassword(e.target.value)} placeholder="••••••••" className="w-full mt-1 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 outline-none focus:border-rose-500 text-sm" required/>
            </div>

            <button type="submit" className="w-full bg-rose-600 hover:bg-rose-500 py-3.5 rounded-xl font-bold transition text-sm">Sign In as Admin</button>
            <div className="text-center text-[11px] text-neutral-500">Demo admin credentials: admin / admin123</div>
            <button type="button" onClick={() => setView('store')} className="w-full text-xs text-neutral-400 hover:text-white">← Back to Store</button>
          </form>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#10131b] text-neutral-200" style={{ fontFamily: 'Outfit, Inter, ui-sans-serif, system-ui, sans-serif' }}>
        <div className="flex">
          <aside className="w-60 border-r border-neutral-800 bg-[#151822] hidden md:flex md:flex-col min-h-screen sticky top-0">
            <div className="px-5 h-16 flex items-center gap-2 border-b border-neutral-800">
              <Headphones className="text-rose-500 w-6 h-6" />
              <span className="font-extrabold tracking-tight">TUFF VYBZ</span>
            </div>
            <nav className="p-3 space-y-1 text-[14px]">
              {[
                ['dashboard','Dashboard', BarChart3],
                ['catalog','Catalog & Prices', Package],
                ['orders','Orders', ShoppingCart],
                ['payments','M-PESA / PayPal', CreditCard],
                ['settings','Store Settings', Settings],
              ].map(([id,label,Icon]:any) => (
                <button key={id} onClick={()=>setAdminTab(id as any)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${adminTab===id ? 'bg-rose-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'}`}><Icon className="w-4 h-4"/> {label}</button>
              ))}
            </nav>
            <div className="mt-auto p-4 border-t border-neutral-800 text-xs text-neutral-500">
              victech70@gmail.com<br/>+254732784153
              <button onClick={()=>{setAdminAuthed(false); setView('store');}} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-400 hover:text-white mt-2"><LogOut className="w-4 h-4"/> Exit Admin</button>
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="h-16 border-b border-neutral-800 bg-[#151822]/90 backdrop-blur flex items-center justify-between px-4 md:px-8">
              <div className="font-bold">Admin / <span className="text-neutral-400 capitalize">{adminTab}</span></div>
              <div className="flex items-center gap-3 text-sm"><span className="text-neutral-400 hidden sm:inline">DJ TUFF REAL</span><div className="w-8 h-8 rounded-full bg-rose-600 flex items-center justify-center font-extrabold text-xs">TR</div></div>
            </div>

            <div className="p-5 md:p-8 max-w-6xl">
              {adminTab === 'dashboard' && (
                <div className="space-y-6">
                  <h1 className="text-[28px] font-extrabold">Dashboard</h1>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      ['Revenue (USD)', `$${adminStats.revenue.toFixed(2)}`],
                      ['Orders', adminStats.sales.toString()],
                      ['Catalog Items', adminStats.items.toString()],
                    ].map(([label,val]) => (
                      <div key={label} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                        <div className="text-sm text-neutral-400">{label}</div>
                        <div className="text-2xl font-extrabold mt-1">{val}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                    <div className="font-bold mb-3">Recent Orders</div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="text-neutral-400 text-left"><tr><th className="py-2">Order</th><th>Customer</th><th>Method</th><th>Total</th><th>Status</th></tr></thead>
                        <tbody>{orders.slice(0,8).map(o=>(
                          <tr key={o.id} className="border-t border-neutral-800">
                            <td className="py-3 font-mono text-xs">{o.id}</td>
                            <td>{o.customer}</td>
                            <td>{o.method}</td>
                            <td>${o.totalUSD.toFixed(2)}</td>
                            <td><span className="text-emerald-400 text-xs bg-emerald-400/10 px-2 py-1 rounded-full">{o.status}</span></td>
                          </tr>
                        ))}{orders.length===0 && <tr><td colSpan={5} className="py-6 text-neutral-500">No orders yet.</td></tr>}</tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {adminTab === 'catalog' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <h1 className="text-[26px] font-extrabold">Catalog & Prices</h1>
                    <button onClick={()=>setEditingProduct({ id: Date.now(), title:'', artist:'', category:'Audio Editing', kind:'software', os:'both', price:19.99, cover:'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600&auto=format&fit=crop' })} className="bg-rose-600 hover:bg-rose-500 px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2"><Plus className="w-4 h-4"/> Add Product</button>
                  </div>

                  {editingProduct && (
                    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                      <div className="font-bold mb-3">{catalog.find(t=>t.id===editingProduct.id) ? 'Edit Product':'New Product'}</div>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                        <input value={editingProduct.title||''} onChange={e=>setEditingProduct({...editingProduct, title:e.target.value})} placeholder="Title" className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 outline-none focus:border-rose-500" />
                        <input value={editingProduct.artist||''} onChange={e=>setEditingProduct({...editingProduct, artist:e.target.value})} placeholder="Artist / Brand" className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 outline-none focus:border-rose-500" />
                        <select value={editingProduct.category} onChange={e=>setEditingProduct({...editingProduct, category: e.target.value as any})} className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5">
                          {CATEGORIES.filter(c=>c.key!=='All').map(c=> <option key={c.key} value={c.key}>{c.key}</option>)}
                        </select>
                        <select value={editingProduct.kind} onChange={e=>setEditingProduct({...editingProduct, kind: e.target.value as any})} className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5">
                          <option value="track-audio">track-audio</option>
                          <option value="track-video">track-video</option>
                          <option value="software">software</option>
                          <option value="template">template</option>
                          <option value="freebie">freebie</option>
                        </select>
                        <select value={editingProduct.os || 'both'} onChange={e=>setEditingProduct({...editingProduct, os: e.target.value as any})} className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5">
                          <option value="both">both</option>
                          <option value="windows">windows</option>
                          <option value="macos">macos</option>
                        </select>
                        <div className="flex items-center gap-2">
                          <span className="text-neutral-400">$</span>
                          <input type="number" step="0.01" value={editingProduct.price ?? 0} onChange={e=>setEditingProduct({...editingProduct, price: parseFloat(e.target.value)||0})} className="flex-1 bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 outline-none focus:border-rose-500" />
                        </div>
                        <input value={editingProduct.cover||''} onChange={e=>setEditingProduct({...editingProduct, cover:e.target.value})} placeholder="Cover image URL" className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 md:col-span-2" />
                        <input value={editingProduct.audioPreview||''} onChange={e=>setEditingProduct({...editingProduct, audioPreview:e.target.value})} placeholder="Audio preview MP3 URL (optional)" className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" />
                        <input value={editingProduct.videoPreview||''} onChange={e=>setEditingProduct({...editingProduct, videoPreview:e.target.value})} placeholder="Video preview MP4 URL (optional)" className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" />
                        <input value={editingProduct.downloadUrl||''} onChange={e=>setEditingProduct({...editingProduct, downloadUrl:e.target.value})} placeholder="Download URL (for Freebies)" className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 md:col-span-2" />
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button onClick={()=>{
                          if(!editingProduct.title) return;
                          const t = editingProduct as Product;
                          setCatalog(ts => ts.find(x=>x.id===t.id) ? ts.map(x=>x.id===t.id ? t : x) : [t, ...ts]);
                          setEditingProduct(null);
                        }} className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1"><Save className="w-4 h-4"/> Save</button>
                        <button onClick={()=>setEditingProduct(null)} className="px-4 py-2 rounded-lg text-sm bg-neutral-800">Cancel</button>
                      </div>
                    </div>
                  )}

                  <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-neutral-950/70 text-neutral-400">
                        <tr><th className="text-left px-4 py-3">Product</th><th className="text-left px-4 py-3">Category / OS</th><th className="text-left px-4 py-3">Price</th><th className="text-right px-4 py-3">Actions</th></tr>
                      </thead>
                      <tbody>
                        {catalog.map(t=>(
                          <tr key={t.id} className="border-t border-neutral-800">
                            <td className="px-4 py-3 flex items-center gap-3">
                              <img src={t.cover} className="w-14 h-10 object-cover rounded-md bg-neutral-800" />
                              <div>
                                <div className="font-semibold">{t.artist ? `${t.artist} – `:''}{t.title}</div>
                                <div className="text-xs text-neutral-400">{t.kind.replace('-',' ')}{t.version ? ` · ${t.version}` : ''}</div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-neutral-300">{t.category}{t.os ? ` · ${t.os.toUpperCase()}` : ''}</td>
                            <td className="px-4 py-3 font-bold">${t.price.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right">
                              <button onClick={()=>setEditingProduct(t)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs mr-2"><Edit2 className="w-3 h-3"/> Edit</button>
                              <button onClick={()=>setCatalog(ts=>ts.filter(x=>x.id!==t.id))} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-red-600/30 text-xs"><Trash2 className="w-3 h-3"/> Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-neutral-400">Every item has its own price, editable here. Add audioPreview / videoPreview URLs to enable previews in the store.</p>
                </div>
              )}

              {adminTab === 'orders' && (
                <div className="space-y-5">
                  <h1 className="text-[26px] font-extrabold">Orders</h1>
                  <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-neutral-950/70 text-neutral-400"><tr><th className="text-left px-4 py-3">Order</th><th className="text-left px-4 py-3">Date</th><th className="text-left px-4 py-3">Customer</th><th className="text-left px-4 py-3">Method / Ref</th><th className="text-left px-4 py-3">Total</th><th>Status</th></tr></thead>
                      <tbody>{orders.map(o=>(
                        <tr key={o.id} className="border-t border-neutral-800">
                          <td className="px-4 py-3 font-mono text-xs">{o.id}</td>
                          <td className="px-4 py-3">{o.date}</td>
                          <td className="px-4 py-3">{o.customer}</td>
                          <td className="px-4 py-3">{o.method}<div className="text-xs text-neutral-500">{o.mpesaReceipt || o.paypalOrderId}</div></td>
                          <td className="px-4 py-3">${o.totalUSD.toFixed(2)}</td>
                          <td className="px-4 py-3"><span className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-full text-xs">{o.status}</span></td>
                        </tr>
                      ))}{orders.length===0 && <tr><td colSpan={6} className="px-4 py-8 text-neutral-500">No orders yet.</td></tr>}</tbody>
                    </table>
                  </div>
                </div>
              )}

              {adminTab === 'payments' && (
                <div className="space-y-5 max-w-3xl">
                  <h1 className="text-[26px] font-extrabold">M-PESA Daraja & PayPal</h1>
                  <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-7">
                    <div>
                      <label className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3"><Smartphone className="w-5 h-5 text-emerald-400"/><span className="font-bold text-lg">M-PESA STK Push</span></div>
                        <label className="text-sm flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={siteSettings.mpesaEnabled} onChange={e=>setSiteSettings((s:any)=>({...s, mpesaEnabled:e.target.checked}))} className="accent-rose-500"/> Enabled</label>
                      </label>
                      <div className="grid sm:grid-cols-2 gap-3 text-sm">
                        <div><div className="text-neutral-400 text-xs mb-1">Environment</div><select value={siteSettings.mpesaEnv} onChange={e=>setSiteSettings((s:any)=>({...s, mpesaEnv:e.target.value}))} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5"><option value="sandbox">Sandbox</option><option value="live">Live</option></select></div>
                        <div><div className="text-neutral-400 text-xs mb-1">Business Shortcode</div><input value={siteSettings.mpesaShortcode} onChange={e=>setSiteSettings((s:any)=>({...s, mpesaShortcode:e.target.value}))} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" /></div>
                        <div><div className="text-neutral-400 text-xs mb-1">Consumer Key</div><input value={siteSettings.mpesaConsumerKey} onChange={e=>setSiteSettings((s:any)=>({...s, mpesaConsumerKey:e.target.value}))} placeholder="••••••••" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" /></div>
                        <div><div className="text-neutral-400 text-xs mb-1">Consumer Secret</div><input type="password" value={siteSettings.mpesaConsumerSecret} onChange={e=>setSiteSettings((s:any)=>({...s, mpesaConsumerSecret:e.target.value}))} placeholder="••••••••" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" /></div>
                        <div className="sm:col-span-2"><div className="text-neutral-400 text-xs mb-1">Passkey</div><input value={siteSettings.mpesaPasskey} onChange={e=>setSiteSettings((s:any)=>({...s, mpesaPasskey:e.target.value}))} placeholder="Lipa Na M-PESA Online Passkey" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" /></div>
                        <div><div className="text-neutral-400 text-xs mb-1">WhatsApp</div><input value={siteSettings.whatsapp} onChange={e=>setSiteSettings((s:any)=>({...s, whatsapp:e.target.value}))} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" /></div>
                      </div>
                    </div>
                    <div className="border-t border-neutral-800 pt-6">
                      <label className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3"><CreditCard className="w-5 h-5 text-sky-400"/><span className="font-bold text-lg">PayPal Checkout</span></div>
                        <label className="text-sm flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={siteSettings.paypalEnabled} onChange={e=>setSiteSettings((s:any)=>({...s, paypalEnabled:e.target.checked}))} className="accent-rose-500"/> Enabled</label>
                      </label>
                      <div className="grid sm:grid-cols-2 gap-3 text-sm">
                        <div><div className="text-neutral-400 text-xs mb-1">PayPal Client ID</div><input value={siteSettings.paypalClientId} onChange={e=>setSiteSettings((s:any)=>({...s, paypalClientId:e.target.value}))} placeholder="sb for sandbox" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5" /></div>
                      </div>
                    </div>
                    <button className="bg-rose-600 hover:bg-rose-500 px-4 py-2.5 rounded-xl text-sm font-bold">Save Payment Keys</button>
                  </div>
                </div>
              )}

              {adminTab === 'settings' && (
                <div className="space-y-5 max-w-2xl">
                  <h1 className="text-[26px] font-extrabold">Store Settings</h1>
                  <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 grid gap-4 text-sm">
                    <div><div className="text-neutral-400 mb-1">Contact Email</div><input value={siteSettings.email} onChange={e=>setSiteSettings((s:any)=>({...s, email:e.target.value}))} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 outline-none focus:border-rose-500" /></div>
                    <div><div className="text-neutral-400 mb-1">WhatsApp Number</div><input value={siteSettings.whatsapp} onChange={e=>setSiteSettings((s:any)=>({...s, whatsapp:e.target.value}))} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 outline-none focus:border-rose-500" /></div>
                    
                    <div className="border-t border-neutral-800 pt-4 mt-2">
                      <div className="font-bold mb-2">Admin Credentials</div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <div className="text-neutral-400 mb-1">Admin Username</div>
                          <input value={siteSettings.adminUser} onChange={e=>setSiteSettings((s:any)=>({...s, adminUser:e.target.value}))} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 outline-none" />
                        </div>
                        <div>
                          <div className="text-neutral-400 mb-1">Admin Password</div>
                          <input type="password" value={siteSettings.adminPass} onChange={e=>setSiteSettings((s:any)=>({...s, adminPass:e.target.value}))} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 outline-none" />
                        </div>
                      </div>
                    </div>

                    <button className="bg-rose-600 hover:bg-rose-500 px-4 py-2.5 rounded-xl text-sm font-bold w-max">Save Settings</button>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ----- STORE -----
  return (
    <div className="min-h-screen bg-neutral-950 text-white" style={{ fontFamily: 'Outfit, Inter, ui-sans-serif, system-ui, sans-serif' }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800;900&display=swap" rel="stylesheet"/>
      <style>{`body{font-family:'Outfit',Inter,ui-sans-serif,system-ui,sans-serif}`}</style>
      <audio ref={audioRef} preload="metadata" className="hidden" />

      {/* Nav */}
      <nav className="fixed w-full z-50 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px]">
            <div className="flex items-center gap-2.5">
              <Headphones className="h-7 w-7 text-rose-500" />
              <span className="font-extrabold text-[19px] tracking-tight uppercase">TUFF VYBZ <span className="text-rose-500">DJ POOL</span></span>
            </div>
            <div className="hidden lg:flex items-center gap-7 text-[14px] font-semibold text-neutral-300">
              <a href="#store" className="hover:text-white">Store</a>
              <a href="#about" className="hover:text-white">About Us</a>
              <a href="#contact" className="hover:text-white">Contact</a>
              <button onClick={()=>setView('admin')} className="hover:text-white">Admin</button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <button onClick={() => setIsCurrencyOpen(!isCurrencyOpen)} className="flex items-center gap-1 text-sm font-semibold bg-neutral-900 px-3 py-1.5 rounded-full border border-neutral-800">
                  {activeCurrency.code} <ChevronDown className="h-4 w-4" />
                </button>
                {isCurrencyOpen && (
                  <div className="absolute top-full mt-2 right-0 w-52 bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl overflow-hidden py-1 z-50">
                    {currencies.map(c => (
                      <button key={c.code} onClick={()=>{setActiveCurrency(c); setIsCurrencyOpen(false);}} className="w-full text-left px-4 py-2.5 text-sm hover:bg-neutral-800 flex items-center justify-between">
                        <span>{c.name}</span><span className="text-neutral-500">{c.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={()=>setCartOpen(true)} className="relative p-2 text-neutral-200 hover:text-white">
                <ShoppingCart className="h-6 w-6" />
                {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[11px] font-bold h-5 min-w-[20px] px-1 rounded-full flex items-center justify-center">{cartCount}</span>}
              </button>

              {currentUser ? (
                <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-full">
                  <User className="w-4 h-4 text-rose-500"/>
                  <span className="text-xs font-bold max-w-[100px] truncate">{currentUser.username}</span>
                  <button onClick={()=>{setCurrentUser(null); alert('Logged out');}} className="text-neutral-400 hover:text-rose-500 text-xs ml-1"><LogOut className="w-3.5 h-3.5"/></button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button onClick={()=>{setAuthMode('login'); setAuthModal(true);}} className="bg-neutral-900 border border-neutral-850 hover:border-rose-500 text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5">
                    <LogIn className="w-3.5 h-3.5 text-rose-500"/> Sign In
                  </button>
                  <button onClick={()=>{setAuthMode('signup'); setAuthModal(true);}} className="bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 hidden sm:flex">
                    <UserPlus className="w-3.5 h-3.5 text-white"/> Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-28 pb-12" style={{ background: 'linear-gradient(to bottom, rgba(13,13,19,0.55), rgba(10,10,14,1)), url("http://bandbarracks.com/wp-content/uploads/2022/01/gVO3ZkCf1aTjRFwruIpjoeSvAE5ZFHW41640181849.jpg") center/cover'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-neutral-900/80 border border-neutral-800 mb-5 text-sm"><Star className="h-4 w-4 text-rose-500 fill-rose-500"/> Curated by DJ TUFF REAL</div>
          <h1 className="text-[40px] md:text-[60px] font-black leading-[0.97] tracking-tight">DJ AUDIOS & VIDEOS<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-400">CREATOR STORE</span></h1>
          <p className="text-neutral-300 mt-4 text-[17px] max-w-2xl mx-auto">Audio & video DJ edits separated cleanly, pro software for Mac & Windows, and motion graphics templates. Pay-per-item, instant download.</p>
        </div>
      </section>

      {/* Store */}
      <section id="store" className="py-12 bg-neutral-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category chips */}
          <div className="flex flex-wrap gap-2 mb-5">
            {CATEGORIES.map(c => (
              <button key={c.key} onClick={()=>setCategory(c.key)} className={`px-4 py-2 rounded-full text-sm font-bold border transition ${category===c.key ? 'bg-rose-600 border-rose-600 text-white' : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'}`}>
                {c.label}
              </button>
            ))}
          </div>

          {/* Filters row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2"/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tracks, software, templates…" className="w-full bg-neutral-900 border border-neutral-800 rounded-full pl-9 pr-4 py-2.5 text-sm outline-none focus:border-rose-500"/>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-neutral-400 text-xs">OS:</span>
              <div className="bg-neutral-900 border border-neutral-800 rounded-full p-1 flex">
                {(['all','windows','macos'] as const).map(os => (
                  <button key={os} onClick={()=>setOsFilter(os)} className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${osFilter===os ? 'bg-white text-neutral-900' : 'text-neutral-300'}`}>
                    {os==='all' ? 'All' : os==='windows' ? 'Windows' : 'macOS'}
                  </button>
                ))}
              </div>
              <span className="text-neutral-500 text-xs hidden sm:inline">{filtered.length} items</span>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map(p => {
              const inCart = cart.some(c=>c.id===p.id);
              const isTrackAudio = p.kind === 'track-audio' && p.audioPreview;
              const isTrackVideo = p.kind === 'track-video';
              const playingThis = nowPlaying?.id === p.id && isPlaying;
              const isFreebie = p.price === 0;

              return (
                <div key={p.id} className="group bg-neutral-900 rounded-[18px] overflow-hidden border border-neutral-800 hover:border-rose-500/40 transition flex flex-col">
                  <div className="relative aspect-[16/10] bg-neutral-800">
                    <img src={p.cover} alt={p.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500" />
                    {isTrackAudio && (
                      <button onClick={()=>togglePreview(p)} className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-rose-600/95 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition">
                        {playingThis ? <Pause className="w-5 h-5"/> : <Play className="w-5 h-5 ml-0.5"/>}
                      </button>
                    )}
                    {isTrackVideo && (
                      <button onClick={()=>setVideoPreview(p)} className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-rose-600/95 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition">
                        <Play className="w-5 h-5 ml-0.5"/>
                      </button>
                    )}
                    <div className="absolute top-2 left-2 bg-neutral-950/85 px-2 py-1 rounded-full text-[11px] font-bold flex items-center gap-1">
                      {isFreebie ? <Gift className="w-3.5 h-3.5 text-rose-500"/> :
                       p.kind.includes('track') ? (p.kind==='track-video' ? <Video className="w-3 h-3 text-rose-400"/> : <Music className="w-3 h-3 text-rose-400"/>) :
                       p.category.includes('Design') || p.category.includes('Poster') ? <ImageIcon className="w-3 h-3 text-amber-400"/> :
                       p.category.includes('Lower') ? <Layers className="w-3 h-3 text-sky-400"/> :
                       <Monitor className="w-3 h-3 text-emerald-400"/>}
                      {p.category}
                    </div>
                    {p.duration && <div className="absolute bottom-2 right-2 bg-neutral-950/85 px-2 py-1 rounded-full text-[11px] font-bold">{p.duration}</div>}
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <div className="text-[11px] text-neutral-400">{p.artist || p.format || p.version || ''}{p.bpm ? ` • ${p.bpm}`: ''}</div>
                    <div className="font-extrabold mt-1">{p.title}</div>
                    {p.os && (
                      <div className="mt-1 text-[11px]">
                        <span className={`px-2 py-0.5 rounded-full font-bold ${p.os==='macos' ? 'bg-neutral-800 text-neutral-200' : p.os==='windows' ? 'bg-sky-900/30 text-sky-300' : 'bg-emerald-900/30 text-emerald-300'}`}>
                          {p.os==='both' ? 'Win / Mac' : p.os==='macos' ? 'macOS' : 'Windows'}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-800">
                      <div className="text-[18px] font-extrabold">{formatPrice(p.price)}</div>
                      <button onClick={()=>addToCart(p)} className={`px-3.5 py-2 rounded-full text-xs font-bold transition ${isFreebie ? 'bg-rose-600 hover:bg-rose-500 text-white' : inCart ? 'bg-emerald-600 text-white' : 'bg-white text-neutral-900 hover:bg-neutral-200'}`}>{isFreebie ? 'Download' : inCart ? 'In Cart' : 'Add'}</button>
                    </div>
                    {isTrackAudio && (
                      <button onClick={()=>togglePreview(p)} className="mt-2 text-xs text-rose-400 hover:text-rose-300 font-semibold">
                        {playingThis ? '⏸ Pause Preview' : '▶ Preview Audio'}
                      </button>
                    )}
                    {isTrackVideo && (
                      <button onClick={()=>setVideoPreview(p)} className="mt-2 text-xs text-rose-400 hover:text-rose-300 font-semibold">▶ Preview Video</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {filtered.length===0 && <div className="text-neutral-500 py-14 text-center">No products match your filters.</div>}
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="py-20 bg-neutral-900 border-y border-neutral-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 mb-2">
            <Info className="h-6 w-6 text-rose-500" />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">About TUFF VYBZ DJ POOL</h2>
          <p className="text-neutral-300 text-lg leading-relaxed max-w-3xl mx-auto">
            Curated strictly by <strong>DJ TUFF REAL</strong>, TUFF VYBZ DJ POOL is the premier online marketplace tailored for modern working disc jockeys, VJs, and multimedia creators. 
            We offer high-quality audio and video track transitions, premium software compatible with both <strong>macOS</strong> and <strong>Windows</strong> operating systems, and professional motion graphic templates.
          </p>
          <p className="text-neutral-400 text-sm leading-relaxed max-w-2xl mx-auto">
            Our mission is simple: eliminate monthly subscription overhead. Our pay-per-item store model empowers creators to buy exactly what they need, when they need it, with seamless localized payment options including instant <strong>M-PESA STK Push</strong> and <strong>PayPal Express</strong>.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-neutral-950 border-t border-neutral-900 py-12 text-[15px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-3"><Headphones className="h-6 w-6 text-rose-500"/><span className="font-extrabold">TUFF VYBZ DJ POOL</span></div>
            <p className="text-neutral-400">DJ Audios & Videos, pro software (Mac & Windows), poster & lower third templates.<br/>Curated by DJ TUFF REAL.</p>
          </div>
          <div>
            <div className="font-bold mb-2">Payments Accepted</div>
            <div className="text-neutral-400">M-PESA STK Push<br/>PayPal Express</div>
          </div>
          <div>
            <div className="font-bold mb-2">Contact</div>
            <div className="text-neutral-400 space-y-1">
              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-rose-500"/><a href="mailto:victech70@gmail.com" className="hover:text-rose-400">victech70@gmail.com</a></div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-rose-500"/><a href="https://wa.me/254732784153" target="_blank" className="hover:text-rose-400">+254732784153</a></div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-neutral-900 text-sm text-neutral-500 flex justify-between">
          <span>© {new Date().getFullYear()} TUFF VYBZ DJ POOL</span>
          <button onClick={()=>setView('admin')} className="hover:text-white">Admin →</button>
        </div>
      </footer>

      {/* Now Playing Bar */}
      {nowPlaying && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur border-t border-neutral-800">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
            <img src={nowPlaying.cover} className="w-12 h-12 rounded-lg object-cover"/>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold truncate">{nowPlaying.artist} – {nowPlaying.title}</div>
              <div className="text-xs text-neutral-400">{Math.floor(audioTime.current/60)}:{String(Math.floor(audioTime.current%60)).padStart(2,'0')} / {Math.floor(audioTime.total/60)}:{String(Math.floor(audioTime.total%60)).padStart(2,'0')}</div>
            </div>
            <button onClick={()=>{
              if(isPlaying){ audioRef.current?.pause(); setIsPlaying(false);} else {audioRef.current?.play(); setIsPlaying(true);}
            }} className="bg-white text-black rounded-full w-10 h-10 flex items-center justify-center">
              {isPlaying ? <Pause className="w-4 h-4"/> : <Play className="w-4 h-4 ml-0.5"/>}
            </button>
            <button onClick={()=>addToCart(nowPlaying)} className="px-4 py-2 rounded-full bg-rose-600 text-white text-xs font-bold">Add {formatPrice(nowPlaying.price)}</button>
          </div>
        </div>
      )}

      {/* Video preview modal */}
      {videoPreview && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80">
          <div className="relative w-full max-w-3xl bg-black rounded-2xl overflow-hidden border border-neutral-800">
            <button onClick={()=>setVideoPreview(null)} className="absolute top-3 right-3 z-10 bg-black/60 rounded-full p-2"><X className="w-5 h-5"/></button>
            <video src={videoPreview.videoPreview || VIDEO_PREVIEW} controls autoPlay className="w-full aspect-video bg-black"/>
            <div className="px-4 py-3 bg-neutral-950 text-sm flex items-center justify-between">
              <div><b>{videoPreview.artist}</b> – {videoPreview.title}</div>
              <button onClick={()=>{addToCart(videoPreview); setVideoPreview(null);}} className="bg-rose-600 px-3 py-1.5 rounded-full text-xs font-bold">Add {formatPrice(videoPreview.price)}</button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {authModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75" style={{fontFamily:'Outfit, Inter, ui-sans-serif, system-ui, sans-serif'}}>
          <div className="relative bg-[#181b25] border border-neutral-800 rounded-[20px] w-full max-w-md p-7 shadow-2xl">
            <button onClick={()=>setAuthModal(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-white"><X className="w-5 h-5"/></button>
            <div className="flex items-center gap-2.5 mb-5 justify-center">
              <Headphones className="h-7 w-7 text-rose-500" />
              <span className="font-extrabold text-lg tracking-tight uppercase">TUFF VYBZ <span className="text-rose-500">DJ POOL</span></span>
            </div>
            
            <h3 className="text-xl font-extrabold text-center mb-1">
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </h3>
            <p className="text-neutral-400 text-sm text-center mb-6">
              {authMode === 'login' ? 'Sign in to complete your checkout' : 'Sign up to complete your checkout'}
            </p>

            <form onSubmit={handleAuth} className="space-y-4 text-sm">
              {authMode === 'signup' && (
                <div>
                  <label className="text-xs text-neutral-400">Username</label>
                  <div className="relative mt-1">
                    <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2"/>
                    <input type="text" value={authUsername} onChange={e=>setAuthUsername(e.target.value)} placeholder="deejay_tuff" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-rose-500" required/>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs text-neutral-400">Email Address</label>
                <div className="relative mt-1">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2"/>
                  <input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@email.com" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-rose-500" required/>
                </div>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className="text-xs text-neutral-400">WhatsApp (Optional)</label>
                  <div className="relative mt-1">
                    <Phone className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2"/>
                    <input type="text" value={authWhatsapp} onChange={e=>setAuthWhatsapp(e.target.value)} placeholder="2547XXXXXXXX" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-rose-500" />
                  </div>
                </div>
              )}

              <button type="submit" className="w-full bg-rose-600 hover:bg-rose-500 py-3.5 rounded-xl font-bold text-white transition mt-2">
                {authMode === 'login' ? 'Sign In & Checkout' : 'Create Account'}
              </button>
            </form>

            <div className="text-center mt-4">
              <button 
                type="button"
                onClick={()=>setAuthMode(authMode === 'login' ? 'signup' : 'login')} 
                className="text-xs text-neutral-400 hover:text-rose-400 transition"
              >
                {authMode === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/60" onClick={()=>setCartOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-full sm:w-[420px] bg-[#14161f] border-l border-neutral-800 shadow-2xl flex flex-col" style={{fontFamily:'Outfit, Inter, ui-sans-serif, system-ui, sans-serif'}}>
            <div className="p-5 border-b border-neutral-800 flex items-center justify-between">
              <div className="font-extrabold text-lg">Your Cart ({cartCount})</div>
              <button onClick={()=>setCartOpen(false)}><X className="w-5 h-5 text-neutral-400"/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length===0 && <div className="text-neutral-400 text-sm">Your cart is empty.</div>}
              {cart.map(item=>(
                <div key={item.id} className="flex gap-3 bg-neutral-900 border border-neutral-800 rounded-xl p-3">
                  <img src={item.cover} className="w-16 h-12 object-cover rounded-md" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold truncate">{item.title}</div>
                    <div className="text-xs text-neutral-400">{formatPrice(item.price)} × {item.qty}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={()=>setCart(c=>c.filter(x=>x.id!==item.id))} className="text-neutral-500 hover:text-rose-400 text-xs">Remove</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-5 border-t border-neutral-800">
              <div className="flex justify-between font-extrabold text-lg mb-3"><span>Total</span><span>{formatPrice(cartTotalUSD)}</span></div>
              <button disabled={cart.length===0} onClick={handleCheckoutClick} className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-40 py-3 rounded-xl font-extrabold">Checkout</button>
              <div className="text-[11px] text-neutral-500 text-center mt-2">M-PESA STK • PayPal</div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={()=>setCheckoutOpen(false)} />
          <div className="relative bg-[#181b25] border border-neutral-800 rounded-[20px] w-full max-w-md p-6 shadow-2xl" style={{fontFamily:'Outfit, Inter, ui-sans-serif, system-ui, sans-serif'}}>
            <div className="flex items-center justify-between mb-4">
              <div className="text-[20px] font-extrabold">Checkout</div>
              <div className="text-[18px] font-extrabold">{formatPrice(cartTotalUSD)}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
              <button onClick={()=>setPayMethod('M-PESA')} className={`py-2.5 rounded-lg font-bold text-sm transition ${payMethod==='M-PESA' ? 'bg-emerald-600 text-white':'text-neutral-300'}`}>M-PESA</button>
              <button onClick={()=>setPayMethod('PayPal')} className={`py-2.5 rounded-lg font-bold text-sm transition ${payMethod==='PayPal' ? 'bg-[#0070ba] text-white':'text-neutral-300'}`}>PayPal</button>
            </div>
            {payMethod==='M-PESA' ? (
              <div className="space-y-3">
                <div><label className="text-xs text-neutral-400">Safaricom Number</label>
                <input value={mpesaPhone} onChange={e=>setMpesaPhone(e.target.value.replace(/[^0-9]/g,''))} placeholder="2547XXXXXXXX" className="w-full mt-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-3 outline-none focus:border-emerald-500 font-mono"/>
                <div className="text-[11px] text-neutral-500 mt-1">Format: 2547XXXXXXXX</div></div>
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-3 text-sm flex justify-between"><span className="text-neutral-400">Amount</span><b>{formatPrice(cartTotalUSD)}</b></div>
                {stkState !== 'idle' && <div className={`text-sm rounded-xl px-3 py-3 border ${stkState==='success' ? 'bg-emerald-500/10 border-emerald-700 text-emerald-300' : stkState==='failed' ? 'bg-red-500/10 border-red-800 text-red-300' : 'bg-neutral-950 border-neutral-800 text-neutral-300'}`}>{stkMsg}</div>}
                {stkState==='idle' && <button onClick={sendStkPush} className="w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl font-extrabold">Send STK Push</button>}
                {stkState==='awaiting' && <button disabled className="w-full bg-neutral-800 py-3 rounded-xl font-bold text-neutral-400">Waiting for M-PESA…</button>}
                {stkState==='success' && <button onClick={()=>completeCheckout('M-PESA')} className="w-full bg-rose-600 hover:bg-rose-500 py-3 rounded-xl font-extrabold">Complete Order & Download</button>}
                {stkState==='failed' && <button onClick={sendStkPush} className="w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl font-extrabold">Resend STK Push</button>}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-3 text-sm flex justify-between"><span className="text-neutral-400">PayPal USD</span><b>${cartTotalUSD.toFixed(2)}</b></div>
                <div ref={paypalContainerRef} className="min-h-[45px]"></div>
                {paypalProcessing && <div className="text-sm text-emerald-400">PayPal approved… finalizing</div>}
                <button onClick={()=>{setPaypalProcessing(true); setTimeout(()=>completeCheckout('PayPal','PAYPAL-'+Math.random().toString(36).slice(2,8).toUpperCase()), 900)}} className="w-full text-xs text-neutral-400 hover:text-neutral-200">Test PayPal (mock approve)</button>
              </div>
            )}
            <button onClick={()=>setCheckoutOpen(false)} className="w-full mt-3 text-sm text-neutral-400 hover:text-white">Cancel</button>
          </div>
        </div>
      )}

    </div>
  );
}