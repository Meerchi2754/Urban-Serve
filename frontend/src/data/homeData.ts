/* ── Service suggestions for search autocomplete ── */
export const SERVICE_SUGGESTIONS = [
  'Home Cleaning','Deep Cleaning','Bathroom Cleaning','Kitchen Cleaning',
  'Plumbing Repair','Pipe Fixing','Tap Installation','Water Heater Repair',
  'Electrical Repair','Fan Installation','Switchboard Repair','AC Service',
  'Painting','Wall Painting','Texture Painting','Waterproofing',
  'Pest Control','Termite Treatment','Cockroach Control',
  'Carpentry','Furniture Assembly','Door Repair',
  'Appliance Repair','Washing Machine Repair','Refrigerator Repair',
  'Moving & Packing','Home Shifting','Office Relocation',
  'Gardening','Lawn Care','Tree Trimming',
  'Laundry','Dry Cleaning','Ironing',
  'Security System','CCTV Installation','Alarm Setup',
  'Interior Design','Modular Kitchen','False Ceiling',
];

export const LOCATIONS = [
  'Ahmedabad','Mumbai','Delhi','Bangalore','Hyderabad',
  'Chennai','Pune','Kolkata','Jaipur','Surat','Lucknow','Bhopal',
];

/* ── Categories ── */
export interface Category {
  id: string; name: string; count: string;
  gradient: string; icon: string; bg: string;
}
export const CATEGORIES: Category[] = [
  { id:'cleaning',  name:'Home Cleaning',    count:'240+ Services', gradient:'#6366f1,#818cf8', icon:'🏠', bg:'#eef2ff' },
  { id:'plumbing',  name:'Plumbing',         count:'180+ Services', gradient:'#0ea5e9,#38bdf8', icon:'🔧', bg:'#e0f2fe' },
  { id:'electrical',name:'Electrical',       count:'160+ Services', gradient:'#f59e0b,#fbbf24', icon:'⚡', bg:'#fef3c7' },
  { id:'painting',  name:'Painting',         count:'120+ Services', gradient:'#10b981,#34d399', icon:'🎨', bg:'#d1fae5' },
  { id:'pest',      name:'Pest Control',     count:'90+ Services',  gradient:'#ef4444,#f87171', icon:'🐛', bg:'#fee2e2' },
  { id:'carpentry', name:'Carpentry',        count:'110+ Services', gradient:'#8b5cf6,#a78bfa', icon:'🪚', bg:'#ede9fe' },
  { id:'appliance', name:'Appliance Repair', count:'200+ Services', gradient:'#06b6d4,#22d3ee', icon:'🔌', bg:'#cffafe' },
  { id:'moving',    name:'Moving & Packing', count:'75+ Services',  gradient:'#f97316,#fb923c', icon:'📦', bg:'#ffedd5' },
  { id:'gardening', name:'Gardening',        count:'60+ Services',  gradient:'#22c55e,#4ade80', icon:'🌿', bg:'#dcfce7' },
  { id:'laundry',   name:'Laundry',          count:'85+ Services',  gradient:'#ec4899,#f472b6', icon:'👕', bg:'#fce7f3' },
  { id:'security',  name:'Security Systems', count:'55+ Services',  gradient:'#64748b,#94a3b8', icon:'🛡️', bg:'#f1f5f9' },
  { id:'interior',  name:'Interior Design',  count:'40+ Services',  gradient:'#d97706,#f59e0b', icon:'🛋️', bg:'#fef3c7' },
];

/* ── Featured Providers ── */
export interface Provider {
  id: number; name: string; initials: string; avatarColor: string;
  badge: string; rating: number; reviews: number;
  services: string[]; location: string;
}
export const PROVIDERS: Provider[] = [
  { id:1, name:'Rajesh Kumar',    initials:'RK', avatarColor:'#6366f1', badge:'Top Rated',  rating:4.9, reviews:312, services:['Home Cleaning','Deep Clean','Sanitization'], location:'Ahmedabad' },
  { id:2, name:'Priya Sharma',    initials:'PS', avatarColor:'#10b981', badge:'Verified Pro',rating:4.8, reviews:278, services:['Plumbing','Pipe Repair','Tap Install'],      location:'Mumbai' },
  { id:3, name:'Amit Patel',      initials:'AP', avatarColor:'#f59e0b', badge:'Expert',      rating:4.7, reviews:195, services:['Electrical','AC Service','Fan Install'],      location:'Pune' },
  { id:4, name:'Sunita Verma',    initials:'SV', avatarColor:'#ef4444', badge:'Top Rated',  rating:4.9, reviews:421, services:['Painting','Texture','Waterproofing'],         location:'Delhi' },
  { id:5, name:'Kiran Mehta',     initials:'KM', avatarColor:'#8b5cf6', badge:'Verified Pro',rating:4.8, reviews:156, services:['Pest Control','Termite','Cockroach'],         location:'Bangalore' },
  { id:6, name:'Deepak Singh',    initials:'DS', avatarColor:'#06b6d4', badge:'Expert',      rating:4.6, reviews:203, services:['Carpentry','Furniture','Door Repair'],         location:'Hyderabad' },
  { id:7, name:'Meena Joshi',     initials:'MJ', avatarColor:'#ec4899', badge:'Top Rated',  rating:4.9, reviews:389, services:['Interior Design','Modular Kitchen','Ceiling'], location:'Chennai' },
  { id:8, name:'Vikas Yadav',     initials:'VY', avatarColor:'#22c55e', badge:'Verified Pro',rating:4.7, reviews:234, services:['Appliance Repair','AC','Refrigerator'],        location:'Surat' },
];

/* ── Stats ── */
export const STATS = [
  { label:'Services Delivered', value:50000, suffix:'+'  , prefix:'' },
  { label:'Active Providers',   value:3200,  suffix:'+',   prefix:'' },
  { label:'Average Rating',     value:4.8,   suffix:'★',   prefix:'' },
  { label:'Cities Covered',     value:48,    suffix:'+',   prefix:'' },
];

/* ── Reviews ── */
export interface Review {
  id:number; name:string; initials:string; avatarColor:string;
  rating:number; service:string; serviceIcon:string;
  comment:string; date:string;
}
export const REVIEWS: Review[] = [
  { id:1, name:'Anjali Desai',  initials:'AD', avatarColor:'#6366f1', rating:5, service:'Home Cleaning',    serviceIcon:'🏠', comment:'Absolutely brilliant service! The team was punctual, professional, and my house has never been this clean.', date:'2 days ago' },
  { id:2, name:'Rohan Gupta',   initials:'RG', avatarColor:'#10b981', rating:5, service:'Plumbing',         serviceIcon:'🔧', comment:'Fixed my bathroom leak in under an hour. Very skilled plumber, reasonably priced. Highly recommend!',     date:'4 days ago' },
  { id:3, name:'Neha Kapoor',   initials:'NK', avatarColor:'#f59e0b', rating:4, service:'Electrical',       serviceIcon:'⚡', comment:'The electrician did an excellent job rewiring the living room. Very tidy work, no mess left behind.',        date:'1 week ago' },
  { id:4, name:'Sanjay Tiwari', initials:'ST', avatarColor:'#ef4444', rating:5, service:'Painting',        serviceIcon:'🎨', comment:'Transformed our entire 3BHK! The texture painting looks stunning. Worth every rupee spent.',                date:'1 week ago' },
  { id:5, name:'Pooja Nair',    initials:'PN', avatarColor:'#8b5cf6', rating:5, service:'Pest Control',    serviceIcon:'🐛', comment:'Had a serious termite problem. They treated the entire house and now it\'s completely pest-free.',          date:'2 weeks ago' },
  { id:6, name:'Arjun Reddy',   initials:'AR', avatarColor:'#06b6d4', rating:4, service:'Appliance Repair',serviceIcon:'🔌', comment:'My washing machine broke down and they fixed it same-day. Fast, efficient, and affordable service.',        date:'2 weeks ago' },
];
