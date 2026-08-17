// ============================================================
// Landing Page Builder - Shared Type Definitions
// ============================================================

// --- User & Auth ---

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthToken {
  token: string;
  user: User;
}

// --- Image Config ---

export interface ImageConfig {
  src: string; // base64 data URL or external URL
  alt: string;
  width?: number;
  height?: number;
  recommendedWidth?: number;
  recommendedHeight?: number;
  aspectRatio?: string; // e.g. "16:9", "1:1"
}

// --- Section Types ---

export interface HeroSection {
  type: 'hero';
  headline: string;
  subheadline: string;
  ctaText: string;
  ctaUrl: string;
  backgroundImage?: ImageConfig;
  heroImage?: ImageConfig;
  alignment?: 'left' | 'center' | 'right';
}

export interface BenefitItem {
  icon?: string;
  title: string;
  description: string;
  image?: ImageConfig;
}

export interface BenefitsSection {
  type: 'benefits';
  title: string;
  subtitle?: string;
  items: BenefitItem[];
}

export interface PainPoint {
  icon?: string;
  title: string;
  description: string;
}

export interface PainSection {
  type: 'pain';
  title: string;
  subtitle?: string;
  items: PainPoint[];
}

export interface BonusItem {
  title: string;
  description: string;
  value?: string;
  image?: ImageConfig;
}

export interface BonusesSection {
  type: 'bonuses';
  title: string;
  subtitle?: string;
  items: BonusItem[];
}

export interface PricingTier {
  name: string;
  price: string;
  period?: string;
  features: string[];
  ctaText: string;
  ctaUrl: string;
  highlighted?: boolean;
}

export interface PricingSection {
  type: 'pricing';
  title: string;
  subtitle?: string;
  tiers: PricingTier[];
}

export interface GuaranteeSection {
  type: 'guarantee';
  title: string;
  description: string;
  duration?: string;
  image?: ImageConfig;
}

export interface Testimonial {
  name: string;
  role?: string;
  company?: string;
  content: string;
  avatar?: ImageConfig;
  rating?: number;
}

export interface TestimonialsSection {
  type: 'testimonials';
  title: string;
  subtitle?: string;
  items: Testimonial[];
}

export interface StepItem {
  number?: number;
  title: string;
  description: string;
  image?: ImageConfig;
}

export interface StepsSection {
  type: 'steps';
  title: string;
  subtitle?: string;
  items: StepItem[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSection {
  type: 'faq';
  title: string;
  subtitle?: string;
  items: FaqItem[];
}

export interface FooterSection {
  type: 'footer';
  companyName: string;
  links: { label: string; url: string }[];
  copyright?: string;
  socialLinks?: { platform: string; url: string }[];
}

export interface UpgradeModalSection {
  type: 'upgradeModal';
  title: string;
  description: string;
  ctaText: string;
  ctaUrl: string;
  countdown?: number; // seconds
  image?: ImageConfig;
}

export interface CarouselItem {
  image: ImageConfig;
  caption?: string;
}

export interface CarouselSection {
  type: 'carousel';
  title?: string;
  items: CarouselItem[];
  autoplay?: boolean;
  interval?: number; // ms
}

export interface ImagesSection {
  type: 'images';
  title?: string;
  items: ImageConfig[];
  layout?: 'grid' | 'masonry' | 'row';
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords?: string[];
  ogImage?: ImageConfig;
}

// --- Union type of all sections ---

export type Section =
  | HeroSection
  | BenefitsSection
  | PainSection
  | BonusesSection
  | PricingSection
  | GuaranteeSection
  | TestimonialsSection
  | StepsSection
  | FaqSection
  | FooterSection
  | UpgradeModalSection
  | CarouselSection
  | ImagesSection;

// --- Project Content ---

export interface ProjectContent {
  hero?: HeroSection;
  benefits?: BenefitsSection;
  pain?: PainSection;
  bonuses?: BonusesSection;
  pricing?: PricingSection;
  guarantee?: GuaranteeSection;
  testimonials?: TestimonialsSection;
  steps?: StepsSection;
  faq?: FaqSection;
  footer?: FooterSection;
  upgradeModal?: UpgradeModalSection;
  carousel?: CarouselSection;
  images?: ImagesSection;
  seo?: SeoConfig;
  sections: Section[]; // ordered list for rendering
}

// --- Project ---

export interface Project {
  id: string;
  userId: string;
  name: string;
  slug: string;
  content: ProjectContent;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  thumbnail?: string; // base64
}

// --- Editor State ---

export interface EditorState {
  selectedSection: string | null; // section type or index
  selectedElement: string | null; // element identifier within section
  previewWidth: 'desktop' | 'tablet' | 'mobile';
  isDragging: boolean;
  dragSource: string | null;
  dragTarget: string | null;
}

// --- History (Undo/Redo) ---

export interface HistoryEntry {
  timestamp: number;
  action: string;
  previousState: ProjectContent;
  currentState: ProjectContent;
}

// --- App State (Store) ---

export interface AppState {
  currentUser: User | null;
  projects: Project[];
  currentProject: Project | null;
  editorState: EditorState;
  history: HistoryEntry[];
  historyIndex: number;
  ui: {
    saving: boolean;
    loading: boolean;
    error: string | null;
    notification: string | null;
    sidebarOpen: boolean;
    propertiesOpen: boolean;
    modalOpen: string | null;
  };
}

// --- API Types ---

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}
