import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowRight, Send, Github, ExternalLink, ChevronDown,
  Sparkles, Terminal, Globe, Cpu, MapPin, Calendar,
  Upload, X, ImageIcon, ArrowLeft, Plus, Camera
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Page = "home" | "travel" | "work";

type TravelEntry = {
  id: string;
  location: string;
  date: string;
  caption: string;
  src: string;
  aspectRatio: "portrait" | "landscape" | "square";
};

// ─── Data ────────────────────────────────────────────────────────────────────

const PROJECTS = [
  {
    title: "Deal Agent",
    description: "Modular pipeline that harvests market data, creates searchable embeddings, and produces daily M&A/deal intelligence reports using LangGraph and FAISS.",
    tags: ["LangGraph", "FAISS", "Python", "RAG"],
    year: "2025",
    icon: <Cpu size={18} />,
    link: "https://github.com/j225kaur/autonomous-deal-agent",
  },
  {
    title: "ArguMint",
    description: "AI-powered assistant that retrieves research papers using TF-IDF and cosine similarity to support structured, critical reasoning over arguments.",
    tags: ["Streamlit", "RAG", "Semantic Scholar", "LLM"],
    year: "2024",
    icon: <Terminal size={18} />,
    link: "https://github.com/j225kaur/Argumint",
  },
  {
    title: "GitHub Repo Search Tool",
    description: "Full-stack Flask + JavaScript tool for searching GitHub repositories by keyword, viewing metadata, and saving favorites.",
    tags: ["Flask", "Bootstrap", "JavaScript", "GitHub API"],
    year: "2024",
    icon: <Globe size={18} />,
    link: "https://github.com/j225kaur/GitHub-repo-search-tool",
  },
  {
    title: "Netflix Subscription Forecaster",
    description: "Time-series forecasting for Netflix subscriptions using ARIMA to model and predict growth trends.",
    tags: ["ARIMA", "Time Series", "Python", "Forecasting"],
    year: "2023",
    icon: <Sparkles size={18} />,
    link: "https://github.com/j225kaur/Netflix-Subscription-Growth-Forecaster",
  },
];

const WORK_EXPERIENCE = [
  {
    company: "Revvity",
    role: "Full Stack AI/ML Intern",
    period: "May 2025 – Present",
    location: "Toronto, ON",
    description:
      "Developing internal AI platforms that support data-intensive scientific workflows by building scalable ETL pipelines, implementing end-to-end data flows, and developing reusable frontend components. Contributing to feature development across internal AI agents and enterprise applications while improving platform usability, data integration, and engineering workflows through full-stack development.",
    tags: ["React", "TypeScript", "Azure Foundary", "AWS", "Docker", "Redshift", "Data Pipelines"],
  },
  {
    company: "Nokia",
    role: "Full Stack AI/ML Cloud Intern",
    period: "Sep 2025 – Dec 2025",
    location: "Ottawa, ON",
    description:
      "Developed multi-agent AI systems to automate anomaly detection, failure diagnostics, and network operations across 5G/6G telecommunications infrastructure. Designed and deployed an internal Kubernetes support agent using a custom MCP server, human-in-the-loop validation, and agent-to-agent communication to diagnose cluster issues and streamline engineering workflows.",
    tags: ["Multi-Agent AI", "Python", "LangChain", "MCP", "Kubernetes", "RAG"],
  },
  {
    company: "UW RoboSoccer - University of Waterloo Student Club",
    role: "Web Designer Intern",
    period: "Jan 2025 – Apr 2025",
    location: "Waterloo, ON",
    description:
      "Designed and developed a fully responsive sponsor website using React and Tailwind CSS, translating Figma designs into production-ready interfaces. Refactored reusable UI components to improve maintainability while delivering a consistent experience across desktop, tablet, and mobile devices.",
    tags: ["React", "Tailwind CSS", "Figma", "JavaScript"],
  },
  {
    company: "Innovate4Good",
    role: "AI Developer",
    period: "Sep 2024 – Dec 2020",
    location: "Los Angeles, CA",
    description:
      "Developed computer vision solutions for real-time image classification by fine-tuning EfficientNet models and optimizing OCR pipelines for engraved text recognition. Built FastAPI-based inference services that enabled low-latency deployment of machine learning models into mobile applications, improving both prediction accuracy and production readiness.",
    tags: ["Python", "PyTorch", "EfficientNet", "FastAPI", "Computer Vision", "OCR"],
  },
  {
    company: "University of Waterloo",
    role: "Undergrad Research Assistant",
    period: "Oct 2023 – Dec 2023",
    location: "Waterloo, ON",
    description:
      "Supported academic research through qualitative data collection, dataset organization, and systematic analysis. Developed structured workflows for managing research data that improved consistency, traceability, and the preparation of policy-focused research outputs.",
    tags: ["Research", "Data Analysis"],
  },
  {
    company: "Microsoft Azure (WEA)",
    role: "Data Science Intern",
    period: "May 2023 – Aug 2023",
    location: "Waterloo, ON",
    description:
      "Built an AI-powered travel accessibility assistant using Microsoft Azure AI and Azure Cloud technologies. Aggregated and processed data from more than ten travel platforms through APIs, creating a large-scale accessibility dataset that powered intelligent recommendations and enhanced user experiences.",
    tags: ["Azure AI", "Python", "API", "Data Engineering", "NLP"],
  },
];

const SAMPLE_ENTRIES: TravelEntry[] = [
  {
    id: "1",
    location: "Kyoto, Japan",
    date: "Mar 2024",
    caption: "Arashiyama bamboo grove at dawn — arrived before the crowds.",
    src: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&h=1100&fit=crop&auto=format",
    aspectRatio: "portrait",
  },
  {
    id: "2",
    location: "Cinque Terre, Italy",
    date: "Sep 2023",
    caption: "The trail from Vernazza to Monterosso, late afternoon light.",
    src: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1100&h=750&fit=crop&auto=format",
    aspectRatio: "landscape",
  },
  {
    id: "3",
    location: "Patagonia, Chile",
    date: "Jan 2023",
    caption: "Torres del Paine W trek, day three. Worth every blister.",
    src: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&h=800&fit=crop&auto=format",
    aspectRatio: "square",
  },
  {
    id: "4",
    location: "Faroe Islands",
    date: "Jul 2023",
    caption: "Saksun village — you can drive there in 20 minutes or hike for hours.",
    src: "https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=800&h=1100&fit=crop&auto=format",
    aspectRatio: "portrait",
  },
  {
    id: "5",
    location: "Marrakech, Morocco",
    date: "Apr 2023",
    caption: "The souks at Djemaa el-Fna as the light goes golden.",
    src: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1100&h=750&fit=crop&auto=format",
    aspectRatio: "landscape",
  },
  {
    id: "6",
    location: "Svalbard, Norway",
    date: "Feb 2024",
    caption: "Northern lights over Longyearbyen — 78°N and totally worth it.",
    src: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1100&h=750&fit=crop&auto=format",
    aspectRatio: "landscape",
  },
];

// ─── Chatbot ──────────────────────────────────────────────────────────────────

type Message = { role: "user" | "assistant"; text: string };

const CANNED_RESPONSES: Record<string, string> = {
  default: "I'm Jasvin Kaur, a Computational Mathematics student at Waterloo. Ask me about my projects, internships, or how to reach me.",
  work: "I’ve worked at Innovate4good as an AI Developer Intern, Microsoft Azure as a Data Scientist Intern, and I’m currently a Full Stack AI/ML Intern with the CNS team at Nokia.",
  skills: "My stack includes Python, JavaScript, React, Flask, Docker, FastAPI, MySQL, Figma, machine learning, and cloud computing.",
  contact: "You can contact me by email at j225kaur@uwaterloo.ca. I’m also active on GitHub.",
  projects: "My featured projects are Deal Agent, ArguMint, GitHub Repo Search Tool, and Netflix Subscription Forecaster.",
};

function pickResponse(input: string): string {
  const lower = input.toLowerCase();
  if (/work|job|career|experience/.test(lower)) return CANNED_RESPONSES.work;
  if (/skill|tech|stack|language|tool/.test(lower)) return CANNED_RESPONSES.skills;
  if (/contact|email|reach|hire/.test(lower)) return CANNED_RESPONSES.contact;
  if (/project|build|ship|side/.test(lower)) return CANNED_RESPONSES.projects;
  return CANNED_RESPONSES.default;
}

function ChatBubble({ msg, index }: { msg: Message; index: number }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
          <Sparkles size={12} className="text-primary" />
        </div>
      )}
      <div
        className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-secondary text-foreground/90 rounded-bl-sm border border-border"
        }`}
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {msg.text}
      </div>
    </motion.div>
  );
}

function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "Hi — I'm trained on my owner's background, projects, and writing. Ask me anything." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const send = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { role: "assistant", text: pickResponse(trimmed) }]);
    }, 900 + Math.random() * 600);
  };

  const suggestions = ["What have you worked on?", "What's your tech stack?", "Tell me about your projects"];

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-2 scrollbar-hide">
        {messages.map((m, i) => <ChatBubble key={i} msg={m} index={i} />)}
        {typing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 ml-9 mb-3">
            <div className="flex gap-1 px-3 py-2 bg-secondary rounded-xl border border-border">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length === 1 && (
        <div className="px-4 pb-2 flex gap-2 flex-wrap">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => setInput(s)}
              className="text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
              style={{ fontFamily: "'DM Mono', monospace" }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="p-4 border-t border-border">
        <div className="flex gap-2 items-center bg-secondary rounded-xl px-3 py-2 border border-border focus-within:border-primary/50 transition-colors">
          <input
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
            placeholder="Ask me anything…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />
          <button
            onClick={send}
            disabled={!input.trim()}
            className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center disabled:opacity-30 hover:bg-primary/85 transition-colors flex-shrink-0"
          >
            <Send size={13} className="text-primary-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Project card ─────────────────────────────────────────────────────────────

function ProjectCard({ project, index }: { project: typeof PROJECTS[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      className="group relative flex flex-col bg-card border border-border rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 hover:shadow-[0_0_40px_-8px_rgba(124,107,255,0.15)]"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary/15 transition-colors">
          {project.icon}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>{project.year}</span>
          <a
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground border border-transparent hover:border-border transition-all"
          >
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
      <h3 className="text-base font-semibold text-foreground mb-2 group-hover:text-primary transition-colors" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {project.title}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed flex-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {project.description}
      </p>
      <div className="flex flex-wrap gap-1.5 mt-4">
        {project.tags.map((tag) => (
          <span key={tag} className="text-xs px-2 py-0.5 rounded-md bg-secondary text-muted-foreground border border-border" style={{ fontFamily: "'DM Mono', monospace" }}>
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Travel: Upload modal ─────────────────────────────────────────────────────

type UploadFormProps = {
  onClose: () => void;
  onSave: (entry: TravelEntry) => void;
};

function UploadModal({ onClose, onSave }: UploadFormProps) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [caption, setCaption] = useState("");
  const [aspectRatio, setAspectRatio] = useState<TravelEntry["aspectRatio"]>("landscape");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    const img = new Image();
    img.onload = () => {
      const ratio = img.width / img.height;
      if (ratio > 1.2) setAspectRatio("landscape");
      else if (ratio < 0.85) setAspectRatio("portrait");
      else setAspectRatio("square");
    };
    img.src = url;
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleSave = () => {
    if (!preview || !location) return;
    onSave({
      id: Date.now().toString(),
      location,
      date: date || "Recent",
      caption,
      src: preview,
      aspectRatio,
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 16 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-lg bg-card border border-border rounded-2xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Camera size={16} className="text-accent" />
            <span className="text-sm font-medium text-foreground" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Add a travel entry
            </span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={`relative rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden ${
              dragOver ? "border-accent/60 bg-accent/5" : "border-border hover:border-muted-foreground/40"
            }`}
            style={{ height: preview ? 220 : 140 }}
          >
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs text-white" style={{ fontFamily: "'DM Mono', monospace" }}>Click to replace</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
                <Upload size={20} />
                <span className="text-sm" style={{ fontFamily: "'DM Sans', sans-serif" }}>Drop an image or click to browse</span>
              </div>
            )}
          </div>

          {/* Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1" style={{ fontFamily: "'DM Mono', monospace" }}>
                <MapPin size={11} /> Location *
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Kyoto, Japan"
                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1" style={{ fontFamily: "'DM Mono', monospace" }}>
                <Calendar size={11} /> Date
              </label>
              <input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="e.g. Mar 2024"
                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block" style={{ fontFamily: "'DM Mono', monospace" }}>
              Caption
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="A line or two about this moment…"
              rows={2}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors resize-none"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            />
          </div>

          <button
            onClick={handleSave}
            disabled={!preview || !location}
            className="w-full py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-primary/85 transition-colors"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            Add to diary
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Travel: Gallery card ──────────────────────────────────────────────────────

function GalleryCard({ entry, index, onRemove }: { entry: TravelEntry; index: number; onRemove: (id: string) => void }) {
  const [hovered, setHovered] = useState(false);

  const heightClass =
    entry.aspectRatio === "portrait" ? "h-80" : entry.aspectRatio === "square" ? "h-56" : "h-52";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={`relative rounded-2xl overflow-hidden bg-secondary border border-border group cursor-pointer ${heightClass}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <img
        src={entry.src}
        alt={entry.location}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

      {/* Remove button */}
      <AnimatePresence>
        {hovered && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => { e.stopPropagation(); onRemove(entry.id); }}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/80 hover:text-white hover:bg-black/80 transition-colors"
          >
            <X size={12} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Meta */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <div className="flex items-center gap-1.5 mb-1">
          <MapPin size={11} className="text-accent flex-shrink-0" />
          <span className="text-xs font-medium text-white/90" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            {entry.location}
          </span>
          <span className="text-white/40 text-xs mx-0.5">·</span>
          <span className="text-xs text-white/55" style={{ fontFamily: "'DM Mono', monospace" }}>
            {entry.date}
          </span>
        </div>
        {entry.caption && (
          <p className="text-xs text-white/70 leading-relaxed line-clamp-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            {entry.caption}
          </p>
        )}
      </div>
    </motion.div>
  );
}

// ─── Travel page ──────────────────────────────────────────────────────────────

function TravelPage({ onBack }: { onBack: () => void }) {
  const [entries, setEntries] = useState<TravelEntry[]>(SAMPLE_ENTRIES);
  const [showUpload, setShowUpload] = useState(false);

  const addEntry = (entry: TravelEntry) => {
    setEntries((prev) => [entry, ...prev]);
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  // Masonry-style: split into 3 columns, distribute entries
  const columns: TravelEntry[][] = [[], [], []];
  entries.forEach((entry, i) => columns[i % 3].push(entry));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MeshBackground />

      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-5 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <ArrowLeft size={14} />
          Back
        </button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-sm text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>Jasvin Kaur</span>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/85 transition-colors"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <Plus size={14} />
          Add entry
        </button>
      </header>

      <div className="relative px-6 pt-32 pb-24 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
            {entries.length} entries
          </p>
          <h1
            className="text-5xl lg:text-6xl font-normal text-foreground leading-tight mb-4"
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            Travel <em className="not-italic text-accent">Diaries</em>
          </h1>
          <p className="text-base text-muted-foreground max-w-md" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Places I've been, light I've chased, moments worth keeping.
          </p>
        </motion.div>

        {/* Masonry grid — 3 cols on lg, 2 on sm, 1 on mobile */}
        {entries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-secondary border border-border flex items-center justify-center mb-4">
              <ImageIcon size={24} className="text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm mb-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              No entries yet. Upload your first travel photo.
            </p>
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/85 transition-colors"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              <Upload size={14} /> Upload a photo
            </button>
          </motion.div>
        ) : (
          <>
            {/* Desktop: 3-column masonry */}
            <div className="hidden lg:grid grid-cols-3 gap-4">
              {columns.map((col, ci) => (
                <div key={ci} className="flex flex-col gap-4">
                  <AnimatePresence>
                    {col.map((entry, i) => (
                      <GalleryCard
                        key={entry.id}
                        entry={entry}
                        index={ci * 10 + i}
                        onRemove={removeEntry}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              ))}
            </div>
            {/* Tablet: 2-column */}
            <div className="hidden sm:grid lg:hidden grid-cols-2 gap-4">
              {[0, 1].map((ci) => (
                <div key={ci} className="flex flex-col gap-4">
                  <AnimatePresence>
                    {entries.filter((_, i) => i % 2 === ci).map((entry, i) => (
                      <GalleryCard key={entry.id} entry={entry} index={i} onRemove={removeEntry} />
                    ))}
                  </AnimatePresence>
                </div>
              ))}
            </div>
            {/* Mobile: single column */}
            <div className="flex sm:hidden flex-col gap-4">
              <AnimatePresence>
                {entries.map((entry, i) => (
                  <GalleryCard key={entry.id} entry={entry} index={i} onRemove={removeEntry} />
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {showUpload && (
          <UploadModal onClose={() => setShowUpload(false)} onSave={addEntry} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Work page ──────────────────────────────────────────────────────────────

function WorkPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <MeshBackground />

      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-5 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <ArrowLeft size={14} />
          Back
        </button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-sm text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>Jasvin Kaur</span>
        </div>
        <div className="w-8" />
      </header>

      <div className="relative px-6 pt-32 pb-24 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
            Career
          </p>
          <h1
            className="text-5xl lg:text-6xl font-normal text-foreground leading-tight mb-4"
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            Work <em className="not-italic text-accent">Experience</em>
          </h1>
          <p className="text-base text-muted-foreground max-w-2xl" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            A snapshot of the product, systems, and platform work that shaped my engineering path.
          </p>
        </motion.div>

        <div className="grid gap-4">
          {WORK_EXPERIENCE.map((job, index) => (
            <motion.article
              key={`${job.company}-${job.role}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="rounded-2xl border border-border bg-card/70 backdrop-blur-sm p-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-[0.18em] mb-2" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {job.period}
                  </p>
                  <h2 className="text-2xl font-semibold text-foreground mb-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    {job.role}
                  </h2>
                  <p className="text-sm text-accent" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {job.company} • {job.location}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {job.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary text-muted-foreground"
                      style={{ fontFamily: "'DM Mono', monospace" }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                {job.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Shared ───────────────────────────────────────────────────────────────────

function MeshBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 20% -10%, rgba(124,107,255,0.25) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 110%, rgba(0,229,192,0.12) 0%, transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
    </div>
  );
}

// ─── Home page ────────────────────────────────────────────────────────────────

function HomePage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const projectsRef = useRef<HTMLElement>(null);

  return (
    <div className="min-h-screen bg-background text-foreground" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <MeshBackground />

      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-sm text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>Jasvin Kaur</span>
        </div>
        <nav className="flex items-center gap-6">
          <button
            onClick={() => projectsRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Projects
          </button>
          <button
            onClick={() => onNavigate("work")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Work
          </button>
          <button
            onClick={() => onNavigate("travel")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <MapPin size={13} />
            Travel
          </button>
          <a
            href="https://github.com/j225kaur"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <Github size={14} />
            GitHub
          </a>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative min-h-screen flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 px-6 pt-24 pb-16 max-w-6xl mx-auto">
        <div className="flex-1 max-w-lg">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs text-accent tracking-[0.2em] uppercase mb-6" style={{ fontFamily: "'DM Mono', monospace" }}>
              AI ENGINEER • FULL STACK DEVELOPER
            </p>
            <h1 className="text-5xl lg:text-6xl font-normal leading-[1.1] mb-6 text-foreground" style={{ fontFamily: "'DM Serif Display', serif" }}>
              Engineering intelligent software<br />
              <em className="not-italic text-primary">from research to production.</em>
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed mb-8">
              I'm Jasvin Kaur, a student at the University of Waterloo passionate about artificial intelligence, machine learning, and software engineering. I've built AI-powered applications, retrieval-augmented generation (RAG) systems, computer vision models, and full-stack web platforms.
            </p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => projectsRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/85 transition-colors"
              >
                See my work <ArrowRight size={15} />
              </button>
              <button
                onClick={() => onNavigate("work")}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Terminal size={14} />
                Work experience
              </button>
              <button
                onClick={() => onNavigate("travel")}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <MapPin size={14} />
                Travel diaries
              </button>
            </div>
          </motion.div>
        </div>

        {/* Chatbot card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="w-full max-w-sm lg:max-w-md flex-shrink-0"
        >
          <div
            className="relative rounded-2xl border border-border bg-card/80 backdrop-blur-xl overflow-hidden shadow-[0_32px_80px_-16px_rgba(0,0,0,0.6)]"
            style={{ height: 440 }}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border bg-secondary/40">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => <div key={i} className="w-2.5 h-2.5 rounded-full bg-border" />)}
              </div>
              <span className="text-xs text-muted-foreground ml-1" style={{ fontFamily: "'DM Mono', monospace" }}>ask-me-anything.ai</span>
              <div className="ml-auto flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                <span className="text-[10px] text-accent" style={{ fontFamily: "'DM Mono', monospace" }}>live</span>
              </div>
            </div>
            <Chatbot />
          </div>
          <p className="text-center text-xs text-muted-foreground mt-3" style={{ fontFamily: "'DM Mono', monospace" }}>
            powered by claude · trained on my data
          </p>
        </motion.div>

        <motion.button
          onClick={() => projectsRef.current?.scrollIntoView({ behavior: "smooth" })}
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
        >
          <ChevronDown size={20} />
        </motion.button>
      </section>

      {/* Projects */}
      <section ref={projectsRef} className="relative px-6 py-24 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
            Selected work
          </p>
          <h2 className="text-4xl lg:text-5xl font-normal text-foreground leading-tight" style={{ fontFamily: "'DM Serif Display', serif" }}>
            Side projects
          </h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PROJECTS.map((project, i) => <ProjectCard key={project.title} project={project} index={i} />)}
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-10 text-center"
        >
          <a
            href="https://github.com/j225kaur"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            <Github size={14} /> More on GitHub <ArrowRight size={13} />
          </a>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-border px-6 py-8 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-xs text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>© 2026 Jasvin Kaur</span>
        <div className="flex items-center gap-6">
          <a
            href="https://github.com/j225kaur"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/jasvin-kaur/"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            LinkedIn
          </a>
          <a href="mailto:j225kaur@uwaterloo.ca" className="text-xs text-muted-foreground hover:text-foreground transition-colors" style={{ fontFamily: "'DM Mono', monospace" }}>
            Email
          </a>
        </div>
      </footer>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("home");

  return (
    <>
      <style>{`
        .scrollbar-hide { scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
      <AnimatePresence mode="wait">
        {page === "home" ? (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <HomePage onNavigate={setPage} />
          </motion.div>
        ) : page === "travel" ? (
          <motion.div
            key="travel"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
          >
            <TravelPage onBack={() => setPage("home")} />
          </motion.div>
        ) : (
          <motion.div
            key="work"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
          >
            <WorkPage onBack={() => setPage("home")} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
